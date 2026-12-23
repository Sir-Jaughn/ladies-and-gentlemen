import React,{useState,useRef} from 'react'
import {image} from '../services/database.js'
import {byCode} from '../../foundry-system/branches.mjs'
import {catalog} from '../../foundry-system/ledger.mjs'
import {roles,statsFor} from '../../foundry-system/rules.mjs'
import {talentFor} from '../../foundry-system/library.mjs'

const fallback=import.meta.env.BASE_URL+'art/portrait-0.png'
const office=c=>byCode[c.system.bio?.branch]
export const serial=c=>(office(c)?.code||'LG')+' · '+String(c.uid||'').replace(/[^a-z0-9]/ig,'').slice(-8).toUpperCase()

export function Badge({c}){
 return <span className="branch-seal" title={office(c)?.city||'Agency'}>{office(c)?.code||'LG'}</span>
}
export function Preview({c,train,stamp}){
 const s=c.system,t=talentFor(c)
 return <aside className="live-file" aria-label="Dossier preview">
  <div className="file-strip">{stamp||<Badge c={c}/>}<div><small>{roles[c.type]} · {s.calling}</small><strong>{c.name||'New '+roles[c.type]}</strong><span>{office(c)?.city||'No branch'} · {s.bio.department}</span></div></div>
  <img src={image(c.img)||fallback} alt=""/>
  <div className="folio-stats"><span>HP <b>{s.health.value}</b></span><span>Sanity <b>{s.sanity.value}</b></span><span>Focus <b>{s.focus.value}</b></span></div>
  {t&&<><small>Class talent</small><strong>{t.name}</strong></>}
  {c.type==='agent'&&<dl>{train.map((k,i)=>catalog[k]&&<div key={i}><dt>{catalog[k].name}</dt><dd>{s.skills[k]}%</dd></div>)}</dl>}
  <small>Field kit · {c.items.length} items</small>
 </aside>
}
export function IDCard({c,run,close}){
 const ref=useRef(null),s=c.system
 const [portrait,setPortrait]=useState(image(c.img)||fallback)
 const station=[office(c)?.city,s.bio.department].filter(Boolean).join(' · ')
 async function download(){
  const img=ref.current
  await img.decode()
  const canvas=document.createElement('canvas')
  canvas.width=1440;canvas.height=880
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2)
  ctx.fillStyle='#102d26';ctx.fillRect(0,0,720,440)
  ctx.strokeStyle='#ccac6a';ctx.strokeRect(14,14,692,412);ctx.strokeRect(19,19,682,402)
  function line(txt,x,y,font,col='#f9e4b7',width=605){
    ctx.fillStyle=col;ctx.font=font;ctx.fillText(txt,x,y,width)
  }
  line('Ladies & Gentlemen',48,74,'40px Georgia')
  line('SERVICE CARD     /     1932',497,68,'13px Georgia')
  ctx.fillStyle='#f3e6c9';ctx.fillRect(34,99,652,247)
  ctx.strokeRect(49,114,176,217)
  const width=Math.min(img.naturalWidth,img.naturalHeight*166/207),h=width*207/166
  ctx.drawImage(img,(img.naturalWidth-width)/2,(img.naturalHeight-h)/2,width,h,54,119,166,207)
  line(roles[c.type].toUpperCase()+'    /    '+s.calling.toUpperCase(),247,148,'bold 16px Georgia','#843e27',401)
  line(c.name,247,199,'34px Georgia','#13352a',414)
  ctx.fillStyle='#917039';ctx.fillRect(247,220,406,1)
  line(s.group||'No branch',247,259,'23px Georgia','#13352a',408)
  line(station,247,298,'18px Georgia','#654a27',409)
  line('No. '+serial(c),48,393,'19px monospace')
  line('◆     INTERNATIONAL SERVICE',421,393,'16px Georgia')
  const link=document.createElement('a')
  link.download='LG-'+serial(c).replace(/[^A-Z0-9]/g,'')+'.png'
  link.href=canvas.toDataURL('image/png');link.click()
 }
 return <dialog className="card-case" aria-label="Service card" onCancel={close} ref={el=>{if(el&&!el.open)el.showModal()}}>
  <div className="service-card">
   <div className="id-heading"><b>Ladies &amp; Gentlemen</b><span>Service card · 1932</span></div>
   <div className="card-core"><img ref={ref} src={portrait} alt="" onError={()=>setPortrait(fallback)}/>
    <div><small>{roles[c.type]} · {s.calling}</small><h3>{c.name}</h3><strong>{s.group||'No branch'}</strong><div>{station}</div></div>
   </div>
   <div className="card-sign"><span>No. {serial(c)}</span><Badge c={c}/></div>
  </div>
  <div className="bar"><button onClick={()=>run(download)}>Download PNG</button><button onClick={()=>window.print()}>Print card</button><button onClick={close}>Close card</button></div>
 </dialog>
}
export function Membership({user,roster,open,run}){
 const [selected,change]=useState('')
 const owned=roster.filter(r=>r.owner===user.id&&r.sheet.type==='agent')
 const current=owned.find(r=>r.id===selected)||owned[0]
 return <div className="member">
   <div className="file-strip">{current?<img className="avatar" src={image(current.sheet.img)||fallback} alt=""/>:<span className="lg-clock"/>}
    <div><small>Agency member</small><h3>{user.user_metadata?.nickname||'Agent'}</h3><span>{owned.length} assigned {owned.length===1?'Agent':'Agents'}</span></div>
   </div>
   {current&&<div className="bar"><select aria-label="My Agents" value={current.id} onChange={e=>change(e.target.value)}>{owned.map(x=><option key={x.id} value={x.id}>{x.sheet.name}</option>)}</select>
    <button type="button" onClick={()=>run(()=>open(current))}>Open dossier</button></div>}
 </div>
}
export function Review({c,field}){
 const s=c.system,stats=statsFor(c),marked=Object.keys(s.trained).filter(k=>s.trained[k]&&stats[k])
 return <section className="case-review"><h3 className="lg-rule">After the case</h3>
  <p>{marked.length?'Review marked skills with your GM before changing any ratings.':'Mark skills in the Skills tab to review them here.'}</p>
  <div className="marked-list">{marked.map(k=><span key={k}>{stats[k][0]} · {stats[k][1]}%</span>)}</div>
  <div className="fields review-ledger">
   {field(s.bio,'debriefCase','Case reference')}{field(s.bio,'casesClosed','Cases closed')}{field(s.bio,'trainingCredits','Training credits')}
  </div>
  <p className="review-hint">If your table uses marks, roll above each marked skill on a D100 to gain 1d6, up to 99. Clear each mark after the attempt. <a href="#rules/19" target="_blank" rel="noopener">Practice a debrief ↗</a></p>
  <div className="fields">{field(s.bio,'advancement','Experience and skill changes',null)}{field(s.bio,'talentLog','Talents earned',null)}
   {field(s.bio,'studyLog','Mentor, training and credits spent',null)}{field(s.bio,'nextLead','Next lead',null)}
  </div>
 </section>
}
