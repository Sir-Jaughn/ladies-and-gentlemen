import {designs,frameOptions,framePref,frameKey,frameImage} from '../../foundry-system/frames.mjs'
import {talentCue} from '../../foundry-system/animation.mjs'
import {defenses,pools,poolName,gearPool,tierName,loadsFor,loadName} from '../../foundry-system/defense.mjs'
import {IDCard,Preview,Review,serial} from './Service.jsx'
import {Training} from './Training.jsx'
import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import {character,defaults,fmt,catalog,identity,history,groups,traits,start,thresholds,derive,measures,trackNames} from '../../foundry-system/ledger.mjs'
import {ROOT,roles,powers,statsFor,gifted,powerStatus} from '../../foundry-system/rules.mjs'
import {relicMark} from '../../foundry-system/relic-marks.mjs'
import {certified} from '../../foundry-system/armory.mjs'
import {calls,paths,gear,itemFor,keyFor,equipmentShelves,shelfFor,reserveTransfer,professions,trainingPlan,talentFor,recommendations} from '../../foundry-system/library.mjs'
import {byCode,profile} from '../../foundry-system/branches.mjs'
import {id,artwork,image} from '../services/database.js'
import {draftFor,draftKey,steps} from '../services/desk.mjs'
import {Branch} from './Branch.jsx'
import {formOf,loaded,relicOf,relicRule} from '../../foundry-system/relics.mjs'
import {PracticeDialog} from './Practice.jsx'
import {allocation,issuedItem} from '../services/intake.mjs'
import {Characteristics} from './Characteristics.jsx'
import {Quartermaster} from './Quartermaster.jsx'
import {Requests,useRequests} from './Requests.jsx'
import {FiledNotes} from './Notebook.jsx'
import {quiet} from './binder-turn.mjs'
import {FlipPage} from './FlipPage.jsx'
import {Resume,Location,Clip,Seal,Cover,Imprint} from './Papers.jsx'

function InventoryPlate({item,items,editing,changed}){
 const key=keyFor(item),entry=gear[key]
 if(!entry)return null
 const mark=entry.facts.Order||(shelfFor(entry)===certified?'certified':'field')
 const compatible=entry.supply?items.filter(w=>reserveTransfer(item,w)):[]
 function send(w){
  const delta=reserveTransfer(item,w)
  if(!delta||!editing||!confirm('Spend one packet to add '+delta.added+' to the reserve of '+w.name+'?'))return
  item.system.quantity=delta.quantity
  w.system.reserve=delta.reserve
  changed()
 }
 return <div className="inventory-plate">
  {(!item.img||item.img.startsWith('icons/svg/'))&&<span dangerouslySetInnerHTML={{__html:relicMark(key,mark)}}/>}
  <div><small>{shelfFor(entry)}</small>
   <p>{[entry.facts.Type,entry.facts.Family,entry.facts.Load,entry.facts.Recovery,entry.facts.Skill,item.system.protection?poolName(gearPool(item))+' · '+tierName(Math.min(2,item.system.protection)):null].filter(Boolean).join(' · ')}</p>
   <a target="_blank" rel="noopener" href={'#compendium/'+encodeURIComponent(entry.category)+'/'+key}>View entry ↗</a>
  </div>
  {editing&&entry.supply&&<div className="packet-options">
   {!item.system.quantity?'No packets left.':compatible.length?compatible.map(w=><button type="button" key={items.indexOf(w)} onClick={()=>send(w)}>{w.name} · Reserve {w.system.reserve} + {entry.supply.rounds}</button>):'Add a matching weapon to Inventory first. Adjust signature weapon reserves manually.'}
  </div>}
 </div>
}
const portrait=n=>paths[n][5]
const art=(index,k='portrait')=>ROOT+'assets/'+k+'-'+index+'.png'
function TokenArt({actor,small=false}){
 const key=frameKey(actor),plate=frameImage(key)
 return <span className={'square-token '+(small?'mini':'preview')} data-frame={key}>
  <img src={image(actor.token)||image(actor.img)||image(art(0))} alt="Token"/>
  {plate&&<img className="frame-ink" src={plate} alt=""/>}
 </span>
}
const fields={background:'Personal history',motivation:'Motivation',fears:'Fears',people:'Relationships',experience:'Encounter with the Veil'}
function Gifts({s,type}){
 const [ready,filter]=useState(false)
 const actor={type,system:s},talent=talentFor(actor)
 return <>{talent&&<section><h3>{talent.name} · {s.calling}</h3>
  <p><b>{catalog[talent.skill].name} {talent.rating}%</b> · {talent.description}</p>
  <p>{talent.detail} <a target="_blank" href={'#compendium/Abilities/'+s.calling}>Read talent ↗</a> · <a target="_blank" href={'#downloads/effects/'+talentCue(s.calling)}>Preview effect ↗</a></p>
  <p>Passive · {talent.facts.Passive}</p></section>}
 {gifted(actor)&&<><h3>Gifts · {s.focus.value} / {s.focus.max} Focus</h3>
  <p>Roll Channeling to use a gift. Each attempt costs Focus, even on a failure.</p>
  <div className="bar"><button aria-pressed={ready} onClick={()=>filter(!ready)}>{ready?'Show all gifts':'Ready to cast'}</button><a href="#rules/guide/spells" target="_blank">Spell guide ↗</a></div>
  {ready&&!Object.keys(powers).some(k=>powerStatus(actor,k).ready)&&<p>No gift is ready. Show all gifts to check costs and cooldowns.</p>}
  {Object.entries(powers).filter(([k])=>!ready||powerStatus(actor,k).ready).map(([k,p])=>{
   const state=powerStatus(actor,k)
   return <details key={k}><summary>{p.name} · {p.cost} Focus · {state.reason||'Channeling '+state.target+'%'}</summary>
    <p>{p.desc} {p.target} · {p.duration} · {p.distance}</p>
    {state.ready&&<p>Focus after cost · {state.after} / {s.focus.max}</p>}
    <p><b>On failure</b> · {p.failure} {p.backlash}</p><p><b>On a critical success</b> · {p.critical}</p>
    <a target="_blank" href={'#compendium/Abilities/'+k}>Example and rules ↗</a> · <a target="_blank" href={'#downloads/effects/'+k}>Preview effect ↗</a></details>
  })}</>}</>
}
function Summary({c,all=false}){
 const s=c.system
 return <section className={all?'print-only':''}><h2>{c.name}</h2><p>{s.calling} · {s.occupation} · {s.group} · {s.bio.department}</p>
 <p>{Object.entries(s.bio).filter(([k,v])=>v&&k!=='fieldNotes'&&k!=='scoreDice').map(([k,v])=><span key={k}><b>{identity[k]||fields[k]||k}</b> · {v}　</span>)}</p>
 <p>{Object.keys(traits).map(k=>k.toUpperCase()+' '+s[k]).join(' · ')}</p><p>{Object.entries(trackNames).map(([k,n])=>n+' '+s[k].value+'/'+s[k].max).join(' · ')}　{s.condition}</p>
 <p>{Object.entries(s.skills).filter(([k,v])=>all||v!==catalog[k].base).map(([k,v])=>catalog[k].name+' '+v+'%').join(' · ')}</p>
 <p>{s.weapon} · {s.ammo}/{s.capacity}　{c.items.map(i=>i.name+' × '+(i.system.quantity??1)).join(' · ')}</p>
 <p>{talentFor(c)?.name} {gifted(c)&&Object.values(powers).map(p=>p.name).join(' · ')}</p>{all&&<p>{s.notes} {s.pack}</p>}</section>
}
export function Builder({manager,user,run,open}){
 const key=draftKey(user?.id)
 const [,calling,branch,extra]=location.hash.split('/')
 const first=()=>{const job=calls.includes(calling)?calling:calls[0];return {step:0,layout:7,name:'',type:'agent',uid:id(),job,idx:portrait(job),bio:{branch:byCode[branch]?branch:'PH',department:'Investigations'},occupation:'',method:'buy',requests:[],scores:{...start},train:[...paths[job][3]],kit:[...new Set([...paths[job][4],...(itemFor(extra)?[extra]:[])])]}}
 const [d,D]=useState(()=>draftFor(user?.id)||first())
 const [saved,A]=useState(true)
 const [dismissed,dismiss]=useState(false)
 const patch=v=>D(old=>({...old,...v})),bio=(k,v)=>D(old=>({...old,bio:{...old.bio,[k]:v}}))
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(d));A(true)}catch{A(false)}},[d])
 const queue=useRequests(user?.id)
 const {step:i,train,kit,job,scores,requests=[],method='buy'}=d
 const leaf=useRef(null),last=useRef(i)
 const [filing,file]=useState(false)
 useLayoutEffect(()=>{
  if(last.current===i)return
  window.dispatchEvent(new CustomEvent('lng-sound',{detail:i===5?'folder':'turn'}))
  const forward=i>last.current
  last.current=i
  const paper=leaf.current
  paper.scrollTop=0
  if(document.documentElement.dataset.motion==='quiet'||!paper.animate)return
  const curl=paper.parentElement.querySelector('.loose-leaf')
  const frames=[
   {transform:'perspective(2100px) rotateX(0deg)',opacity:1},
   {transform:'perspective(2100px) rotateX(-31deg)',opacity:.9,offset:.47},
   {transform:'perspective(2100px) rotateX(-91deg)',opacity:0}
  ]
  const lift=curl.animate(frames,{duration:520,easing:'cubic-bezier(.28,.53,.23,1)',direction:forward?'normal':'reverse'})
  const place=paper.animate([{transform:'translateY(9px)',opacity:.42},{transform:'none',opacity:1}],{duration:515,easing:'ease-out'})
  return ()=>{lift.cancel();place.cancel()}
 },[i])
 useEffect(()=>{
  if(!filing)return
  const timer=setTimeout(()=>{file(false);run(()=>open({sheet:character(c),draft:key}))},quiet()?360:920)
  return ()=>clearTimeout(timer)
 },[filing])
 const extraItems=requests.map(id=>issuedItem(queue.rows.find(r=>r.id===id)))
 const toggle=id=>patch({requests:requests.includes(id)?requests.filter(key=>key!==id):[...requests,id]})
 const scoresCheck=allocation(d)
 const b=byCode[d.bio.branch],agent=d.type==='agent'
 const s={...defaults(),...scores,bio:{...d.bio,scoreMethod:method,scoreDice:method==='rolled'&&d.dice?JSON.stringify(d.dice):''},calling:agent?job:roles[d.type],occupation:d.occupation,group:b?profile(b).alias:'',feature:agent?professions[job][2]:''}
 if(!agent)Object.assign(s,{attack:'fight',weapon:d.type==='npc'?'Unarmed':'Rending touch',damage:d.type==='npc'?'1d4':'1d6'})
 const plan=trainingPlan(train)
 if(agent){
  Object.assign(s.skills,plan.ratings)
  if(d.pin!==false)s.favorites=Object.fromEntries(Object.keys(plan.ratings).map(k=>[k,true]))
 }
 const c={name:d.name.trim(),uid:d.uid,format:fmt,type:d.type,schema:1,img:d.img||art(d.idx),token:d.token||d.img||art(d.idx,'token'),system:s,items:[...kit.map(itemFor),...extraItems].filter(Boolean)}
 s.tokenPrefs.separate=!!d.token||!d.img

 const derived=derive(s,c.items)
 if(d.apply)for(const [k,v] of Object.entries({health:derived.hp,focus:derived.fp,sanity:Math.min(65,derived.san)}))s[k]={value:v,max:v}
 const valid=[!!c.name&&!!roles[d.type]&&(agent||manager)&&!!b,!!b,!scoresCheck.problem,!agent||plan.complete,extraItems.every(Boolean),true]
 const problem=valid.indexOf(false)
 const change=j=>{if(!filing&&j!==i)patch({step:j})}
 function next(){
 if(i<steps.length-1)return change(i+1)
 if(problem>=0)return change(problem)
 file(true)
 }
 const preview=paths[job],spec=professions[job]
 const nextJob=agent&&calls.includes(calling)&&calling!==job?calling:null
 const nextBranch=byCode[branch]&&branch!==d.bio.branch?byCode[branch]:null
 const addition=itemFor(extra)&&!kit.includes(extra)?extra:null
 function chooseJob(n){
  return {job:n,idx:d.idx===portrait(job)&&!d.img&&!d.portraitChosen?portrait(n):d.idx,
   train:[...paths[n][3]],kit:[...paths[n][4]],bio:{...d.bio,specialty:''}}
 }
 function acceptLink(){
  const changes=nextJob?chooseJob(nextJob):{}
  if(nextBranch)changes.bio={...(changes.bio||d.bio),branch:nextBranch.code}
  if(addition)changes.kit=[...new Set([...(changes.kit||kit),addition])]
  patch(changes)
  dismiss(true)
 }
 return <div className={'panel wizard stationery intake-desk'+(i===5?' reviewing':'')+(filing?' filing':'')} aria-busy={filing}><div className="bar intake"><small>{saved?'Draft saved on this device':'Draft cannot be saved · storage full'}</small><button onClick={()=>{if(confirm('Discard this draft and start again?'))D(first())}}>Start over</button></div>
 {!dismissed&&(nextJob||nextBranch||addition)&&<section className="draft-choice" aria-label="Saved draft">
  <strong>Continue your {agent?job:roles[d.type]} draft</strong>
  <p>{nextJob&&<>Switching to {nextJob} replaces your specialty, skill training and equipment. </>}
   {nextBranch&&<>Change your branch to {nextBranch.country}. </>}
   {addition&&<>Add {gear[addition].name} to your equipment. </>}
   Your name and any custom artwork will stay the same.</p>
  <div className="bar"><button className="gold" onClick={acceptLink}>{nextJob?'Switch to '+nextJob:'Apply selection'}</button>
   <button onClick={()=>dismiss(true)}>Keep current draft</button></div>
 </section>}
 <div className="steps">{steps.map((v,j)=><button key={v} aria-label={(j+1)+' '+v} aria-current={i===j?'step':undefined} disabled={j>i} className={i===j?'active':''} onClick={()=>change(j)}><b>{j+1}</b> <span>{v}</span></button>)}</div>
 <div className="intake-board">
 {i===5?<div className="file-index">Personnel · {serial(c)}</div>:<Clip/>}
 <div className="intake-viewport">
 <div className={'intake-body'+(i===5?' review-body':'')} key={i} ref={leaf} role="region" aria-label={steps[i]} tabIndex={0}>
 <div className="chapter"><h2 className="lg-rule">{['Identity','Calling & branch','Characteristics','Skills & talents','Equipment & history','Review dossier'][i]}</h2>
 {i===0&&<><div className="fields"><label>Name<input value={d.name} maxLength="100" onChange={e=>patch({name:e.target.value})}/></label>
 {manager&&<label>Dossier type<select value={d.type} onChange={e=>patch({type:e.target.value,kit:e.target.value==='agent'?preview[4]:[]})}>{Object.entries(roles).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>}
 {['age','nationality'].map(k=><label key={k}>{identity[k]}<input value={d.bio[k]||''} onChange={e=>bio(k,e.target.value)}/></label>)}
 <label>Occupation<input value={d.occupation} onChange={e=>patch({occupation:e.target.value})}/></label><Location value={d.bio.location} change={v=>bio('location',v)}/>
   <Branch value={d.bio.branch} change={v=>bio('branch',v)}/></div>
 <h3>Choose a portrait</h3><div className="portraits">{Array.from({length:9},(_,j)=><button key={j} aria-label={'Portrait '+(j+1)} className={d.idx===j&&!d.img?'chosen':''} onClick={()=>patch({idx:j,portraitChosen:true,img:'',token:''})}><img src={image(art(j))} alt=""/></button>)}</div>
 <details><summary>Custom portrait and token</summary><div className="fields">{['img','token'].map(k=><label key={k}>{k==='img'?'Portrait':'Token'}{k==='token'?<TokenArt actor={c} small/>:<img className="avatar" src={image(c[k])} alt=""/>}<input type="file" accept=".png,.jpg,.jpeg,.webp,.gif" onChange={e=>{const f=e.target.files[0];if(f)run(async()=>patch({[k]:await artwork(f,null)}))}}/></label>)}</div></details></>}
 {i===1&&(agent?<><p>Choose your approach. Changing calling replaces suggested training and kit.</p><div className="cards">{calls.map(n=><button className={'call-card '+(job===n?'active':'')} aria-pressed={job===n} key={n} onClick={()=>{if(job!==n){patch(chooseJob(n));dismiss(true)}}}><span className="call-name"><img className="avatar" src={image(art(portrait(n)))} alt=""/><span><small>{professions[n][6]}</small><strong>{n}</strong></span>{job===n&&<span className="selected-mark" aria-hidden="true">✓</span>}</span><span>{paths[n][1]}</span><span className="call-talent"><b>Talent</b> · {professions[n][2]}<br/><b>Challenge</b> · {professions[n][5]}</span></button>)}</div><label>Specialization · {spec[1]}<input key={job} value={d.bio.specialty||''} onChange={e=>bio('specialty',e.target.value)}/></label></>:<p>{roles[d.type]} · Customize this supporting character after review.</p>)}
 {i===1&&<><h3 className="lg-rule">Assignment</h3><Branch value={d.bio.branch} change={v=>bio('branch',v)}/>{b&&<p>{b.city} · {b.desk}. {b.lead} <a target="_blank" href={'#map/'+b.code}>View office ↗</a></p>}<label>Department<select value={d.bio.department} onChange={e=>bio('department',e.target.value)}>{['Investigations','Containment','Research','Field medicine','Spirit liaison','Operations'].map(v=><option key={v}>{v}</option>)}</select></label><label>How did you join?<textarea value={d.bio.assignment||''} onChange={e=>bio('assignment',e.target.value)}/></label></>}
 {i===2&&<><Characteristics d={d} patch={patch}/><h3 className="lg-rule">Calculated values</h3>
  <div className="projection">{Object.entries(measures).map(([k,v])=><span key={k}>{v} <strong>{derived[k]}</strong></span>)}</div>
  <label><input type="checkbox" checked={!!d.apply} onChange={e=>patch({apply:e.target.checked})}/> Use projected HP and Focus with GM approval</label></>}
 {i===3&&(agent?<Training {...{plan,train,job,patch}} pin={d.pin!==false}/>:<p>Use the Skills tab to edit this subject’s ratings.</p>)}
 {i===3&&<details className="intake-fold"><summary>Class talent and abilities</summary><Gifts s={s} type={d.type}/>{!agent&&!gifted(c)&&<p>Assign custom talents in the completed dossier.</p>}</details>}
 {i===4&&<><p>Signature weapon · {s.weapon}</p>
  <Requests queue={queue} selected={requests} toggle={toggle}/>
  {extraItems.filter(Boolean).map(it=><p key={it.system.approvalId}>Approved · <strong>{it.name}</strong>　{it.system.desc} <button onClick={()=>toggle(it.system.approvalId)}>Remove from kit</button></p>)}
  <Quartermaster kit={kit} add={id=>patch({kit:[...kit,id]})} remove={id=>patch({kit:kit.filter(k=>k!==id)})}/></>}
 {i===4&&<details className="intake-fold"><summary>Personal history &amp; relationships</summary><div className="fields">{Object.entries(fields).map(([k,n])=><label key={k}>{n}<textarea rows="3" value={d.bio[k]||''} onChange={e=>bio(k,e.target.value)}/></label>)}</div></details>}
 {i===5&&<><Resume c={c} derived={derived}/><p>Check the information above. Open this dossier to save, print or export it.</p></>}
 </div>{i!==5&&<Preview c={c} train={train} stamp={<Seal c={c}/>}/>}</div>
 <div className="loose-leaf" aria-hidden="true"/>
 {filing&&<Imprint c={c} label="Checked"/>}
 </div></div>
 <div className="chapter-advance">
 {i>0&&<button onClick={()=>change(i-1)}>← Previous</button>}
 <small>Chapter {i+1} of 6</small>
 {valid[i]===false&&<span role="status">{['Enter a name and select a branch.','Select a branch.',scoresCheck.problem,'Choose five different skills.','Wait for admin approval or remove the pending or declined item from this kit.'][i]}</span>}
 <button className="gold" disabled={filing||valid[i]===false} onClick={next}>{i===5?(problem>=0?'Fix '+steps[problem]:'Confirm & open dossier'):'Next →'}</button>
 </div></div>
}
function RelicNotes({c,d,train}){
 const record=relicOf(d),form=formOf(d)
 const stats=statsFor(c),paired=d.relic==='regulators'
 const rules=[relicRule(c,d)]
 if(record.reload)rules.push(relicRule(c,d,'reload'))
 if(paired&&d.relicMode!=='son')rules.push(relicRule(c,d,'switch','son'))
 const checks=rules.flatMap(r=>[...r.checks.map(check=>check.key),...(r.optional?[r.optional]:[])])
 const block=rules.find(r=>r.blocked)?.blocked
 return <div className="relic-notes">
  <div className="relic-caption"><b>{record.order} · {form?.label||record.kind}{d.relicLoad?' · '+d.relicLoad:''}</b>
   <a target="_blank" rel="noopener" href={'#compendium/Weapons/'+d.relic}>Full entry ↗</a>
  </div>
  <p>{record.rule}</p>
  {paired&&<p>Mother {d.ammo}/7 · Father {d.partnerAmmo}/7</p>}
  {block&&<p className="relic-warning">{block}</p>}
  {record.rites&&<p>{record.rites.join(' · ')}</p>}
  <div className="relic-practice">
   {Array.from(new Set([...(record.rites?[]:[d.skill]),...checks])).filter(k=>stats[k]).map(k=>
    <button type="button" key={k} onClick={()=>train(k)}>Practice {stats[k][0]} · {stats[k][1]}%</button>)}
   {!checks.length&&!block&&<span>No extra save for this Agent in this form.</span>}
  </div>
  <small>{form?'Change forms in Foundry Inventory. ':''}Practice leaves your sheet unchanged.</small>
 </div>
}
const equipment={weapon:{skill:'firearms',damage:'1d8',capacity:6,reserve:18,ammo:6,range:30,reach:5,attacks:2,maxRange:0,malfunction:100,reloadCost:1,equipped:true},gear:{quantity:1,protection:0,equipped:true},power:{cost:2,skill:'channel',damage:'',healing:'',difficulty:1,sanityCost:0,cooldown:0,rounds:0}}
export function Sheet({row,dirty,closeFile,update,save,backup,restore,user,run,campaigns,campaignPicker,duplicate,manager}){
 const queue=useRequests(user?.id)
 const [editing,setEdit]=useState(false),[card,showCard]=useState(false)
 // A saved file stays shut on the desk. Arriving with an unsaved creation,
 // import or equipment change goes straight to the record for review.
 const [phase,setPhase]=useState(dirty?'opening':'closed')
 const revision=useRef(row.version||0)
 const [receipt,showReceipt]=useState(null)
 useEffect(()=>{
  const next=row.version||0
  if(next>revision.current&&phase==='open')showReceipt(next)
  revision.current=next
 },[row.version,phase])
 useEffect(()=>{
  if(!receipt)return
  const timer=setTimeout(()=>showReceipt(null),1080)
  return ()=>clearTimeout(timer)
 },[receipt])
 const upload=useRef(null)
 useEffect(()=>{
  if(phase==='gathering'){
   const id=setTimeout(()=>setPhase('closing'),quiet()?0:325)
   return ()=>clearTimeout(id)
  }
  if(phase==='opening'||phase==='closing')window.dispatchEvent(new CustomEvent('lng-sound',{detail:'folder'}))
 },[phase])
 function close(){
  if(document.querySelector('dialog[open]'))return
  if(phase==='closed'){closeFile();return}
  if(phase!=='open')return
  if((dirty||noteDraft)&&!confirm('Close this folder and discard unsaved changes, including unfinished notes?'))return
  document.activeElement?.blur()
  document.querySelectorAll('.file-desk details[open]').forEach(d=>{d.open=false})
  setEdit(false)
  writeNote(null)
  setPhase(book.current.gather()?'gathering':'closing')
 }
 useEffect(()=>{
  const escape=e=>{
   if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open],.office-search'))return
   const menu=document.querySelector('.file-more[open]')
   if(menu)menu.open=false
   else if(!e.repeat&&!e.target.closest('fieldset:disabled'))close()
  }
  document.addEventListener('keydown',escape)
  return ()=>document.removeEventListener('keydown',escape)
 })
 const [noteDraft,writeNote]=useState(null)
 const [practice,train]=useState(null)
 const [pack,find]=useState(''),[kind,setKind]=useState('')
 const matchItem=i=>{
  const entry=gear[keyFor(i)],shelf=entry?shelfFor(entry):''
  return (!kind||kind===i.type||kind===shelf||kind==='weapon'&&entry?.category==='Weapons'||kind==='favorite'&&i.system.favorite)
   &&[i.name,i.system.skill,i.system.desc,shelf,entry?.facts.Family].join(' ').toLowerCase().includes(pack.trim().toLowerCase())
 }
 const book=useRef(null),T=target=>book.current.go(target)
 const [tab,turn]=useState(row.initialTab||(row.addedIndex==null?'Overview':'Inventory')),[search,Q]=useState(''),[cat,C]=useState('All')
 const c=row.sheet,s=c.system
 const changed=()=>update({...row,sheet:{...c}})
 function edit(o,k,v){o[k]=v;if(['attack','skill'].includes(k)&&o.ammoType&&!loadsFor(v).includes(o.ammoType))o.ammoType='Standard';changed()}
 function field(o,k,label,model='',max=999,min=0,aria){
 const val=o[k]??model
 if(!editing){
  const value=Array.isArray(model)?(o[k]??model[0]):typeof model==='boolean'?(val?'Yes':'No'):val
  // Browsers keep <output> together even when it exceeds a whole column.
  if(typeof value==='string'&&(value.length>180||value.includes('\n')))
   return <div className="view-value long-copy" key={k}><span>{label}</span><p>{value}</p></div>
  return <div className="view-value" key={k}><span>{label}</span><output>{value==null||value===''?'—':String(value)}</output></div>
 }
 return <label key={k}>{label}{Array.isArray(model)?<select value={o[k]??model[0]} onChange={e=>edit(o,k,typeof model[0]==='number'?+e.target.value:e.target.value)}>{model.map(n=><option key={n} value={n}>{k==='ammoType'?loadName(n):n}</option>)}</select>:typeof model==='boolean'?<input aria-label={aria} type="checkbox" checked={!!val} onChange={e=>edit(o,k,e.target.checked)}/>:typeof model==='number'?<input aria-label={aria} type="number" step={k==='weight'?0.01:1} min={min} max={max} value={val} onChange={e=>edit(o,k,+e.target.value)}/>:model===null?<textarea rows="4" value={val||''} onChange={e=>edit(o,k,e.target.value)}/>:<input value={val} onChange={e=>edit(o,k,e.target.value)}/>}</label>
 }
 const check=(k,label,v)=>catalog[k]?<details><summary>{label}</summary><p>{catalog[k].description} <a href={'#compendium/Skills/'+k} target="_blank">Skill notes ↗</a></p><button type="button" onClick={()=>train(k)}>Practice {label}</button></details>:<span>{label}</span>
 const stats=statsFor(c),suggested=recommendations(c)
 const visible=Object.entries(stats).filter(([k,[n]])=>{
  const def=catalog[k]
  if(!def&&!s.extra[k])return false
  return [n,def?.description,def?.category].join(' ').toLowerCase().includes(search.trim().toLowerCase())&&
   (cat==='All'||(def?.category||'Custom')===cat||cat==='Favorites'&&s.favorites[k]||cat==='Marked'&&s.trained[k]||cat==='Calling'&&suggested.includes(k))
 })
 const derived=derive(s,c.items)
 const tabs=['Overview','Skills','Inventory','Abilities','Notes','Token']
 const setImage=(k,f)=>run(async()=>{const v=await artwork(f,user);if(k==='token')s.tokenPrefs.separate=true;if(k==='img'&&!s.tokenPrefs.separate&&s.tokenPrefs.auto)c.token=v;edit(c,k,v)})
 function action(fn){return e=>{e.currentTarget.closest('details').open=false;fn()}}
 return <div data-phase={phase} className={'panel dossier stationery file-desk '+(editing?'edit-mode':'view-mode')}>
 {receipt&&phase==='open'&&<Imprint key={receipt} c={c} label={'Saved · Rev '+receipt}/>}
 <Summary c={c} all/>
  {practice!==null&&<PracticeDialog c={c} start={practice} close={()=>train(null)}/>}
 {card&&<IDCard c={c} close={()=>showCard(false)} run={run}/>}
 {phase==='closed'&&<button type="button" className="closed-return" onClick={close}>‹ My Dossiers</button>}
 <div className="inside-file" inert={phase==='open'||phase==='closed'?undefined:''}>
 <div className="bar identity-band lg-frame" aria-label="Character information"><img className="avatar" src={image(c.img)||image(art(0))} alt="Portrait"/>
 <div className="file-name"><small>{[roles[c.type],s.calling,s.bio.specialty].filter(Boolean).join(' · ')}</small><h2 title={c.name}>{c.name}</h2><small>{serial(c)} · {s.group||'Unassigned'}</small></div><Seal c={c}/>
 <div className="bar file-actions">
 {dirty?<button className="gold" aria-label="Save sheet" onClick={save}>Save<span> sheet</span></button>:<span className="file-saved" role="status">Saved</span>}
 <button aria-pressed={editing} aria-label={editing?'View sheet':'Edit sheet'} onClick={()=>setEdit(!editing)}>{editing?'View':'Edit'}<span> sheet</span></button>
 <input hidden ref={upload} aria-label="Upload portrait" type="file" accept=".png,.jpg,.jpeg,.webp,.gif" onChange={e=>{const f=e.target.files[0];e.target.value='';if(f)setImage('img',f)}}/>
 <button type="button" aria-label="Change image" onClick={()=>upload.current.click()}><span>Change </span>image</button>
 <button className={dirty?'':'gold'} aria-label="Export JSON" onClick={backup}>Export<span> JSON</span></button>
 <button type="button" onClick={close} aria-label="Close folder" className="close-folder">Close<span> folder</span></button>
 <details className="file-more"><summary>More</summary><div>
 <button onClick={action(()=>showCard(true))}>Service card</button>
 <button onClick={action(duplicate)}>Duplicate</button><button onClick={action(()=>window.print())}>Print</button>
 {restore&&<button onClick={action(restore)}>Revisions</button>}
 {campaignPicker&&<label>Active campaign{campaignPicker}</label>}
 </div></details></div></div>
 <FlipPage ref={book} serial={serial(c)} phase={phase} close={close}
  cover={phase!=='open'&&phase!=='gathering'&&<Cover c={c} version={row.version} phase={phase} open={()=>setPhase('opening')} finish={()=>phase==='opening'?setPhase('open'):closeFile()}/>}
  tab={tab} tabs={tabs} turn={turn} filters={{Skills:JSON.stringify([search,cat]),Inventory:JSON.stringify([pack,kind]),Notes:noteDraft?.id??''}}
  head={<>
   <div className="file-vitals">
    <div className="tracks">{Object.entries(trackNames).map(([k,n])=><div key={k} className={k}>
     <span className="lg-stat-title"><i className="lg-mark" aria-hidden="true"/>{n}</span>
     {editing?<>{field(s[k],'value','',0,s[k].max,0,n)}<span>/</span>{field(s[k],'max','',1,999,1,n+' maximum')}</>:
      <output>{s[k].value} <span>/ {s[k].max}</span></output>}
     <meter aria-label={n} value={s[k].value} max={s[k].max}/>
    </div>)}</div>
    <div className="defense-values">
     <span>Armor rating <b>{derived.armorRating}</b></span>
     <span>Armor charges <b>{derived.armor}</b></span>
     <span>Shield charges <b>{derived.shield}</b></span>
    </div>
   </div>
   <nav className="tabs" aria-label="Dossier sections">{tabs.map(t=><button aria-pressed={tab===t} className={tab===t?'active':''} key={t} onClick={()=>T(t)}>{t}</button>)}</nav>
  </>}
  shortcuts={<div className="file-shortcuts">
   <button onClick={()=>{T('Skills');Q('');C('Marked')}}>{Object.values(s.trained||{}).filter(Boolean).length} marked</button>
   <button onClick={()=>{T('Inventory');find('');setKind('')}}>{c.items.length} items</button>
  </div>}
  reference={<div className="file-guide">
   <span>{editing?'Editing':dirty?'Unsaved':'Play view'}</span>
   <a href={'#rules/guide/'+({Overview:'roleplay',Skills:'checks',Inventory:'combat',Abilities:'spells',Notes:'leveling',Token:'salon'})[tab]} target="_blank"><span>{({Overview:'Roleplay',Skills:'Checks',Inventory:'Combat',Abilities:'Spells',Notes:'Advancement',Token:'Token effects'})[tab]}</span><span>Guide</span> ↗</a>
  </div>}
  tools={<>
 <div className="bar skill-tools"><input aria-label="Search skills" placeholder="Search skills" value={search} onChange={e=>Q(e.target.value)}/><select aria-label="Skill filter" value={cat} onChange={e=>C(e.target.value)}>{['All',...(suggested.length?['Calling']:[]),'Favorites','Marked',...Object.keys(groups),'Custom'].map(k=><option key={k}>{k}</option>)}</select><button className="gold" onClick={()=>train(visible.length===1?visible[0][0]:'')}>Practice D100</button>{editing&&<button onClick={()=>{const n=prompt('Custom skill name');if(n?.trim()){edit(s.extra,'custom'+id().replaceAll('-',''),{name:n.trim(),value:40});Q('');C('Custom')}}}>Add skill</button>}</div>
 <div className="skill-key" aria-hidden="true"><span>Skill</span><span>Regular</span><span>Hard</span><span>Extreme</span><span>Pin</span><span>Mark</span></div>
  </>}>
 {tab=><>
 {noteDraft&&tab!=='Notes'&&<p role="status">A note is still in progress. <button onClick={()=>T('Notes')}>Return to the note</button></p>}
 {tab==='Overview'&&<>
  <div className="personnel-title">
   <div className="record-photo"><img src={image(c.img)||image(art(0))} alt="Identification photograph"/></div>
   <div className="record-title">
    <span>Confidential　/　Personnel record</span>
    {editing?field(c,'name','Full name'):<h3>{c.name}</h3>}
    <b>{serial(c)}</b>
    <p>{[s.calling,s.bio.specialty,byCode[s.bio.branch]?.city||s.group].filter(Boolean).join('  ·  ')}</p>
   </div>
   <Seal c={c}/>
  </div>
  <h3 className="entry-heading">Personal details</h3>
  <div className="fields personal">
   {field(s.bio,'birthDate','Date of birth')}
   {['age','nationality','gender'].map(k=>field(s.bio,k,identity[k]))}
   {field(s,'occupation','Occupation')}
   {field(s.bio,'alias',identity.alias)}
   {editing?<Location value={s.bio.location} change={v=>edit(s.bio,'location',v)}/>:field(s.bio,'location','Location')}
   {field(s.bio,'player',identity.player)}
  </div>
  <h3 className="entry-heading">Service assignment</h3>
  <div className="fields personal">
   {c.type==='agent'&&field(s,'calling','Calling',calls)}
   {field(s.bio,'specialty','Specialization')}
   {editing?<Branch value={s.bio.branch} change={v=>{s.group=byCode[v]?profile(byCode[v]).alias:'';edit(s.bio,'branch',v)}}/>:<div className="view-value"><span>Branch</span><output>{byCode[s.bio.branch]?.city||s.group||'Unassigned'}</output></div>}
   {field(s.bio,'department','Department')}
   {field(s.bio,'clearance','Security clearance')}
   {field(s.bio,'operationalStatus','Operational status')}
   {field(s,'group','Affiliation')}
   {field(s,'feature','Badge or weakness')}
  </div>
  <div className="fields description">
   {field(s.bio,'appearance','Physical description')}
   {field(s.bio,'distinguishing','Distinguishing features')}
   {field(s,'condition','Conditions')}
  </div>
  <div className="fields narrative">{field(s.bio,'background','Personal background',null)}</div>
  <div className="agent-signature">
   <span>Filed with {byCode[s.bio.branch]?.city||'the Agency'}　·　Rev. {row.version||1}</span>
   {field(s.bio,'signature','Agent signature')}
  </div>
 {editing&&user&&(!row.owner||user.id===row.owner)&&<label>Share this entire dossier with the campaign GM<select value={row.campaign||''} onChange={e=>update({...row,campaign:e.target.value||null})}><option value="">Personal only</option>{campaigns.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
 <section className="stat-block"><h3 className="entry-heading">Characteristics</h3><div className="fields trait-ledger">{Object.entries(traits).map(([k,n])=><div className="pair" key={k}>{check(k,n,s[k])}{field(s,k,k.toUpperCase(),1,99,1)}</div>)}</div>
 </section>
 <section className="stat-block"><h3 className="entry-heading">Calculated values</h3><div className="fields calculated">{Object.entries(measures).map(([k,n])=><div key={k}><span>{n}</span> <strong>{derived[k]}</strong>{manager&&k!=='armorRating'&&!pools.includes(k)&&field(s.overrides,k,'Override')}</div>)}</div>
 </section>
 {editing&&<p>Changing a limit leaves current points intact.</p>}</>}
 {tab==='Skills'&&<>
 {!visible.length&&<p>No skills match. <button onClick={()=>{Q('');C('All')}}>Show all skills</button></p>}
 {visible.map(([k,[n,v]])=><div className="skill" key={k} title={catalog[k]?.description}>{check(k,n,v)}
 {editing?field(catalog[k]?s.skills:s.extra[k],catalog[k]?k:'value','',0,99,1,n+' rating'):<strong>{v}%</strong>}
 {thresholds(v).slice(1).map((t,j)=><span key={j}>{t}%</span>)}
 {['favorites','trained'].map((g,j)=><button key={g} className="skill-toggle" aria-label={(j?'Mark ':'Favorite ')+n} title={j?'Mark for advancement':'Pin to favorites'} aria-pressed={!!s[g][k]} onClick={()=>edit(s[g],k,!s[g][k])}>{j?'✓':'★'}</button>)}</div>)}
 <p>Pin a skill for quick access. Mark it for review after a case.</p></>}
  {tab==='Inventory'&&<>
  <div className="fields lg-tracks">{Object.entries(defenses(s,c.items)).map(([k,g])=><div key={k}>
   <strong>{poolName(k)} · {tierName(g.tier)}</strong> · {k==='shield'?'Energy':'Physical'}
   {g.max?<><meter min={0} max={g.max} value={g.left} aria-label={poolName(k)+' charges'}/>{g.left} / {g.max} charges</>:<p>Equip a matching item.</p>}
   {editing&&field(s,k+'Spent',poolName(k)+' spent',0,10)}
  </div>)}</div>
  <p>{editing&&'Set spent to 0 to restore with GM approval. '}<a href="#rules/12">How charges work →</a></p>
  <details><summary>Signature weapon</summary><div className="fields">{field(s,'weapon','Name')}{field(s,'damageType','Damage type (Energy tests shields)','Physical')}{field(s,'ammoType','Ammunition',loadsFor(s.attack))}{field(s,'attack','Skill',Object.keys(catalog))}{Object.entries(equipment.weapon).filter(([k])=>!['equipped','skill'].includes(k)).map(([k,v])=>field(s,k,k,v))}</div></details>{editing&&<>
   <Requests queue={queue} onIssue={r=>{find('');setKind('');c.items.push(issuedItem(r));changed()}}/>
   <details className="more-gear"><summary>Add from the compendium</summary>
    <Quartermaster add={key=>{find('');setKind('');c.items.push(itemFor(key));changed()}}/></details>
  </>}{!c.items.length&&<p>Your pack is empty. Choose Edit sheet to add equipment.</p>}{c.items.length>0&&<div className="lng-pack-filter"><input type="search" value={pack} aria-label="Search inventory" placeholder="Search your inventory" onChange={e=>find(e.target.value)}/><select aria-label="Filter inventory" value={kind} onChange={e=>setKind(e.target.value)}><option value="">All items</option><option value="weapon">Weapons</option><option value="gear">Gear</option><option value="power">Powers</option><option value="favorite">Favorites</option>{Object.keys(equipmentShelves).filter(g=>g!=='Weapons').map(g=><option key={g} value={g}>{g}</option>)}</select><button type="button" onClick={()=>{find('');setKind('')}}>Clear</button></div>}
 {c.items.length>0&&!c.items.some(matchItem)&&<p role="status">No matching items. Clear the filter to see your full pack.</p>}
 {c.items.map(({type,system:d},i)=>matchItem(c.items[i])&&<details key={i} data-added={row.addedIndex===i||undefined} open={row.addedIndex===i||undefined}><summary title={d.desc}>{c.items[i].name} · {gear[keyFor(c.items[i])]?shelfFor(gear[keyFor(c.items[i])]):type}</summary>
 <InventoryPlate item={c.items[i]} items={c.items} editing={editing} changed={changed}/>
 {relicOf(d)&&<RelicNotes {...{c,d,train}}/>}
 {editing?<><div className="fields"><strong>{c.items[i].name}{d.approvalId?' · Approved custom item':''}</strong>{field(c.items[i],'img','Item image path')}{Object.entries(equipment[type]).filter(([k])=>!['protection','damage','skill','healing'].includes(k)&&!(d.relic==='regulators'&&k==='capacity')).map(([k,v])=>field(d,k,d.relic==='regulators'&&k==='ammo'?'Mother · loaded':k,k==='skill'?Object.keys(catalog):k==='difficulty'?[1,2,5]:v,d.relic==='regulators'&&k==='ammo'?7:k==='reserve'?9999:999))}
 {d.relic==='regulators'&&field(d,'partnerAmmo','Father · loaded',7,7)}
 {type==='gear'&&!d.approvalId&&<>
  <label>Defense<select value={d.defenseType||poolName(gearPool(c.items[i]))} onChange={e=>edit(d,'defenseType',e.target.value)}><option>Armor</option><option>Shield</option></select></label>
  <label>Tier<select value={Math.min(2,d.protection||0)} onChange={e=>edit(d,'protection',+e.target.value)}><option value="0">None</option><option value="1">I · 5 charges</option><option value="2">II · 10 charges</option></select></label></>}
 {type==='weapon'&&!d.relicLoad&&field(d,'ammoType','Ammunition',loadsFor(d.skill))}
 {type==='weapon'&&field(d,'damageType','Damage type (Energy tests shields)','Physical')}
 {(type==='weapon'?['special','category']:type==='power'?['distance','duration','target','failure','critical','backlash']:[]).map(k=>field(d,k,k))}{field(d,'weight','Weight (lb)',0,9999)}{field(d,'favorite','Favorite',false)}<p>{d.desc}</p></div><div className="bar"><button onClick={()=>{if(confirm('Remove item?')){c.items.splice(i,1);changed()}}}>Remove</button></div></>:<div className="inventory-copy"><p>{relicOf(d)&&d.desc===gear[d.relic].system.desc?relicOf(d).lore:d.desc||'No description recorded.'}</p><p>{[d.healing&&d.healing+' healing',d.approvalId&&catalog[d.skill]?.name,d.quantity!=null?'Quantity '+d.quantity:null,d.damage,type==='weapon'&&catalog[d.skill]?.category==='Melee'?d.reach+' ft reach':d.range?d.range+' ft':null,d.capacity&&catalog[d.skill]?.category==='Ranged'?loaded(d)+'/'+d.capacity+' loaded':null,type==='power'&&d.cost?d.cost+' Focus':null,d.equipped?'Equipped':null,d.weight?d.weight+' lb':null].filter(Boolean).join(' · ')}</p></div>}</details>)}{field(s,'pack','Inventory notes',null)}</>}
 {tab==='Abilities'&&<><Gifts s={s} type={c.type}/>{c.items.filter(i=>i.type==='power').map((v,j)=><p key={j}>{v.name} · {v.system.desc}</p>)}<p>Use Foundry to activate abilities at the table.</p></>}
 {tab==='Notes'&&!noteDraft&&row.id&&(!user||row.owner===user.id)&&<div className="j-link">
  <a href={'#journal/'+row.id}>Linked journals ›</a><span>Private · {c.name}</span>
 </div>}
 {tab==='Notes'&&<FiledNotes s={s} changed={changed} current={noteDraft} edit={writeNote}/>}
 {tab==='Notes'&&!noteDraft&&<><Review c={c} field={field}/><h3 className="entry-heading">Case notes & contacts</h3><div className="fields case-fields">{field(s,'notes','Notes',null)}{Object.entries({...history,...fields,clues:'Evidence',links:'Contacts',allies:'Allies',rivals:'Rivals',affiliations:'Affiliations',psyche:'Condition history',assignment:'Assignment'}).map(([k,n])=>field(s.bio,k,n,null))}</div></>}
 {tab==='Token'&&<>
  <h3 className="entry-heading">Portrait &amp; token</h3>
  <div className="fields token-pair">{['img','token'].map(k=><label key={k}>{k==='img'?'Portrait':'Token'}
   {k==='token'?<TokenArt actor={c}/>:<img className="preview" src={image(c.img)||image(art(0))} alt="Portrait"/>}
   {editing&&<input type="file" accept=".png,.jpg,.jpeg,.webp,.gif" onChange={e=>setImage(k,e.target.files[0])}/>}
  </label>)}</div>
  {editing?<label>Square border<select value={framePref(s.tokenPrefs.frame)} onChange={e=>edit(s.tokenPrefs,'frame',e.target.value)}>
   {frameOptions.map(([id,name])=><option key={id} value={id}>{name}</option>)}
  </select></label>:<p>Square border · {designs[frameKey(c)]?.[0]||'Off'}</p>}
  <div className="fields token-pref">{field(s.tokenPrefs,'separate','Separate token art',false)}{field(s.tokenPrefs,'auto','Automatic sync in Foundry',true)}</div>
  {editing&&<button onClick={()=>edit(c,'token',c.img)}>Use portrait as token</button>}
 </>}
 </>}
 </FlipPage>
 <details className="lng-transfer"><summary>Transfer between the website and Foundry VTT</summary>
 <p>From Foundry, use Export JSON on the world Actor. On the website choose My Dossiers → Import JSON. Compare the saved and incoming versions, then open a copy or review the changes.</p>
 <p>Save the sheet, then choose Export JSON. In Foundry, open an owned {roles[c.type]} Actor in the world directory. Under Dossier, choose Import JSON and review the changes before replacing the sheet. The file includes your notes. Keep it private.</p>
 <a target="_blank" href="#rules/guide/transfer">Foundry transfer guide ↗</a></details>
 </div>
 </div>
}
