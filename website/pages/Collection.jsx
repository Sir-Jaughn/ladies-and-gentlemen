import {zones,designations,zoneSearch} from '../../foundry-system/zones.mjs'
import React,{useState,useEffect,useRef} from 'react'
import {index,gear,itemFor} from '../../foundry-system/library.mjs'
import {reading} from '../../foundry-system/book.mjs'
import {fold,statuses,profile} from '../../foundry-system/branches.mjs'
import {db} from '../services/database.js'
export function Finder({close}){
 const [q,Q]=useState(''),term=fold(q.trim())
 const hits=term?[...zones.map(z=>[z.name,designations[z.kind].label,'map/'+z.key,zoneSearch(z)]),...index.map(e=>[e.name,e.group,e.branch?'map/'+e.key:'compendium/'+encodeURIComponent(e.group)+'/'+encodeURIComponent(e.key),e.description+' '+e.tag+(e.item?' '+e.detail+' '+Object.values(e.facts||{}).join(' '):'')+(e.relic?' '+e.relic.order+' Weapons '+e.detail+' '+(e.relic.cartridge||'').replaceAll('×','x')+' '+Object.values(e.facts).join(' '):'')]),...reading.map(([n,...t],i)=>[n,'Rulebook','rules/'+i,t.join(' ')])].filter(([n,g,k,d])=>fold(n+' '+g+' '+d).includes(term)).sort((a,b)=>Number(fold(b[0]).startsWith(term))-Number(fold(a[0]).startsWith(term))).slice(0,30):[['Start Here','Rulebook','rules/0'],['Choose a class','Compendium','compendium/Callings'],['World offices','Atlas','map'],['Safe and Critical Zones','Atlas','map/zones'],['Export to Foundry','Rulebook','rules/23']]
 return <dialog aria-label="Agency search" className="findbox archive-search" ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={close}><div className="bar"><input autoFocus type="search" aria-label="Search the archives" placeholder="Search classes, skills, branches and rules" value={q} onChange={e=>Q(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&hits.length){location.hash=hits[0][2];close()}}}/><button onClick={close}>Close</button></div><small className="results-label" role="status">{term?(hits.length===30?'Top 30 results':hits.length+' results'):'Quick links'}</small>{hits.map(([n,g,k])=><a key={k} href={'#'+k} onClick={close}><span>{n}</span><small>{g}</small></a>)}{!hits.length&&<p>No match. Try “Cebu” or “Medium”.</p>}</dialog>
}
const stages=['Undiscovered','Partially discovered','Fully researched','Classified','Redacted']
function read(row){
 try{const raw=JSON.parse(row.body);return {stats:row.visibility==='gm'?String(raw.stats||''):'',note:String(raw.note||''),status:statuses[raw.status]?+raw.status:0,zone:!!raw.zone,unknown:!!raw.unknown,stage:stages.includes(raw.stage)?raw.stage:stages[0]}}catch{return {}}
}
export function Collection({page,uid,cid,canManage,records,write,run,roster,open}){
 const root=useRef(),[modal,M]=useState(null)
 const close=()=>M(null)
 const rows=records.filter(r=>cid&&r.campaign===cid&&['team','gm'].includes(r.visibility)&&(r.visibility==='team'||canManage))
 const lookup=(title,visibility)=>rows.find(r=>r.title===title&&r.visibility===visibility)
 function edit(x,scope='gm'){
 const office=!!x.code,title=(office?'@office/':'@threat/')+(x.code||x.key),row=lookup(title,scope)
 M({x,title,scope,row,office,stage:stages[0],status:office?profile(x).status:0,note:'',...(row?read(row):{})})
 }
 useEffect(()=>{
 let request=0,leave
 async function render(){
 const n=++request
 if(!root.current||location.hash.slice(1).split('/')[0]!==page)return
 const {mount}=await import('../../foundry-system/reader.mjs')
 if(!root.current||n!==request||location.hash.slice(1).split('/')[0]!==page)return
 const files={},reports={}
 for(const r of [...rows].reverse().sort((a,b)=>Number(a.visibility==='gm')-Number(b.visibility==='gm'))){
 const [prefix,k]=r.title.split('/')
 if(!/^[a-zA-Z0-9]{1,20}$/.test(k))continue
 if(prefix==='@office'&&r.kind==='archive')files[k]=read(r)
 if(prefix==='@threat'&&r.kind==='bestiary')reports[k]=read(r)
 }
 leave=mount(root.current,{web:true,art:import.meta.env.BASE_URL+'art/',files,reports,editBranch:canManage?edit:null,editThreat:canManage?edit:null,pick:item=>M({item})})
 }
 function move(){
  close()
  render().catch(()=>{if(root.current)root.current.textContent='The field library could not load. Refresh the page to try again.'})
 }
 move()
 window.addEventListener('hashchange',move)
 return ()=>{request++;window.removeEventListener('hashchange',move);if(typeof leave==='function')leave()}
 },[records,page,cid,canManage])
 const patch=o=>M({...modal,...o})
 const dialog=modal&&<dialog className="findbox" ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={close}><button onClick={close}>← Back</button>
 {modal.item?<><h2>{gear[modal.item].name}</h2><p>Choose your Agent. Review the updated inventory and save the sheet.</p>{roster.filter(x=>(!uid||x.owner===uid)&&x.sheet.type==='agent').map(x=><button key={x.id} onClick={()=>run(()=>{open({...x,addedIndex:x.sheet.items.length,sheet:{...x.sheet,items:[...x.sheet.items,itemFor(modal.item)]}},true);close()})}>{x.sheet.name}</button>)}<a href={'#create///'+modal.item}>Create an Agent →</a></>:<>
 <h2>{modal.x.name||modal.x.country}</h2><label>Separate campaign files<select value={modal.scope} onChange={e=>edit(modal.x,e.target.value)}><option value="gm">Private GM record</option><option value="team">Agent dispatch · visible to campaign</option></select></label>
 {modal.office?<><label>Branch status<select value={modal.status} onChange={e=>patch({status:+e.target.value})}>{statuses.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>{['zone','unknown'].map((k,i)=><label key={k}><input type="checkbox" checked={!!modal[k]} onChange={e=>patch({[k]:e.target.checked})}/>{i?'Unknown phenomenon':'Restricted zone'}</label>)}</>:<label>Discovery stage<select value={modal.stage} onChange={e=>patch({stage:e.target.value})}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>}
 {!modal.office&&modal.scope==='gm'&&<label>GM statistics · HP, defenses, resistances, Sanity loss and special actions<textarea rows="4" maxLength="9000" value={modal.stats||''} onChange={e=>patch({stats:e.target.value})}/></label>}
 <label>{modal.scope==='gm'?'Restricted notes':'Write a separate player-safe summary. Everyone in this campaign can read it.'}<textarea rows="6" maxLength="12000" value={modal.note} onChange={e=>patch({note:e.target.value})}/></label>
 <button className="gold" onClick={()=>run(async()=>{
 const {row,note,zone,unknown,stage,status,scope,title,office}=modal
 const data={title,body:JSON.stringify({note,stats:scope==='gm'?modal.stats:undefined,zone,unknown,stage,status}),visibility:scope,campaign:cid}
 await write(row?db.from('records').update(data).eq('id',row.id).eq('updated_at',row.updated_at).select().single():db.from('records').insert({...data,kind:office?'archive':'bestiary'}).select().single());close()
 })}>Save {modal.scope==='gm'?'private record':'campaign dispatch'}</button></>}</dialog>
 return <><div className="reader" ref={root}><p role="status">Opening the field library…</p></div>{dialog}</>
}
export function Sound(){
 const audio=useRef(),[on,A]=useState(false)
 useEffect(()=>()=>{audio.current?.close()},[])
 async function toggle(){
 if(audio.current){await audio.current.close();audio.current=null;A(false);return}
 const ctx=audio.current=new AudioContext();await ctx.resume()
 for(const [i,f] of [110,164.81,220.3,261.63,329.63,493.88].entries()){
 const osc=ctx.createOscillator(),g=ctx.createGain(),lfo=ctx.createOscillator(),amp=ctx.createGain()
 osc.frequency.value=f;lfo.frequency.value=.03+i*.013;g.gain.value=.018/(i+1);amp.gain.value=g.gain.value*.92;lfo.connect(amp).connect(g.gain);osc.connect(g).connect(ctx.destination);osc.start();lfo.start()
 }
 A(true)
 }
 return <button className="sound" aria-pressed={on} onClick={toggle}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" aria-hidden="true"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/></svg>{on?'Stop ambience':'Play ambience'}</button>
}
