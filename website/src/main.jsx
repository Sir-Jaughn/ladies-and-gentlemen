import {FieldDesk} from '../components/FieldDesk.jsx'
import {activeFile,draftFor,remember} from '../services/desk.mjs'
import React,{useEffect,useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {db,request,storage} from '../services/database.js'
import {Builder,Sheet} from '../components/Dossier.jsx'
import {Office,Records,Account} from '../components/Office.jsx'
import {Masthead,Register} from '../components/Agency.jsx'
import {Home,pages,Reference,version} from '../pages/Library.jsx'
import {character,download} from '../../foundry-system/ledger.mjs'
import {Finder,Collection} from '../pages/Collection.jsx'
import '../styles/noir.css'
import '../../foundry-system/reader.css'
import '../styles/archive.css'
import '../../foundry-system/deco.css'
import '../../foundry-system/bindings.css'
import '../styles/agency.css'
import '../styles/register.css'
import '../../foundry-system/plates.css'
import '../styles/registry.css'
import '../styles/field-desk.css'
import '../../foundry-system/midnight.css'
import '../styles/accounts.css'
import '../../foundry-system/folio.css'
import '../styles/salon-desk.css'
import '../styles/papers.css'
import '../styles/desk.css'
import '../styles/gilt.css'
import '../styles/binder.css'
import '../styles/chart.css'
import {CrisisRelay} from '../components/CrisisRelay.jsx'
import '../styles/crisis.css'
import {Notebook} from '../components/Notebook.jsx'
import {Journal} from '../components/Journal.jsx'

const nonce=/^#link-([A-Za-z0-9]{32})$/.exec(location.hash)?.[1]
const route=()=>Object.hasOwn(pages,location.hash.slice(1).split('/')[0])?location.hash.slice(1).split('/')[0]:'home'
const local=()=>JSON.parse(localStorage.getItem(storage)||'[]')
const initial={roster:[],records:[],campaigns:[],role:'guest',people:[],logs:[],members:[]}
function App(){
 const [user,U]=useState(null),[ready,Ready]=useState(false),[page,P]=useState(nonce?'dashboard':route),[recover,Rec]=useState(location.hash.includes('type=recovery')),[data,A]=useState(initial),[selected,S]=useState(''),[row,F]=useState(null),[notice,N]=useState(''),[menu,H]=useState(false),[versions,V]=useState([]),[dirty,G]=useState(false),[busy,W]=useState(false)
 const [peer,Peer]=useState(''),[connected,Connected]=useState(false)
 const closingFile=useRef(false),shelfPosition=useRef(null),journalGuard=useRef(null)
 const closeFile=()=>{closingFile.current=true;location.hash='characters'}
 const [finding,Find]=useState(false)
 useEffect(()=>{
  if(!/^(Saved |Export started)/.test(notice))return
  const timeout=setTimeout(()=>N(''),4500)
  return ()=>clearTimeout(timeout)
 },[notice])
 useEffect(()=>{const key=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();H(false);Find(true)}if(e.key==='Escape'){Find(false);H(false)}};window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)},[])
 const collection=['rules','compendium','map','bestiary'].includes(page)
 const revision=useRef(0),saving=useRef(false)
 const uid=user?.id,{role,campaigns,roster}=data,admin=!!uid&&role==='admin'&&data.people.some(p=>p.id===uid&&p.roles?.role==='admin'),manager=admin||role==='gm'
 // The reader keeps the lifted page mounted while a menu or notice changes.
 const records=useMemo(()=>data.records.filter(r=>!r.hidden),[data.records])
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
 A({role,roster,campaigns,records,members,people,logs,settings:pref?.settings||{}})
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
 const move=event=>{
 if(page==='journal'&&route()!=='journal'&&journalGuard.current&&!journalGuard.current()){location.replace(event.oldURL);return}
 if(page==='sheet'&&dirty&&!closingFile.current&&route()!=='sheet'&&!confirm('Leave without saving your changes?')){location.hash='sheet';return}
 if(!['sheet','characters'].includes(route()))shelfPosition.current=null
 if(route()!=='sheet'){closingFile.current=false;F(null);V([]);G(false)}
 const turning=page===route()&&['map','create','sheet'].includes(page)||page==='rules'&&route()==='rules'&&![event.oldURL,event.newURL].some(url=>url.includes('#rules/guide'))
 P(route());H(false);N('');if(!turning)window.scrollTo(0,0)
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
 const record=kind=><Records key={'records-'+kind+(cid||'')} {...{kind,records,admin,canManage,uid,cid,write,run}}/>
 function open(r,changed=false){
 const sheet=character(r.sheet)
 if(!changed)remember(uid,r)
 F({...r,sheet});V([]);G(changed);location.hash='sheet'
 }
 function exportFile(c){
  download(character(c),c.name)
  N('Export started. In Foundry, open the Actor’s Dossier and choose Import JSON.')
 }
 function save(){
 if(saving.current)return
 saving.current=true;W(true)
 run(async()=>{
 const sheet=character(row.sheet)
 if(!uid){
 const list=local(),old=list.find(v=>v.sheet.uid===sheet.uid)
 if((old?.version||0)!==(row.version||0))throw Error('A matching record changed. Export a copy and reload first.')
 const v={sheet,id:sheet.uid,version:(row.version||0)+1,history:old?[{version:old.version,sheet:old.sheet},...(old.history||[])].slice(0,3):[]}
 localStorage.setItem(storage,JSON.stringify([v,...list.filter(x=>x.id!==v.id)]))
 A({...data,roster:local()});F(v);remember(uid,v)
 }else{
 const p={sheet,campaign:row.campaign||null}
 const q=db.from('characters')
 const v=await request((row.id?q.update(p).eq('id',row.id).eq('version',row.version):q.insert(p)).select().single())
 F(v);remember(uid,v);await refresh()
 }
 if(row.draft)localStorage.removeItem(row.draft)
 if(row.noteDraft)localStorage.removeItem(row.noteDraft)
 G(false);V([]);N(uid?'Saved to your cloud roster.':'Saved in this browser. Export JSON for a backup.')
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
 const desk=<>{link}<Register {...{roster,uid,run,open,refresh,exportFile,shelfPosition}}/></>
 const auth=<Account {...{user,roster,open,recover,run,notify:N,role,refresh}}/>
 const campaignPicker=campaigns.length>0&&<select aria-label="Campaign" value={cid||''} onChange={e=>{const campaign=e.target.value;S(campaign);run(()=>request(db.from('preferences').update({settings:{...data.settings,campaign}}).eq('id',uid)))}}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select>
 const portal=()=>{
 if(page==='login'||recover)return auth
 if(role==='suspended')return <p>Account access is suspended.</p>
 if(page==='dashboard')return <>{link}<FieldDesk key={uid||'guest'} {...{roster,open,user,run,exportFile}}/>{record('announcement')}{record('settings')}</>
 if(page==='characters')return desk
 if(page==='journal')return <Journal key={uid||'guest'} {...{uid,roster,open}} guard={journalGuard}/>
 if(page==='notebook')return <Notebook key={uid||'guest'} {...{uid,roster,open,run}}/>
 if(page==='bulletin')return <><Reference page={page}/>{record('announcement')}</>
 if(page==='create')return <Builder key={uid||'guest'} {...{manager,user,run}} open={r=>open(r,true)}/>
 if(page==='sheet')return row?<>{versions.length>0&&<div className="panel sheet-revisions"><button aria-label="Close revisions" onClick={()=>V([])}>×</button><p>Load a previous revision, review it, then save.</p>{versions.map(v=><button key={v.version} onClick={()=>confirm('Replace unsaved edits with this revision?')&&open({...row,sheet:v.sheet},true)}>v{v.version} · {v.sheet.name}</button>)}</div>}<fieldset disabled={busy}><Sheet key={row.sheet.uid} {...{row,dirty,closeFile,update:r=>{N('');F(r);G(true)},save,backup:()=>run(()=>exportFile(row.sheet)),campaignPicker,restore:row.id&&(!uid||row.owner===uid)?restore:null,user,run,campaigns,duplicate,manager}}/></fieldset></>:desk
 if(page==='gm'||page==='admin')return (page==='gm'?manager:admin)?<Office key={uid} {...{uid,admin,adminPage:page==='admin',cid,campaigns,canManage,write,run,people:data.people,members:data.members,logs:data.logs,record,records:data.records,refresh}}/>:<p>This area requires an assigned role.</p>
 if(collection)return <><Collection timeZone={data.settings?.timeZone||data.settings?.timezone} key={page+cid+uid} {...{page,uid,cid,admin,canManage,records,write,run,roster,open}}/>{page!=='map'&&record(page==='rules'?'rule':page)}</>
 return <><Reference key={page} page={page}/>{['case','archive','bestiary','compendium','rules','evidence'].includes(page)&&record(page==='rules'?'rule':page)}</>
 }
 return <><Masthead {...{page,uid,nav,menu}} toggle={H} search={()=>Find(true)}/>
 <CrisisRelay {...{records,page,ready}}/>
 {finding&&<Finder close={()=>Find(false)}/>}
 {notice&&page!=='sheet'&&<button className="notice" role="status" onClick={()=>N('')}>{notice}　×</button>}
 {!recover&&page==='home'?<Home draft={ready&&draftFor(uid)} active={ready&&activeFile(uid,roster).file} resume={r=>run(()=>open(r))} announcements={admin||records.some(r=>r.kind==='announcement'&&(!r.campaign||r.campaign===cid))?record('announcement'):null}/>:<main key={page} tabIndex={-1} id="content" data-page={page} className={collection?"wrap wide":"wrap"}><div className="bar heading"><div>
 <div className="crumbs"><a href="#home">Home</a>{['create','sheet'].includes(page)&&<a href="#characters">My Dossiers</a>}<span>{pages[page]}</span></div>{page!=='journal'&&!collection&&!(page==='sheet'&&row)&&<h1 className="lg-rule">{page==='sheet'&&!row?pages.characters:pages[page]}</h1>}{page==='sheet'&&row&&dirty&&<span className="unsaved" role="status">Unsaved changes</span>}</div>
 {page!=='journal'&&!(page==='sheet'&&row)&&campaignPicker}</div>
 {notice&&page==='sheet'&&<div className={'sheet-message'+(/^(Saved |Export started)/.test(notice)?' saved':'')} role={/^(Saved |Export started)/.test(notice)?'status':'alert'}>{notice}<button aria-label="Dismiss message" onClick={()=>N('')}>×</button></div>}
 {ready?portal():<p role="status">Opening the register…</p>}</main>}
 <footer><a className="footer-brand" href="#home">Ladies <i>&amp;</i> Gentlemen</a><span className="foot-line"/>
 <a href="#rules/0">Start here</a><a href="#rules/23">Foundry transfer</a><a href="#downloads">Downloads</a><a href="#news">v{version}</a></footer></>
}
createRoot(document.getElementById('root')).render(<App/>)

