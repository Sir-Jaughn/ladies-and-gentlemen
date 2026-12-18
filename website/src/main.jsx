import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {db,request,storage,image} from '../services/database.js'
import {Builder,Sheet} from '../components/Dossier.jsx'
import {Office,Records,Account} from '../components/Office.jsx'
import {Home,Clock,pages,Reference,artFile} from '../pages/Library.jsx'
import {character,download,catalog} from '../../foundry-system/ledger.mjs'
import {Finder,Collection} from '../pages/Collection.jsx'
import '../styles/noir.css'
import '../../foundry-system/reader.css'
import '../styles/archive.css'

const nonce=/^#link-([A-Za-z0-9]{32})$/.exec(location.hash)?.[1]
const route=()=>Object.hasOwn(pages,location.hash.slice(1).split('/')[0])?location.hash.slice(1).split('/')[0]:'home'
const local=()=>JSON.parse(localStorage.getItem(storage)||'[]')
const initial={roster:[],records:[],campaigns:[],role:'guest',people:[],logs:[],members:[]}
function App(){
 const [user,U]=useState(null),[ready,Ready]=useState(false),[page,P]=useState(nonce?'dashboard':route),[recover,Rec]=useState(location.hash.includes('type=recovery')),[data,A]=useState(initial),[selected,S]=useState(''),[row,F]=useState(null),[notice,N]=useState(''),[menu,H]=useState(false),[versions,V]=useState([]),[dirty,G]=useState(false),[busy,W]=useState(false)
 const [peer,Peer]=useState(''),[connected,Connected]=useState(false)
 const [finding,Find]=useState(false)
 useEffect(()=>{const key=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();Find(true)}if(e.key==='Escape'){Find(false);H(false)}};window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)},[])
 const collection=['rules','compendium','map','bestiary'].includes(page)
 const revision=useRef(0),saving=useRef(false)
 const uid=user?.id,{role,campaigns,records,roster}=data,admin=role==='admin',manager=admin||role==='gm'
 const cid=campaigns.find(x=>x.id===selected)?.id||campaigns[0]?.id||null
 const canManage=!!cid&&(admin||role==='gm'&&campaigns.some(x=>x.id===cid&&x.gm===uid))
 const nav=Object.keys(pages).filter(k=>!['sheet','login','home'].includes(k)&&(k!=='gm'||manager)&&(k!=='admin'||admin))
 const run=async fn=>{try{return await fn()}catch(e){N(e.message||'Unable to complete this request.');return false}}
 async function refresh(u=user){
 const token=++revision.current
 const from=t=>db.from(t).select()
 if(!u){
 const f=local()
 A({...initial,roster:f})
 const records=await request(from('records').order('updated_at',{ascending:false}))
 if(revision.current===token)A({...initial,roster:local(),records})
 return
 }
 const {role}=await request(from('roles').eq('id',u.id).single())
 const [roster,campaigns,records,members,people,logs,pref]=await Promise.all([request(from('characters').order('updated_at',{ascending:false})),request(from('campaigns').order('created_at')),request(from('records').order('updated_at',{ascending:false})),request(from('members')),role==='admin'?request(db.from('profiles').select('id,nickname,roles(role)')):[],role==='admin'?request(from('activity').order('id',{ascending:false}).limit(40)):[],request(from('preferences').eq('id',u.id).maybeSingle())])
 if(revision.current!==token)return
 S(old=>old||pref?.settings.campaign||'')
 A({role,roster,campaigns,records,members,people,logs})
 }
 useEffect(()=>{
 const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{
 if(event==='PASSWORD_RECOVERY'){Rec(true);location.hash='login'}
 if(['SIGNED_IN','SIGNED_OUT','INITIAL_SESSION'].includes(event))U(old=>old?.id===session?.user?.id?old:session?.user||null)
 Ready(true)
 })
 return ()=>subscription.unsubscribe()
 },[])
 useEffect(()=>{if(!ready)return
 F(null);G(false);V([]);S('');A(initial);run(()=>refresh(user))
 },[uid,ready])
 useEffect(()=>{
 const move=()=>{
 if(page==='sheet'&&dirty&&route()!=='sheet'&&!confirm('Leave without saving your changes?')){location.hash='sheet';return}
 if(route()!=='sheet'){F(null);V([]);G(false)}
 P(route());H(false);N('');window.scrollTo(0,0)
 }
 const warn=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
 window.addEventListener('hashchange',move);window.addEventListener('beforeunload',warn)
 return ()=>{window.removeEventListener('hashchange',move);window.removeEventListener('beforeunload',warn)}
 },[page,dirty])
 useEffect(()=>{
 if(!nonce||!window.opener)return
 const receive=e=>{
 if(e.source!==window.opener||e.data?.nonce!==nonce||!/^https?:\/\//.test(e.origin))return
 if(e.data.cmd==='connected'&&!peer)Peer(e.origin)
 if(e.data.cmd==='review'&&peer===e.origin&&uid&&connected){
 run(()=>{const sheet=character(e.data.sheet),match=roster.find(x=>x.owner===uid&&x.sheet.uid===sheet.uid)
 if(confirm('Review '+sheet.name+' from '+peer+'? '+(match?'A saved version already exists. Saving will create a new revision.':'Save after reviewing the new sheet.')))open({...match,sheet},true)})
 Connected(false);Peer('')
 }
 }
 window.addEventListener('message',receive)
 if(!peer)window.opener.postMessage({cmd:'hello',nonce},'*')
 return ()=>window.removeEventListener('message',receive)
 },[uid,roster,peer,connected])
 const write=async query=>{await request(query);await refresh();N('Register updated.')}
 const record=kind=><Records key={kind+(cid||'')} {...{kind,records,admin,canManage,uid,cid,write,run}}/>
 function open(r,changed=false){
 const sheet=character(r.sheet)
 F({...r,sheet});V([]);G(changed);location.hash='sheet'
 }
 async function importFile(f){
 if(!f)return
 if(f.size>6000000)throw Error('Maximum file size is 6 MB.')
 const sheet=character(JSON.parse(await f.text()))
 const match=roster.find(r=>r.sheet.uid===sheet.uid&&(!uid||r.owner===uid))
 if(match&&(!confirm('A matching dossier exists. Review its replacement? Saving will create a new revision.')))return
 if(match&&match.sheet.type!==sheet.type)throw Error('Character type mismatch.')
 open({...match,sheet},true)
 }
 function save(){
 if(saving.current)return
 saving.current=true;W(true)
 run(async()=>{
 const sheet=character(row.sheet)
 if(!uid){
 const list=local(),old=list.find(v=>v.sheet.uid===sheet.uid)
 if((old?.version||0)!==(row.version||0))throw Error('A matching record changed. Export a copy and reload first.')
 const v={sheet,id:sheet.uid,version:(row.version||0)+1,history:old?[{version:old.version,sheet:old.sheet},...old.history].slice(0,3):[]}
 localStorage.setItem(storage,JSON.stringify([v,...list.filter(x=>x.id!==v.id)]))
 A({...data,roster:local()});F(v)
 }else{
 const p={sheet,campaign:row.campaign||null}
 const q=db.from('characters')
 const v=await request((row.id?q.update(p).eq('id',row.id).eq('version',row.version):q.insert(p)).select().single())
 F(v);await refresh()
 }
 if(row.draft)localStorage.removeItem(row.draft)
 G(false);V([]);N(uid?'Saved to your cloud roster.':'Saved in this browser. Export a copy for safekeeping.')
 }).finally(()=>{saving.current=false;W(false)})
 }
 const restore=()=>run(async()=>{
 const list=uid?await request(db.from('backups').select('sheet,version').eq('character_id',row.id).order('version',{ascending:false}).limit(20)):row.history
 if(!list?.length)N('No earlier revisions.');V(list||[])
 })
 function duplicate(){const sheet=character(row.sheet);sheet.name=(sheet.name.slice(0,90)+' · Copy');sheet.uid=crypto.randomUUID();sheet.system.recordID='';open({sheet},true);N('New copy. Save to keep it.') }
 const link=peer&&<section className="panel"><h2>Foundry transfer</h2><p>Continue only if you just opened this window from your trusted table at <strong>{peer}</strong>. Return to Foundry to confirm the transfer. The link expires after five minutes.</p>
 {!uid?<a href="#login">Sign in to continue</a>:<><button onClick={()=>{Connected(true);window.opener.postMessage({cmd:'push',nonce},peer)}}>{connected?'Confirm in Foundry':'Review Foundry copy here'}</button>
 {roster.filter(x=>x.owner===uid).map(x=><div className="bar" key={x.id}><button onClick={()=>{if(confirm('Send the entire saved sheet for '+x.sheet.name+' including notes and artwork to '+peer+'?')){window.opener.postMessage({cmd:'pull',nonce,sheet:character(x.sheet)},peer);Peer('');N('Return to your table to review the import.')}}}>Send {x.sheet.name} to Foundry</button></div>)}</>}</section>
 const desk=<>{link}<div className="bar"><a className="btn gold" href="#create">Create a character</a><label className="btn">Import JSON<input hidden type="file" accept=".json" onChange={e=>{const f=e.target.files[0];e.target.value='';run(()=>importFile(f))}}/></label><button onClick={()=>run(()=>refresh())}>Refresh</button></div>
 <p>{uid?'Cloud roster · Select a character to edit or transfer.':'Local roster · Saved on this browser only. To move a local Agent to your account, export it before signing in.'}</p>
 <div className="cards">{roster.map(x=><button key={x.id} className="person" onClick={()=>run(()=>open(x))}><img className="avatar" src={image(x.sheet.img)||artFile(0)} alt=""/><span><small>{x.sheet.type} · v{x.version}</small><h3>{x.sheet.name}</h3>{x.sheet.system.calling} →</span></button>)}</div></>
 const auth=<Account {...{user,recover,run,notify:N,role,refresh}}/>
 const portal=()=>{
 if(page==='login'||recover)return auth
 if(role==='suspended')return <p>Account access is suspended.</p>
 if(page==='dashboard')return <>{desk}<h2>Field desk</h2><div className="bar">{['map','rules','case','journal'].map(k=><a className="btn" key={k} href={'#'+k}>{pages[k]}</a>)}</div>{record('announcement')}{record('settings')}</>
 if(page==='characters')return desk
 if(page==='create')return <Builder {...{manager,user,run}} open={r=>open(r,true)}/>
 if(page==='sheet')return row?<>{versions.length>0&&<div className="panel">Load a previous revision, review, then save. {versions.map(v=><button key={v.version} onClick={()=>confirm('Replace unsaved edits with this revision?')&&open({...row,sheet:v.sheet},true)}>v{v.version} · {v.sheet.name}</button>)}</div>}<fieldset disabled={busy}><Sheet {...{row,update:r=>{F(r);G(true)},save,backup:()=>run(()=>download(character(row.sheet),row.sheet.name)),restore:row.id&&(!uid||row.owner===uid)?restore:null,user,run,campaigns,duplicate,manager}}/></fieldset></>:desk
 if(page==='gm'||page==='admin')return (page==='gm'?manager:admin)?<Office {...{admin,adminPage:page==='admin',cid,campaigns,canManage,write,run,people:data.people,members:data.members,logs:data.logs,record}}/>:<p>This area requires an assigned role.</p>
 if(collection)return <><Collection key={page+cid+uid} {...{page,uid,cid,canManage,records,write,run,roster,open}}/>{page!=='map'&&record(page==='rules'?'rule':page)}</>
 return <><Reference key={page} page={page}/>{['journal','case','archive','bestiary','compendium','rules','evidence'].includes(page)&&record(page==='rules'?'rule':page)}</>
 }
 return <><header><a className="brand" href="#home"><Clock/> <span>Ladies <i>&amp;</i> Gentlemen</span></a><nav>{['home','characters','map','compendium','rules','case'].map(k=><a className={page===k?'here':''} key={k} href={'#'+k}>{pages[k]}</a>)}</nav>
 <button className="searchbutton" title="Search · Ctrl K" aria-label="Search" onClick={()=>Find(true)}><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></button>
 <button className="menu" aria-expanded={menu} onClick={()=>H(!menu)}>☰ <span>Explore</span></button><a className="account" href="#login">{uid?'Account':'Sign in'} ↗</a></header>
 {finding&&<Finder close={()=>Find(false)}/>}
 {menu&&<div className="overlay" onClick={()=>H(false)}><aside>{nav.map(k=><a key={k} href={'#'+k}>{pages[k]} <b>↗</b></a>)}</aside></div>}
 {notice&&<button className="notice" role="status" onClick={()=>N('')}>{notice}　×</button>}
 {!recover&&page==='home'?<Home announcements={<>{record('announcement')}{!records.some(r=>r.kind==='announcement')&&<p>New Agents can begin with <a href="#rules/0">Start Here</a> and create their first dossier without an account.</p>}</>}/>:<main className={collection?"wrap wide":"wrap"}><div className="bar heading"><div><small><a href="#home">Home</a>　/　{['create','sheet'].includes(page)&&<><a href="#characters">My Dossiers</a>　/　</>}{pages[page]}　·　{role}</small>{!collection&&<h1>{pages[page]}{dirty?' *':''}</h1>}</div>
 {campaigns.length>0&&<select aria-label="Campaign" value={cid||''} onChange={e=>{const campaign=e.target.value;S(campaign);run(()=>request(db.from('preferences').update({settings:{campaign}}).eq('id',uid)))}}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select>}</div>{ready?portal():<p role="status">Opening the register…</p>}</main>}
 <footer><a href="#home">Ladies &amp; Gentlemen</a><span>◆</span><a href="#news">v0.4.0</a><a href="#downloads">Downloads</a><a href="#rules/23">Foundry transfer</a></footer></>
}
createRoot(document.getElementById('root')).render(<App/>)

