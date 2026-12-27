import React,{useEffect,useMemo,useRef,useState} from 'react'
import {Mark} from './Mark.jsx'
import {Binding} from './JournalLeaf.jsx'
import {JournalBook} from './JournalBook.jsx'
import {backup,deleteJournal,getJournal,listJournals,photograph,saveJournal} from '../services/journal-store.js'
import {blankPage,brushes,byteSize,continuePage,covers,crests,decodeBackup,fabrics,fonts,hasInk,maxBytes,maxPages,newVolume,number,papers,rules,saveQueue,stamps} from '../services/journal.mjs'
import '@fontsource/caveat/latin-400.css'
import '../styles/journal.css'

const find=(roster,key)=>roster.find(row=>row.id===key)
function Options({label,choices,value,onChange}){
 return <label>{label}<select value={value} onChange={e=>onChange(e.target.value)}>
  {choices.map(choice=><option key={choice}>{choice}</option>)}
 </select></label>
}
function Swatches({label,choices,value,onChange}){
 return <div className="j-swatches"><span>{label}</span>
  {Object.entries(choices).map(([name,tint])=><button type="button" key={name} title={name} aria-label={name} aria-pressed={value===tint}
   style={{background:tint}} onClick={()=>onChange(tint)}/>)}
  <input type="color" aria-label={'Custom '+label} value={value} onChange={e=>onChange(e.target.value)}/>
 </div>
}
function Bindery({initial,own,cancel,apply,busy,error}){
 const dialog=useRef(null)
 const [draft,set]=useState(initial)
 const {binding:b,title,character_id}=draft
 const patch=changes=>set(old=>({...old,...changes}))
 const adjust=delta=>patch({binding:{...b,...delta}})
 useEffect(()=>{const el=dialog.current;el.showModal();return ()=>el.close()},[])
 return <dialog ref={dialog} className="j-bindery" aria-labelledby="j-bind-title" onCancel={e=>{e.preventDefault();if(!busy)cancel()}}>
  <form onSubmit={e=>{e.preventDefault();if(title.trim()&&!busy)apply({...draft,title:title.trim()})}}>
   <div className="j-preview"><Binding title={title} binding={b} agent={find(own,character_id)?.sheet.name}/>
    <div className="j-sample" data-rule={b.rule} style={{'--stock':b.stock,fontFamily:fonts[b.font]}}>Blackwood, 1932</div>
   </div>
   <fieldset disabled={busy}>
    <h2 id="j-bind-title">{initial.id?'Customize journal':'New journal'}</h2>
    <label>Journal title<input required maxLength="72" value={title} onFocus={e=>e.target.select()} onChange={e=>patch({title:e.target.value})}/></label>
    <label>Link to character<select value={character_id||''} onChange={e=>patch({character_id:e.target.value||null})}>
     <option value="">Unlinked · personal journal</option>
     {own.map(r=><option key={r.id} value={r.id}>{r.sheet.name} · {r.sheet.uid.slice(-6)}</option>)}
    </select></label>
    <div className="j-options">
     <Options label="Fabric" choices={fabrics} value={b.fabric} onChange={fabric=>adjust({fabric})}/>
     <Options label="Cover emblem" choices={crests} value={b.crest} onChange={crest=>adjust({crest})}/>
    </div>
    <Swatches label="Cover" value={b.color} choices={covers} onChange={color=>adjust({color})}/>
    <Swatches label="Paper" value={b.stock} choices={papers} onChange={stock=>adjust({stock})}/>
    <div className="j-options">
     <Options label="Page style" value={b.rule} choices={rules} onChange={rule=>adjust({rule})}/>
     <Options label="Default font" value={b.font} choices={Object.keys(fonts)} onChange={font=>adjust({font})}/>
    </div>
    <p>Linked journals appear under Notes. Their pages stay separate from shared sheets and Foundry exports.</p>
    {error&&<p role="alert">{error}</p>}
    <div className="j-row"><button className="gold" disabled={!title.trim()}>{busy?'Saving…':initial.id?'Apply changes':'Create & open'}</button>
     <button type="button" onClick={cancel}>Cancel</button></div>
   </fieldset>
  </form>
 </dialog>
}

const palette={Black:'#262321',Indigo:'#1e3c6b',Oxblood:'#8f3030',Pine:'#225243',Sepia:'#85562c'}
const states={saved:'Saved',dirty:'Unsaved',saving:'Saving…',error:'Save failed'}
function Volume({initial,own,uid,leave,guard}){
 const ref=useRef(null),history=useRef({past:[],future:[]})
 const [volume,setVolume]=useState(initial),[phase,setPhase]=useState('opening'),[locked,lock]=useState(false)
 const [current,select]=useState(1),[selected,pick]=useState(null),[status,setStatus]=useState('saved')
 const [tool,choose]=useState('Write'),[brush,ink]=useState({pen:'Fountain pen',width:4,color:palette.Black})
 const [design,customize]=useState(false),[error,report]=useState(''),[issue,saveError]=useState(''),[busy,wait]=useState(false)
 const [stamp,stampSelect]=useState(stamps[0])
 const file=useRef(null)
 const queue=useMemo(()=>saveQueue(initial,(value,v)=>saveJournal(uid,value,v),(state,result)=>{
  setStatus(state)
  if(state==='saved')saveError('')
  if(state==='error')saveError(result.message||'Could not save this journal.')
 }),[initial,uid])
 useEffect(()=>{
  const warn=e=>{if(queue.dirty()){e.preventDefault();e.returnValue=''}}
  const flush=()=>{if(queue.dirty())queue.flush()}
  const hidden=()=>{if(document.hidden)flush()}
  guard.current=()=>!queue.dirty()||confirm('This journal has unsaved changes. Leave and risk losing them?')
  window.addEventListener('beforeunload',warn)
  document.addEventListener('visibilitychange',hidden)
  return ()=>{guard.current=null;window.removeEventListener('beforeunload',warn);document.removeEventListener('visibilitychange',hidden);flush()}
 },[queue,guard])
 const {pages,binding,title,character_id,bookmark}=volume
 const page=pages[current-1],item=page.items[selected],agent=find(own,character_id)?.sheet.name
 const frozen=phase!=='open'||locked||busy
 function commit(v){
  report('');setVolume(v);queue.change(v)
 }
 function focus(n){if(n!==current){select(n);pick(null)}}
 function remember(n,group,also){
  const h=history.current,now=Date.now()
  if(!group||group!==h.group||h.n!==n||now-h.at>800){
   h.past.push({page:pages[n-1],n,also,other:also?pages[also-1]||blankPage():null})
   if(h.past.length>60)h.past.shift()
  }
  Object.assign(h,{future:[],group,n,at:now})
 }
 function change(n,delta,group){
  remember(n,group)
  commit({...volume,pages:pages.map((p,i)=>i===n-1?{...p,...delta}:p)})
 }
 function carry(n,cut){
  try{
   const result=continuePage(pages,n,cut)
   if(!result)return
   remember(n,null,result.to)
   commit({...volume,pages:result.pages})
   ref.current.go(result.to)
  }catch(error){report(error.message)}
 }
 function undo(redo){
  const h=history.current
  const target=(redo?h.future:h.past).pop()
  if(!target)return
  const {n,page,also,other}=target
  const opposite=redo?h.past:h.future
  opposite.push({page:pages[n-1],n,also,other:pages[also-1]})
  h.group=null
  pick(null);ref.current.go(n)
  commit({...volume,pages:pages.map((p,i)=>i===n-1?page:i===also-1?other:p)})
 }
 useEffect(()=>{
  function keys(e){
   if(frozen||design||!(e.ctrlKey||e.metaKey))return
   const k=e.key.toLowerCase()
   if(k==='s'){e.preventDefault();queue.flush()}
   if(k==='z'||k==='y'){e.preventDefault();undo(k==='y'||e.shiftKey)}
  }
  window.addEventListener('keydown',keys)
  return ()=>window.removeEventListener('keydown',keys)
 })
 function attach(kind,name,src){
  if(page.items.length>=32){report('Add a sheet for more attachments.');return}
  const width=kind==='stamp'?(['Compass','L&G seal','Moth','Eye'].includes(name)?29:45):52
  const attachment={kind,name,src,x:50,y:50,width,angle:kind==='caption'?0:-5}
  if(src&&byteSize(pages)+src.length+300>maxBytes){report('This volume has no room for the photo. Start another journal or remove a picture.');return}
  change(current,{items:[...page.items,attachment]})
  pick(page.items.length)
  window.dispatchEvent(new CustomEvent('lng-sound',{detail:kind==='stamp'?'stamp':'clip'}))
 }
 function adjust(delta,key){
  change(current,{items:page.items.map((it,j)=>j===selected?{...it,...delta}:it)},key+selected)
 }
 async function photo(e){
  const image=e.target.files?.[0];e.target.value=''
  if(!image)return
  wait(true)
  try{attach('photo','Photograph',await photograph(image))}
  catch(e){report(e.message)}
  finally{wait(false)}
 }
 function add(){
  commit({...volume,pages:[...pages,blankPage(),blankPage()]})
  ref.current.go(pages.length+1)
 }
 async function close(){
  wait(true)
  const saved=await queue.flush()
  wait(false)
  if(saved)ref.current.close()
 }
 const leafProps=(n,show)=>({
  tool:show?tool:'Read',brush,active:current===n,select:()=>focus(n),report,
  change:(delta,key)=>change(n,delta,key),carry:cut=>carry(n,cut),selected,pick
 })
 const {past,future}=history.current
 return <section className="j-editor" aria-label="Open journal">
  <div className="j-head">
   <div><strong>{title}</strong><span>{agent||'Personal'} · {uid?'Cloud':'This browser'} · <span role="status">{states[status]}</span></span></div>
   <div className="j-row">
    <button disabled={frozen} onClick={()=>customize(true)}>Customize</button>
    <button disabled={frozen} onClick={()=>queue.flush()}>Save</button>
    <button disabled={frozen} onClick={()=>backup(volume)}>Back up</button>
    <button className="gold" disabled={frozen} onClick={close}>Close journal</button>
   </div>
  </div>
  {(issue||error)&&<div className="j-error" role="alert">{issue||error} {issue&&<>Keep a backup before leaving. <button onClick={()=>queue.flush()}>Retry</button>
   <button onClick={()=>{if(confirm('Leave without saving? Changes since the last successful save will be lost.'))ref.current.close()}}>Leave without saving</button></>}</div>}
  <fieldset className="j-tools" disabled={frozen}>
   <div className="j-row j-modes">
    {['Write','Draw','Attach'].map((mode,i)=><button key={mode} aria-pressed={mode===tool} onClick={()=>choose(mode)}>
     <Mark name={['quill','brush','clip'][i]}/>{mode}</button>)}
    <div className="j-row j-history">
     <button disabled={!past.length} title="Undo" onClick={()=>undo(false)}>Undo</button>
     <button disabled={!future.length} title="Redo" onClick={()=>undo(true)}>Redo</button>
    </div>
   </div>
   <div className="j-row j-instruments">
    {tool==='Write'&&<>
     <select aria-label="Writing font" value={page.font} onChange={e=>change(current,{font:e.target.value})}>
      <option value="">Default · {binding.font}</option>{Object.keys(fonts).map(f=><option key={f}>{f}</option>)}
     </select>
     <label>Size <input type="range" min="14" max="38" value={page.size} onChange={e=>change(current,{size:+e.target.value},'size')}/></label>
     <Swatches label="Ink" value={page.color} choices={palette} onChange={color=>change(current,{color},'ink')}/>
    </>}
    {tool==='Draw'&&<>
     <select aria-label="Drawing tool" value={brush.pen} onChange={e=>ink({...brush,pen:e.target.value})}>{brushes.map(s=><option key={s}>{s}</option>)}</select>
     <label>Stroke <input type="range" min="1" max="36" value={brush.width} onChange={e=>ink({...brush,width:+e.target.value})}/></label>
     {brush.pen!=='Eraser'&&<Swatches label="Ink" value={brush.color} choices={palette} onChange={color=>ink({...brush,color})}/>}
     <button disabled={!page.strokes.length} onClick={()=>{if(confirm('Clear all drawing strokes on page '+current+'?'))change(current,{strokes:[]})}}>Clear ink</button>
    </>}
    {tool==='Attach'&&<>
     <select aria-label="L&G attachments" value={stamp} onChange={e=>stampSelect(e.target.value)}>{stamps.map(name=><option key={name}>{name}</option>)}</select>
     <button onClick={()=>attach('stamp',stamp)}>Stamp</button>
     <input type="file" ref={file} accept="image/png,image/jpeg,image/webp" hidden aria-label="Upload a picture" onChange={photo}/>
     <button onClick={()=>file.current.click()}>Add picture</button>
     <button onClick={()=>attach('caption','New caption')}>Caption</button>
     {item&&<>
      {item.kind==='caption'&&<input autoFocus type="text" aria-label="Caption text" value={item.name} maxLength="120" onFocus={e=>e.target.select()} onChange={e=>adjust({name:e.target.value},'caption')}/>}
      <label>Size <input type="range" min="10" max="96" value={item.width} onChange={e=>adjust({width:+e.target.value},'width')}/></label>
      <label>Tilt <input type="range" min="-180" max="180" value={item.angle} onChange={e=>adjust({angle:+e.target.value},'angle')}/></label>
      <button onClick={()=>{change(current,{items:page.items.filter((_,i)=>i!==selected)});pick(null)}}>Remove</button>
     </>}
    </>}
   </div>
  </fieldset>
  <nav className="j-nav" aria-label="Journal pages">
   <button disabled={frozen||current===1} onClick={()=>ref.current.move(-1)}>‹ Previous</button>
   <select aria-label="Choose journal page" disabled={frozen} value={current} onChange={e=>ref.current.go(+e.target.value)}>
    {pages.map((p,i)=><option key={i} value={i+1}>Page {number(i+1)} / {number(pages.length)}{i+1===bookmark?' ★':hasInk(p)?' ·':''}</option>)}
   </select>
   <button disabled={frozen||current===pages.length} onClick={()=>ref.current.move(1)}>Next ›</button>
   <button disabled={frozen||pages.length>=maxPages} onClick={add}>+ Sheet</button>
   <button disabled={frozen} aria-pressed={bookmark===current} onClick={()=>commit({...volume,bookmark:bookmark===current?null:current})}>{bookmark===current?'Unmark':'Bookmark'}</button>
   {bookmark&&bookmark!==current&&<button disabled={frozen} onClick={()=>ref.current.go(bookmark)}>Go to {number(bookmark)}</button>}
  </nav>
  <JournalBook ref={ref} {...{volume,agent,current,select:focus,phase,setPhase,finish:leave,locked:frozen,lock,leafProps}}/>
  <p className="j-tip">{tool==='Write'?'Click either page to write. Font and ink apply to that page.':tool==='Draw'?'Draw with a mouse, touch or stylus. The eraser removes drawing ink only.':'Select a page, then add a picture, stamp or caption. Drag it into position.'} Drag an outer edge to turn the sheet.</p>
  {design&&<Bindery initial={volume} own={own} cancel={()=>customize(false)} apply={v=>{commit(v);customize(false)}}/>}
 </section>
}

export function Journal({roster,uid,open,guard}){
 const own=roster.filter(r=>!uid||r.owner===uid)
 const [target,filter]=useState(()=>location.hash.split('/')[1]||'')
 const [shelf,show]=useState(null),[book,read]=useState(null),[draft,bind]=useState(null),[busy,wait]=useState(false),[error,report]=useState('')
 const upload=useRef(null)
 const agent=find(own,target)
 async function run(fn){
  if(busy)return
  wait(true);report('')
  try{await fn()}catch(error){report(error.message||'Unable to open the journal.')}
  finally{wait(false)}
 }
 function reload(){return listJournals(uid).then(show)}
 useEffect(()=>{run(reload)},[])
 useEffect(()=>{
  const navigate=()=>{if(location.hash.startsWith('#journal'))filter(location.hash.split('/')[1]||'')}
  window.addEventListener('hashchange',navigate)
  return ()=>window.removeEventListener('hashchange',navigate)
 },[])
 function start(v){
  read(v);bind(null)
  window.scrollTo(0,0)
 }
 function leave(){
  read(null);show(null);run(reload)
 }
 async function restore(e){
  const file=e.target.files?.[0];e.target.value=''
  if(!file)return
  run(async()=>{
   if(file.size>10*1024*1024)throw Error('Choose an L&G journal backup under 10 MB.')
   bind(decodeBackup(await file.text(),agent?.id))
  })
 }
 if(book)return <Volume initial={book} {...{own,uid,leave,guard}}/>
 const visible=shelf?.filter(v=>!agent||v.character_id===target)
 return <section className="j-library" aria-label="Journal shelf">
  <div className="j-head">
   <div><small>{uid?'Private collection':'Saved in this browser'}</small>
    <h1>{agent?agent.sheet.name+' · Journals':'My journals'}</h1></div>
   <div className="j-row">
    <input ref={upload} hidden type="file" accept=".json" onChange={restore} aria-label="Journal backup"/>
    <button disabled={busy} onClick={()=>upload.current.click()}><Mark name="import"/>Import backup</button>
    <button className="gold" disabled={busy} onClick={()=>{report('');bind(newVolume(agent?.id))}}><Mark name="plus"/>New journal</button>
   </div>
  </div>
  <div className="j-shelf-links">
   <select value={agent?.id||''} aria-label="Filter journals by dossier" onChange={e=>{location.hash='journal'+(e.target.value?'/'+e.target.value:'')}}>
    <option value="">All journals</option>{own.map(row=><option key={row.id} value={row.id}>{row.sheet.name} · {row.sheet.uid.slice(-6)}</option>)}
   </select>
   {agent?<button onClick={()=>open({...agent,initialTab:'Notes'})}>Return to dossier</button>:<a href="#characters">My Dossiers</a>}
   <a href="#notebook">Loose page</a>
  </div>
  {error&&!draft&&<p role="alert" className="j-error">{error} <button onClick={()=>run(reload)}>Refresh</button></p>}
  {!shelf&&busy&&<p role="status">Opening the shelf…</p>}
  {!!visible?.length&&<div className="j-books">
   {visible.map(row=><article key={row.id}>
    <button className="j-spine" aria-label={'Open '+row.title} disabled={busy} onClick={()=>run(async()=>start(await getJournal(uid,row.id)))}>
     <Binding {...row} agent={find(own,row.character_id)?.sheet.name}/>
    </button>
    <div className="j-row"><span>{new Date(row.updated_at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</span>
     <button disabled={busy} onClick={()=>run(async()=>backup(await getJournal(uid,row.id)))}>Back up</button>
     <button disabled={busy} aria-label={'Delete '+row.title} onClick={()=>{if(confirm('Permanently delete “'+row.title+'” and every page? This cannot be undone.'))run(async()=>{await deleteJournal(uid,row);await reload()})}}>Delete</button>
    </div>
   </article>)}
  </div>}
  {visible?.length===0&&<div className="j-empty">
   <button className="j-spine" disabled={busy} aria-label="Design a journal" onClick={()=>bind(newVolume(agent?.id))}>
    <Binding binding={newVolume().binding} title="Field journal" agent={agent?.sheet.name}/>
   </button>
   <div><small>Personal effects &nbsp; / &nbsp; 1932</small>
    <h2>{agent?'Start a journal for '+agent.sheet.name:'Bind your first journal'}</h2>
    <p>Sketch a street from memory, paste in a photograph or write down what the witness left unsaid. Choose a cover and paper, then open your first eight pages.</p>
    <button className="gold" disabled={busy} onClick={()=>bind(newVolume(agent?.id))}><Mark name="quill"/>Choose a cover</button>
    {agent&&!!shelf.length&&<p>To link an existing volume, open it in <a href="#journal">All journals</a> and choose Customize.</p>}
   </div>
  </div>}
  <p className="j-tip">{uid?'Journals save to your account. Only you can read their pages, even when the dossier is shared.':'Guest journals stay in this browser. Back up your journal before clearing site data or signing in, then import it into your account.'}</p>
  {draft&&<Bindery initial={draft} {...{own,error,busy}} cancel={()=>{bind(null);report('')}} apply={v=>run(async()=>start(await saveJournal(uid,v)))}/>}
 </section>
}
