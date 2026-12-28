import {Administration} from './Administration.jsx'
import {Membership} from './Service.jsx'
import {Mark} from './Mark.jsx'
import React,{useState} from 'react'
import {db,request,site} from '../services/database.js'
export function Account({user,roster,open,recover,run,notify,role,refresh}){
 const [mode,M]=useState('Sign in')
 const reset=mode==='Reset password',create=mode==='Register'
 async function submit(e){
 e.preventDefault()
 const values=Object.fromEntries(new FormData(e.currentTarget))
 await run(async()=>{
 if(recover){await request(db.auth.updateUser({password:values.password}));notify('Password updated.');location.replace(site+'#dashboard');location.reload();return}
 if(user){await request(db.auth.signOut());location.replace(site);location.reload();return}
 if(reset){await request(db.auth.resetPasswordForEmail(values.email,{redirectTo:site}));return notify('Check your inbox for a recovery link.')}
 if(create){
 const d=await request(db.auth.signUp({email:values.email,password:values.password,options:{emailRedirectTo:site,data:{nickname:values.nickname}}}))
 if(!d.session){M('Sign in');return notify('Check your inbox to confirm your address, then sign in.')}
 }else await request(db.auth.signInWithPassword(values))
 location.hash='dashboard'
 })
 }
 return <form className="panel narrow" onSubmit={submit}><h2>{recover?'Set a new password':user?'Agency credentials':mode}</h2>
 {user&&!recover&&role==='admin'&&<a className="btn" href="#admin">Open Admin Panel</a>}
 {user&&!recover?<><Membership {...{user,roster,open,run}}/><p>{user.email} · {role}</p><p>Share this ID privately with your GM to join a case.</p><input aria-label="Private account ID" value={user.id} readOnly onFocus={e=>e.target.select()}/></>:<>
 {create&&!recover&&<><p>New accounts start as <strong>Players</strong>.</p><label>Display name<input name="nickname" required maxLength="64"/></label></>}
 {!recover&&<label>Email<input name="email" type="email" required autoComplete="email"/></label>}
 {(!reset||recover)&&<label>Password<input type="password" required minLength="8" name="password" autoComplete={create||recover?'new-password':'current-password'}/></label>}</>}
 <button className="gold">{recover?'Save password':user?'Sign out':mode}</button>
 {!user&&!recover&&<div className="bar">{['Sign in','Register','Reset password'].filter(v=>v!==mode).map(v=><button type="button" key={v} onClick={()=>M(v)}>{v}</button>)}</div>}</form>
}
const empty={title:'',body:'',links:[]}
export function Records({kind,records,admin,canManage,uid,cid,write,run}){
 const [edit,E]=useState(null),[archive,viewArchive]=useState(false)
 const personal=kind==='roll',publish=['announcement','settings','bestiary','archive','rule','compendium'].includes(kind)
 const options=personal?['personal',...(cid?['team']:[])]:[...(canManage?['gm','team']:[]),...(publish&&admin?['public']:[])]
 const rows=records.filter(x=>!/^@(office|threat|atlas)\//.test(x.title)&&x.kind===kind&&(!x.campaign||x.campaign===cid))
 const create=uid&&options.length&&kind!=='roll'
 const cases=kind==='case',press=kind==='announcement'
 const closed=x=>x.title.startsWith('[Closed] ')
 const shown=cases?rows.filter(x=>closed(x)===archive):rows
 if(cases&&!cid)return null
 const classify=x=>run(async()=>{
   const title=closed(x)?x.title.slice(9):'[Closed] '+x.title
   if(title.length>140)throw Error('Shorten this case title to 131 characters before filing it.')
   await write(db.from('records').update({title}).eq('id',x.id).eq('updated_at',x.updated_at).select().single())
   viewArchive(!closed(x))
 })
 const change=o=>E({...edit,...o})
 return <section className={press?'press-room':'records'}>
 {cases&&<h2>Campaign briefings</h2>}
 {cases&&<div className="bar case-switch"><button aria-pressed={!archive} onClick={()=>viewArchive(false)}>Open cases</button><button aria-pressed={archive} onClick={()=>viewArchive(true)}>Closed cases · {rows.filter(closed).length}</button></div>}
 {press&&!!rows.length&&<div className="newshead"><small>International edition · Agency dispatches</small><h2>Ladies &amp; Gentlemen Gazette</h2></div>}
 {create?<button onClick={()=>E({...empty,visibility:options[0]})}>+ New {press?'dispatch':kind}</button>:null}
 {edit&&<form className="panel" onSubmit={e=>{e.preventDefault();run(async()=>{
 if(/^@atlas\//i.test(edit.title))throw Error('Use the World Atlas admin panel to create a transmission.')
 const data={title:edit.title,body:edit.body,links:edit.links,visibility:edit.visibility,campaign:['team','gm'].includes(edit.visibility)?cid:null}
 await write(edit.id?db.from('records').update(data).eq('id',edit.id).eq('updated_at',edit.updated_at).select().single():db.from('records').insert({...data,kind}));E(null)
 })}}>
 <label>Title<input required maxLength="140" value={edit.title} onChange={e=>change({title:e.target.value})}/></label>
 <label>{kind==='case'?'Objectives and briefing':kind==='encounter'?'Initiative, threats and round notes':'Entry'}<textarea rows="5" required maxLength="50000" value={edit.body} onChange={e=>change({body:e.target.value})}/></label>
 <label>Visibility<select value={edit.visibility} onChange={e=>change({visibility:e.target.value})}>{options.map(v=><option key={v}>{v}</option>)}</select></label>
 {kind==='evidence'&&rows.filter(x=>x.id!==edit.id).map(x=><label className="bar" key={x.id}><input type="checkbox" checked={edit.links.includes(x.id)} onChange={e=>change({links:e.target.checked?[...edit.links,x.id]:edit.links.filter(y=>y!==x.id)})}/>Link to {x.title}</label>)}
 <div className="bar"><button className="gold">Save entry</button><button type="button" onClick={()=>E(null)}>Cancel</button></div></form>}
 <div className="cards">{shown.map(x=><article key={x.id} className={'note '+kind}><small>{x.visibility} · {new Date(x.updated_at).toLocaleDateString()}</small><h3>{cases&&closed(x)?x.title.slice(9):x.title}</h3><p>{x.body}</p>
 {rows.filter(y=>x.links.includes(y.id)||y.links.includes(x.id)).map(y=><div key={y.id}>⤷ {y.title}</div>)}
 {(personal?x.owner===uid:x.visibility==='public'?admin:canManage)&&<div className="bar">{cases&&<button onClick={()=>classify(x)}>{closed(x)?'Reopen case':'Close & archive'}</button>}{kind!=='roll'&&<button onClick={()=>E(x)}>Edit</button>}<button onClick={()=>confirm('Permanently delete “'+x.title+'”?')&&run(()=>write(db.from('records').delete().eq('id',x.id).eq('updated_at',x.updated_at).select('id').single()))}>Delete</button></div>}</article>)}</div>
 {cases&&!shown.length&&<p>{archive?'No closed cases in this campaign.':'No campaign briefings on file.'}</p>}
 {!rows.length&&!create&&['evidence','encounter'].includes(kind)&&<p>{!uid?'Sign in to access this collection.':'No visible entries for this campaign.'}</p>}</section>
}
const memberRoles={player:'Player',gm:'GM',suspended:'Suspended'}
function Accounts({uid,people,write,run}){
 const [saving,setSaving]=useState(null)
 const self=people.find(p=>p.id===uid)
 if(self?.roles?.role!=='admin')return null
 const members=people.filter(p=>p.id!==uid).sort((a,b)=>a.nickname.localeCompare(b.nickname))
 async function change(person,next){
   const current=person.roles?.role
   if(saving||person.id===uid||next===current||!Object.hasOwn(memberRoles,current)||!Object.hasOwn(memberRoles,next))return
   if(!confirm('Change '+person.nickname+' from '+memberRoles[current]+' to '+memberRoles[next]+'?'))return
   setSaving(person.id)
   try{
     await run(()=>write(db.from('roles').update({role:next}).eq('id',person.id).eq('role',current).select('id,role').single()))
   }finally{setSaving(null)}
 }
 return <section className="panel portal-accounts" aria-labelledby="accounts-title">
   <h2 id="accounts-title">Accounts</h2>
   <p>New accounts start as <strong>Players</strong>. Only you can change member roles.</p>
   <div className="portal-member portal-owner">
     <strong>{self.nickname}</strong>
     <span title="Your administrator role is locked"><Mark name="key"/>Admin · You</span>
   </div>
   {members.map(p=><div className="portal-member" key={p.id}>
     <div><strong>{p.nickname}</strong><span className="portal-member-id">{p.id}</span></div>
     {Object.hasOwn(memberRoles,p.roles?.role)?
       <select aria-label={'Role for '+p.nickname} disabled={saving!==null} value={p.roles.role} onChange={e=>change(p,e.target.value)}>
         {Object.entries(memberRoles).map(([value,label])=><option key={value} value={value}>{label}</option>)}
       </select>:<span>Role unavailable</span>}
   </div>)}
   {!members.length&&<p className="portal-awaiting">When someone joins, you can set their role to Player, GM or Suspended here.</p>}
 </section>
}
export function Office({uid,admin,adminPage,cid,campaigns,canManage,write,run,people,members,logs,record,records,refresh}){
 const c=campaigns.find(x=>x.id===cid)
 const save=(table,p,id)=>run(()=>write(db.from(table).update(p).eq('id',id).select().single()))
 if(adminPage)return admin&&<Administration {...{uid,people,logs,records,write,refresh}}>
  <Accounts {...{uid,people,write,run}}/>
 </Administration>
 return <><div className="panel"><h2>Campaigns</h2><div className="bar"><button className="gold" onClick={()=>{const title=prompt('Campaign title');if(title?.trim())run(()=>write(db.from('campaigns').insert({title})))}}>Create campaign</button><a className="btn" href="#create">Create NPC or threat</a></div>
 {canManage&&<><h3>{c.title}</h3><div className="bar"><button onClick={()=>{const title=prompt('Campaign title',c.title);if(title)save('campaigns',{title},cid)}}>Rename</button>
 {admin&&<select aria-label="Assign GM" value={c.gm} onChange={e=>save('campaigns',{gm:e.target.value},cid)}>{people.filter(p=>['admin','gm'].includes(p.roles.role)).map(x=><option key={x.id} value={x.id}>{x.nickname}</option>)}</select>}
 <button onClick={()=>{const player=prompt('Enter a registered player’s account ID to grant access');if(player)run(()=>write(db.from('members').insert({campaign:cid,player:player.trim()})))}}>Add player by ID</button></div>
 {members.filter(x=>x.campaign===cid).map(x=><div key={x.player} className="bar">{x.player}<button onClick={()=>confirm('Revoke membership?')&&run(()=>write(db.from('members').delete().eq('campaign',cid).eq('player',x.player)))}>Revoke</button></div>)}</>}
 <p>Select your campaign above. Manage its files on the Case Files, Evidence Board and My Dossiers pages. Choose GM visibility to keep an entry hidden.</p></div>
 {canManage&&<><h2>Encounter ledger</h2>{record('encounter')}<h2>Campaign rulings</h2>{record('rule')}</>}</>
}
