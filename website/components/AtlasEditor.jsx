import React,{useEffect,useRef,useState} from 'react'
import {db} from '../services/database.js'
import {branches,byCode} from '../../foundry-system/branches.mjs'
import {project} from '../../foundry-system/sky.mjs'
import {bands,kinds,marks,colors,morse,position,readDispatches,valid} from '../services/atlas/signals.mjs'
import {keyButton} from '../services/atlas/telegraph.mjs'

const blank={title:'',kind:'anomaly',band:'agents',lat:'',lon:'',text:''}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const coords=form=>({lat:form.lat===''?NaN:Number(form.lat),lon:form.lon===''?NaN:Number(form.lon)})
const placed=({lat,lon})=>lat>=-90&&lat<=84&&lon>=-180&&lon<=180
function Preview({text}){
 const button=useRef()
 useEffect(()=>keyButton(button.current,text),[text])
 return <div className="code-preview"><code>{morse(text)}</code><button type="button" ref={button}/></div>
}
function MapPin({entry,zoom,active}){
 const {x,y}=project(entry.lon,entry.lat)
 return <g transform={'translate('+x+' '+y+') scale('+1/zoom+')'} stroke={colors[entry.kind]} strokeWidth="3" fill="#10191b">
  <title>{entry.title||'Placement'}</title>
  {active&&<path d="M-36 0H-22M22 0H36M0 -36V-22M0 22V36" stroke="#fff7c3"/>}
  <circle r="18" opacity={entry.hidden&&!active ? .55 : 1}/>
  <path d={marks[entry.kind]} fill="none" strokeWidth="2.7" strokeLinecap="round"/>
 </g>
}
function Locator({draft,entries,patch,busy}){
 const point=coords(draft),here=placed(point)
 const [zoom,setZoom]=useState(1),[center,setCenter]=useState({x:600,y:290}),drag=useRef(null)
 const w=1200/zoom,h=580/zoom,x=clamp(center.x-w/2,0,1200-w),y=clamp(center.y-h/2,0,580-h)
 function down(e){
  if(e.button!==0||busy)return
  const svg=e.currentTarget
  svg.setPointerCapture(e.pointerId)
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,cx:x+w/2,cy:y+h/2,scale:svg.getScreenCTM().a}
 }
 function move(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(Math.hypot(dx,dy)>4)d.moved=true
  if(d.moved)setCenter({x:clamp(d.cx-dx/d.scale,w/2,1200-w/2),y:clamp(d.cy-dy/d.scale,h/2,580-h/2)})
 }
 function up(e){
  const d=drag.current
  drag.current=null
  if(d?.id!==e.pointerId||d.moved||busy)return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
  patch({lon:clamp(p.x*.3-180,-180,180).toFixed(3),lat:clamp(84-p.y*.3,-90,84).toFixed(3)})
 }
 function focus(k){
  if(here)setCenter(project(point.lon,point.lat))
  setZoom(k)
 }
 return <div className="atlas-locator">
  <div className="bar"><strong>{here?position(point):'Choose a position'}</strong>
   <button type="button" aria-label="Zoom out" disabled={zoom<=1} onClick={()=>focus(zoom/2)}>−</button>
   <button type="button" aria-label="Zoom in" disabled={zoom>=32} onClick={()=>focus(zoom*2)}>+</button>
   <button type="button" onClick={()=>focus(1)}>Reset view</button></div>
  <svg className="placement-map" viewBox={[x,y,w,h].join(' ')} role="img" aria-label="Place a transmission on the world map"
   onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>drag.current=null}>
   <image href={import.meta.env.BASE_URL+'maps/relief.webp'} width="1200" height="600" y="-20" preserveAspectRatio="none"/>
   <path stroke="#f8ecc5" strokeWidth=".8" strokeDasharray="5 7" opacity=".65" d="M0 280H1200M600 0V580"/>
   {entries.filter(d=>d.id!==draft.id).map(d=><MapPin key={d.id} entry={d} zoom={zoom}/>)}
   {here&&<MapPin entry={{...draft,...point}} zoom={zoom} active/>}
  </svg>
  <p>Tap anywhere to place or move the pin. Zoom in for a precise position and drag to pan.</p>
  <label>Jump to a branch<select value="" onChange={e=>{
   const b=byCode[e.target.value]
   if(b){patch({lon:b.lon,lat:b.lat});setCenter(b);setZoom(4)}
  }}><option value="">Choose a city…</option>
   {branches.map(b=><option key={b.code} value={b.code}>{b.country} · {b.city}</option>)}</select></label>
  <div className="atlas-fields">
   <label>Latitude<input type="number" step="any" min="-90" max="84" required value={draft.lat} onChange={e=>patch({lat:e.target.value})}/></label>
   <label>Longitude<input type="number" step="any" min="-180" max="180" required value={draft.lon} onChange={e=>patch({lon:e.target.value})}/></label>
  </div>
 </div>
}

export function AtlasEditor({records,write,submit,busy}){
 const [draft,set]=useState(blank),[receipt,report]=useState(''),form=useRef(null)
 const entries=readDispatches(records,true)
 const patch=values=>{set(s=>({...s,...values}));report('')}
 function edit(entry){
  set(entry);report('')
  form.current.scrollIntoView({block:'start'})
 }
 const change=(entry,action,data)=>submit(async()=>{
  const table=db.from('records')
  let q
  if(!entry.id)q=table.insert({visibility:'public',kind:'settings',...data})
  else{
   q=(action==='Delete'?table.delete():table.update(data))
    .eq('kind','settings').eq('visibility','public').eq('id',entry.id).eq('updated_at',entry.updated_at)
  }
  await write(q.select('id').single())
  if(!entry.id||draft.id===entry.id)set(blank)
  report(action==='Delete'?'Transmission removed.':data.hidden?'Saved as a hidden transmission.':'Published to the World Atlas.')
 })
 function save(e){
  e.preventDefault()
  const {kind,band}=draft
  const d={kind,band,title:draft.title.trim(),text:draft.text.trim(),...coords(draft)}
  if(!valid(d))return report('Choose a point and enter both a title and a message.')
  const hidden=e.nativeEvent.submitter?.value!=='publish'
  change(draft,'Save',{title:'@atlas/'+d.title,body:JSON.stringify(d),hidden})
 }
 function moderate(entry,action){
  if(!confirm(action+' “'+entry.title+'”'+(action==='Delete'?' permanently':action==='Publish'?' on the public Atlas':'')+'?'))return
  change(entry,action,{hidden:action==='Hide'})
 }
 return <div className="atlas-editor">
  <form onSubmit={save} ref={form}>
   <fieldset disabled={busy}>
    <Locator key={draft.id||'new'} {...{draft,entries,patch,busy}}/>
    <section>
     <h3>{draft.id?'Edit transmission':'New transmission'}</h3>
     <div className="atlas-fields">{[['kind','Type',kinds],['band','Channel',bands]].map(([key,label,options])=>
      <label key={key}>{label}<select value={draft[key]} onChange={e=>patch({[key]:e.target.value})}>
       {Object.entries(options).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>)}</div>
     <label>Title<input required maxLength="78" value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
     <label>Message<textarea required maxLength="360" rows="4" value={draft.text} onChange={e=>patch({text:e.target.value})}/></label>
     <small>{draft.text.length} / 360 · International Morse uses A–Z, digits and punctuation. Other symbols become a question mark.</small>
     {draft.text.trim()&&<Preview text={draft.text}/>}
     <p>Both channels are public. Only the admin can see hidden transmissions.</p>
     <div className="bar">
      <button type="submit" value="hidden">Save hidden</button>
      <button type="submit" className="gold" value="publish">{draft.id&&!draft.hidden?'Update live pin':'Publish on map'}</button>
      <button type="button" onClick={()=>edit(blank)}>{draft.id?'Cancel':'Clear'}</button>
     </div>
    </section>
   </fieldset>
  </form>
  {receipt&&<p role="status">{receipt}</p>}
  <div className="admin-heading"><h3>Transmissions · {entries.length}</h3><a href="#map">Open World Atlas ↗</a></div>
  <div className="admin-list">
   {!entries.length&&<p>Choose a location above to start the first transmission.</p>}
   {entries.map(d=><article key={d.id}>
    <div className="admin-meta"><span data-state={d.hidden?'hidden':'published'}>{d.hidden?'Hidden':'Published'}</span>{kinds[d.kind]} · {bands[d.band]} · {position(d)}</div>
    <h3>{d.title}</h3><p>{d.text}</p>
    <div className="bar"><button disabled={busy} onClick={()=>edit(d)}>Edit</button>
     {[d.hidden?'Publish':'Hide','Delete'].map(action=><button key={action} disabled={busy} className={action==='Delete'?'danger-link':''} onClick={()=>moderate(d,action)}>{action}</button>)}</div>
   </article>)}
  </div>
 </div>
}
