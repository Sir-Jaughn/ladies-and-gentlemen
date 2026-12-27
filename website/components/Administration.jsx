import React,{useEffect,useRef,useState} from 'react'
import {db} from '../services/database.js'
import {itemProblem} from '../services/intake.mjs'
import {ItemFields,Proposal,useRequests} from './Requests.jsx'
import {Mark} from './Mark.jsx'
import {AtlasEditor} from './AtlasEditor.jsx'
import {reserved} from '../services/atlas/signals.mjs'
import '../styles/administration.css'

const sections={announcement:'Gazette post',settings:'Site notice',rule:'Rulebook addition',compendium:'Compendium entry',archive:'Archive entry',bestiary:'Bestiary entry'}
const names={content:'Site content',items:'Item requests',atlas:'World Atlas',accounts:'Accounts',activity:'Activity'}
const today=value=>new Date(value).toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
const title=r=>r.name||r.title
const status=r=>r.hidden?'hidden':r.status||'published'
const blank={kind:'announcement',title:'',body:'',hidden:true}

function Dialog({title,children,close,busy}){
 const ref=useRef(null)
 useEffect(()=>{
  const el=ref.current
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog ref={ref} className="editor-window" aria-labelledby="editor-title" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
  <div className="editor-heading"><h2 id="editor-title">{title}</h2>
   <button type="button" disabled={busy} aria-label="Close dialog" onClick={close}><Mark name="close"/></button></div>
  {children}
 </dialog>
}

function Editor({action,row,items,commit,close,busy,error}){
 const [form,set]=useState(row),[problem,warn]=useState('')
 const field=k=>({value:form[k]??'',onChange:e=>set({...form,[k]:e.target.value})})
 const edit=action==='Edit',adding=!row.id
 const publishable=edit&&!items
 const verb=adding?'New publication':action
 const consequences={
  Delete:items?'This removes the request and its approval. Existing saved dossiers are unchanged. Future imports may need a new approval.':'This permanently removes the entry from the website.',
  Hide:items?'The requester will no longer see this item or be able to add it to a new dossier.':'Only the admin will see this entry. You can publish it again later.',
  Publish:'Everyone visiting the website will be able to read this entry.',
  Restore:'The requester will see this item again with its previous decision.',
  Approve:'The requester can add this item to their dossier.',
  Reject:'The requester can revise the proposal and send it again.',
  Reopen:'Return this request to pending review. Existing saved dossiers stay unchanged.'
 }
 async function submit(e){
  e.preventDefault()
  const data={}
  if(edit&&items){
   for(const key of ['name','kind','skill','damage','healing','description'])data[key]=form[key].trim()
   data.healing=data.healing.toLowerCase()
   data.damage=data.damage.toLowerCase()
   const why=itemProblem(data)
   if(why)return warn(why)
  }else if(publishable){
   data.title=form.title.trim()
   data.body=form.body.trim()
   if(!data.title||!data.body)return warn('Enter a title and the text you want readers to see.')
   if(/^@(office|threat|atlas)\//i.test(data.title))return warn('That title is reserved for the Atlas or campaign records.')
   const intent=e.nativeEvent.submitter?.value
   data.hidden=intent==='hidden'||(intent!=='publish'&&!!row.hidden)
   if(adding)Object.assign(data,{kind:form.kind,visibility:'public'})
  }else if(action==='Hide'||action==='Publish'||action==='Restore')data.hidden=action==='Hide'
  else if(items&&action!=='Delete')data.status=({Approve:'approved',Reject:'rejected',Reopen:'pending'})[action]
  if(items&&(edit||data.status))data.review_note=(form.review_note||'').trim()
  if(!adding&&action!=='Delete'&&!Object.keys(data).length)return
  const target=db.from(items?'item_requests':'records')
  let query
  if(adding)query=target.insert(data)
  else{
   query=(action==='Delete'?target.delete():target.update(data)).eq('id',row.id)
   if(!items)query=query.eq('visibility','public')
   if(row.updated_at)query=query.eq('updated_at',row.updated_at)
   else if(items)query=query.eq('status',row.status)
  }
  await commit(query.select('id').single())
 }
 const decision=items&&['Approve','Reject','Reopen'].includes(action)
 return <Dialog title={adding?verb:verb+' '+(items?'item':'publication')} {...{close,busy}}>
  <form onSubmit={submit}><fieldset disabled={busy}>
   {edit?items?<><ItemFields {...{field}}/>{row.status==='approved'&&<p>New copies will use these details. Existing dossiers retain their saved versions.</p>}</>:<>
    <label>Section<select {...field('kind')} disabled={!adding}>{Object.entries(sections).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
    <label>Title<input {...field('title')} required maxLength="140"/></label>
    <label>Content<textarea {...field('body')} required maxLength="50000" rows="8"/></label>
    <p>Hidden entries are visible in this panel only. Publishing makes them visible to everyone.</p>
   </>:<>
    {items?<Proposal row={row}/>:<h3>{row.title}</h3>}
    <p>{consequences[action]}</p>
   </>}
   {(decision||edit&&items)&&<label>Reply to player<textarea rows="2" maxLength="400" {...field('review_note')}/></label>}
   {(problem||error)&&<p role="alert">{problem||error}</p>}
   <div className="bar editor-actions">
    <button type="button" onClick={close}>Cancel</button>
    {publishable?<>{row.hidden&&<button type="submit" value="hidden">Save hidden</button>}<button type="submit" value="publish" className="gold">{row.hidden?'Publish':'Save changes'}</button></>:
    <button type="submit" className={action==='Delete'?'destructive':'gold'}>{edit?'Save changes':action==='Delete'?'Delete permanently':'Confirm '+action.toLowerCase()}</button>}
   </div>
  </fieldset></form>
 </Dialog>
}

export function Administration({uid,records,logs,people,write,refresh,children}){
 const queue=useRequests(uid,true)
 const [tab,setTab]=useState(location.hash==='#admin/atlas'?'atlas':'content'),[filter,setFilter]=useState('all'),[query,search]=useState('')
 const [editor,show]=useState(null),[busy,setBusy]=useState(false),[error,report]=useState('')
 const saving=useRef(false)
 const roster=new Map(people.map(p=>[p.id,p.nickname]))
 const publications=records.filter(r=>r.visibility==='public'&&!r.campaign&&!reserved(r)&&Object.hasOwn(sections,r.kind))
 const items=tab==='items'
 const rows=items?queue.rows:publications
 const statuses=items?['pending','approved','rejected','hidden']:['published','hidden']
 const term=query.toLowerCase().trim()
 const visible=rows.filter(r=>(filter==='all'||status(r)===filter)&&
  [title(r),r.body,r.description,sections[r.kind],r.kind,roster.get(r.owner)].some(s=>s?.toLowerCase().includes(term)))
 const pending=queue.rows.filter(r=>status(r)==='pending').length
 const open=(action,row)=>{report('');show({action,row})}
 const close=()=>{show(null);report('')}
 function switchTo(key){
  if(key==='atlas'||tab==='atlas')history.replaceState(null,'',key==='atlas'?'#admin/atlas':'#admin')
  setTab(key);setFilter('all');search('');report('')
 }
 async function submit(operation){
  if(saving.current)return
  saving.current=true;setBusy(true);report('')
  try{await operation()}catch(e){report(e.message||'Could not update the register. Refresh and try again.')}
  finally{saving.current=false;setBusy(false)}
 }
 const commit=q=>submit(async()=>{await write(q);if(items)await queue.refresh();show(null)})
 return <div className="admin-office">
  <nav aria-label="Admin sections">
   {Object.entries(names).map(([k,v])=><button type="button" key={k} aria-pressed={tab===k} onClick={()=>switchTo(k)}>{v}
    {k==='items'&&<span aria-label={pending+' awaiting review'}>{pending}</span>}</button>)}
  </nav>
  <div className="admin-heading">
   <h2>{items?'Custom items':tab==='content'?'Publications':tab==='atlas'?'World Atlas':tab==='activity'?'Recent activity':'Member roles'}</h2>
   <div className="bar">
    <button type="button" disabled={busy} onClick={()=>submit(()=>Promise.all([refresh(),queue.refresh()]))}>Refresh</button>
    {tab==='content'&&<button type="button" className="gold" onClick={()=>open('Edit',blank)}>+ New post</button>}
   </div>
  </div>
  {!editor&&(error||items&&queue.error)&&<p role="alert">{error||queue.error}</p>}
  {tab==='atlas'?<AtlasEditor {...{records,write,submit,busy}}/>:tab==='accounts'?children:tab==='activity'?<section className="admin-log">
   {logs.length===0&&<p>No activity recorded yet.</p>}
   {logs.map(r=><div key={r.id}><time>{today(r.event_time)}</time><strong>{roster.get(r.actor)||'System'}</strong><span>{r.operation.toLowerCase()} · {r.collection.replaceAll('_',' ')}</span></div>)}
  </section>:<>
   <div className="admin-tools">
    <input type="search" value={query} onChange={e=>search(e.target.value)} aria-label="Search content" placeholder={items?'Search by item or requester':'Search by title, section or text'}/>
    <select aria-label="Filter by status" value={filter} onChange={e=>setFilter(e.target.value)}>
     <option value="all">All statuses ({rows.length})</option>
     {statuses.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)} ({rows.filter(r=>status(r)===s).length})</option>)}
    </select>
   </div>
   <div className="admin-list">
    {!visible.length&&<div className="admin-empty"><Mark name={items?'folder':'quill'}/>
     <h3>{rows.length?'No matches':items?'No item requests yet':'No publications yet'}</h3>
     <p>{rows.length?'Try another word or status.':items?'Proposals from the character builder and inventory will appear here.':'Create a Gazette post, a site notice or an addition to the field library.'}</p>
     {rows.length>0&&<button onClick={()=>switchTo(tab)}>Clear filters</button>}
    </div>}
    {visible.map(r=>{
     const actions=r.hidden?[items?'Restore':'Publish']:items?[...(r.status==='pending'?['Approve','Reject']:['Reopen']),'Hide']:['Hide']
     return <article key={r.id}>
      <div className="admin-meta"><span data-state={status(r)}>{status(r)}</span>
       {items?roster.get(r.owner)||'Member':sections[r.kind]} · {today(r.updated_at||r.created_at)}</div>
      {items?<Proposal row={r}/>:<><h3>{r.title}</h3>{r.body.length>360?<details><summary>Read full entry</summary><p>{r.body}</p></details>:<p>{r.body}</p>}</>}
      <div className="bar">{['Edit',...actions,'Delete'].map(a=><button type="button" key={a} className={a==='Delete'?'danger-link':['Approve','Publish','Restore'].includes(a)?'gold':''} disabled={busy} onClick={()=>open(a,r)}>{a}</button>)}</div>
     </article>
    })}
   </div>
  </>}
  {editor&&<Editor {...editor} {...{close,items,commit,busy,error}}/>}
 </div>
}
