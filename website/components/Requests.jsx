import React,{useEffect,useRef,useState} from 'react'
import {db,request} from '../services/database.js'
import {catalog} from '../../foundry-system/ledger.mjs'
import {itemProblem} from '../services/intake.mjs'

const blank={kind:'gear',name:'',description:'',skill:'spot',damage:'',healing:''}
const kinds={gear:'Gear',weapon:'Weapon',power:'Power'}
export function useRequests(uid,review=false){
 const [rows,setRows]=useState([]),[error,report]=useState(''),[busy,setBusy]=useState(false)
 const generation=useRef(0)
 async function refresh(){
  if(!uid)return
  const round=++generation.current
  try{
   let query=db.from('item_requests').select('*').order('created_at',{ascending:false})
   if(!review)query=query.eq('owner',uid)
   const result=await request(query)
   if(round===generation.current){setRows(result);report('')}
  }catch(e){if(round===generation.current)report(e.message)}
 }
 useEffect(()=>{
  setRows([])
  if(!uid)return
  refresh()
  window.addEventListener('focus',refresh)
  const timer=setInterval(()=>{if(!document.hidden)refresh()},45000)
  return ()=>{generation.current++;window.removeEventListener('focus',refresh);clearInterval(timer)}
 },[uid,review])
 async function send(query){
  if(busy)return
  setBusy(true)
  try{
   const row=await request(query.select('*').single())
   generation.current++
   setRows(old=>[row,...old.filter(r=>r.id!==row.id)])
   report('')
   return row
  }catch(e){report(e.message)}
  finally{setBusy(false)}
 }
 return {rows:review?rows:rows.filter(r=>r.owner===uid),uid,error,busy,refresh,send}
}

function Proposal({row}){
 return <div className="request-summary">
  <small>{kinds[row.kind]} · {catalog[row.skill]?.name}
   {row.damage&&' · '+row.damage+' damage'}{row.healing&&' · '+row.healing+' healing'}</small>
  <strong>{row.name}</strong><p>{row.description}</p>
  {row.review_note&&<p>Admin response · {row.review_note}</p>}
 </div>
}
export function Requests({queue,selected=[],toggle,onIssue}){
 const {uid,rows,send,busy,error,refresh}=queue
 const [form,F]=useState(blank),[message,say]=useState('')
 const field=k=>({value:form[k],onChange:e=>F({...form,[k]:e.target.value})})
 async function propose(){
  const item={...form,name:form.name.trim(),description:form.description.trim(),damage:form.damage.trim().toLowerCase(),healing:form.healing.trim().toLowerCase()}
  const why=itemProblem(item)
  if(why){say(why);return}
  const result=await send(db.from('item_requests').insert(item))
  if(result){
   F(blank)
   toggle?.(result.id)
   say(toggle?'Sent to the admin. Remove the request from your kit to proceed without it.':'Sent for approval. Return here to add the item after approval.')
  }
 }
 return <details className="proposals" open={selected.some(id=>!rows.some(r=>r.id===id&&r.status==='approved'))||undefined}>
  <summary>Custom items · Admin approval {rows.length?'('+rows.length+')':''}</summary>
  {!uid?<p><a href="#login">Sign in</a> to submit your own equipment for admin approval. Your local draft stays in this browser.</p>:<>
   <p>Describe what the item does and when to roll. Only approved requests can enter a dossier.</p>
   <div className="fields"><label>Item name<input maxLength="90" {...field('name')}/></label>
    <label>Item type<select {...field('kind')}>{Object.entries(kinds).map(([k,n])=><option value={k} key={k}>{n}</option>)}</select></label>
    <label>Check<select {...field('skill')}>{Object.entries(catalog).map(([k,v])=><option value={k} key={k}>{v.name}</option>)}</select></label>
    <label>Damage dice<input placeholder="1d6" maxLength="10" {...field('damage')}/></label>
    <label>Healing dice<input placeholder="Optional" maxLength="10" {...field('healing')}/></label>
   </div>
   <label>Description and effects<textarea maxLength="1200" rows="3" {...field('description')}/></label>
   <div className="bar"><button type="button" className="gold" disabled={busy} onClick={propose}>Submit for approval</button>
    <button type="button" onClick={refresh}>Refresh decisions</button></div>
   {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
   {rows.map(r=><article className="request-line" key={r.id}><Proposal row={r}/><div>
     <b className={'request-'+r.status}>{r.status}</b>
     {toggle&&(selected.includes(r.id)||r.status==='approved')&&<button onClick={()=>toggle(r.id)}>{selected.includes(r.id)?'Remove from kit':'Add to kit'}</button>}
     {onIssue&&r.status==='approved'&&<button onClick={()=>onIssue(r)}>Add to inventory</button>}
     {r.status==='rejected'&&<button onClick={()=>{F(Object.fromEntries(Object.keys(blank).map(k=>[k,r[k]])));say('Edit the details above and submit a new request.')}}>Revise</button>}
   </div></article>)}
   {selected.filter(id=>!rows.some(r=>r.id===id)).map(id=><button key={id} onClick={()=>toggle(id)}>Remove unavailable request</button>)}
  </>}
 </details>
}

export function Decisions({uid,people}){
 const {rows,send,busy,error,refresh}=useRequests(uid,true)
 const [notes,N]=useState({}),[archive,view]=useState(false)
 const pending=rows.filter(r=>r.status==='pending')
 function decide(r,status){
  send(db.from('item_requests').update({status,review_note:notes[r.id]?.trim()||''}).eq('id',r.id).eq('status','pending'))
 }
 return <section className="panel decisions"><h2>Custom item requests · {pending.length} pending</h2>
  <div className="bar"><button onClick={refresh}>Refresh requests</button>
   <button onClick={()=>view(!archive)}>{archive?'View pending':'Decision history'}</button></div>
  {error&&<p role="alert">{error}</p>}
  {!archive&&!pending.length&&<p>No items awaiting review.</p>}
  {(archive?rows.filter(r=>r.status!=='pending'):pending).map(r=><article key={r.id}>
   <p>{people.find(p=>p.id===r.owner)?.nickname||'Member'} · {new Date(r.created_at).toLocaleDateString()} · {r.status}</p>
   <Proposal row={r}/>
   {!archive&&<><label>Reply to player<input maxLength="400" value={notes[r.id]||''} onChange={e=>N({...notes,[r.id]:e.target.value})}/></label>
    <div className="bar"><button className="gold" disabled={busy} onClick={()=>decide(r,'approved')}>Approve</button>
     <button disabled={busy} onClick={()=>decide(r,'rejected')}>Reject</button></div></>}
  </article>)}
 </section>
}
