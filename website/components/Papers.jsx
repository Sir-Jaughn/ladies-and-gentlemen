import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {byCode,branches,fold} from '../../foundry-system/branches.mjs'
import {catalog,traits,trackNames,measures,history} from '../../foundry-system/ledger.mjs'
import {talentFor} from '../../foundry-system/library.mjs'
import {image} from '../services/database.js'
import {methods} from '../services/intake.mjs'
import {serial} from './Service.jsx'

export function Location({value='',change}){
 const [cities,arrive]=useState([]),list=useId()
 useEffect(()=>{
  let active=true
  import('../../foundry-system/maps/towns.mjs').then(m=>{if(active)arrive(m.towns)}).catch(()=>{})
  return ()=>{active=false}
 },[])
 const term=fold(value)
 const choices=branches.map(b=>b.city+', '+b.country)
 if(term.length>=2)for(const [city,code] of cities)if(fold(city).startsWith(term))choices.push(city+', '+(byCode[code]?.country||code))
 const matches=[...new Set(choices.filter(n=>fold(n).includes(term)))].slice(0,60)
 return <label>Location<input list={list} placeholder="Select a city or type a location" maxLength="140" value={value} onChange={e=>change(e.target.value)}/>
  <datalist id={list}>{matches.map(n=><option key={n} value={n}/>)}</datalist></label>
}

export function Seal({c}){
 const branch=byCode[c.system.bio?.branch]
 const id=useId().replace(/[^a-zA-Z0-9]/g,'')
 return <svg className="office-seal" viewBox="0 0 120 120" role="img" aria-label={(branch?.country||'Agency')+' branch stamp'}>
  <defs><path id={'top'+id} d="M17 60a43 43 0 0 1 86 0"/><path id={'lower'+id} d="M10 60a50 50 0 0 0 100 0"/></defs>
  <g stroke="currentColor" fill="none"><circle cx="60" cy="60" r="57" strokeWidth="2.5"/><circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="39"/><path d="M33 43Q60 37 87 43 M33 77Q60 83 87 77"/></g>
  <g fill="currentColor" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" fontSize="10" letterSpacing="1">
    <text><textPath startOffset="50%" href={'#top'+id}>LADIES &amp; GENTLEMEN</textPath></text>
    <text><textPath startOffset="50%" href={'#lower'+id}>{(branch?.city||'Field office').toUpperCase().slice(0,21)}</textPath></text>
    <text x="60" y="71" fontSize="32">{branch?.code||'LG'}</text><text x="13" y="64">◆</text><text x="107" y="64">◆</text>
  </g>
 </svg>
}
export function Clip(){return <span className="board-clip" aria-hidden="true"><i/></span>}
export function Resume({c,derived}){
 const s=c.system,b=byCode[s.bio.branch],t=talentFor(c)
 const facts=[['Occupation',s.occupation],['Nationality',s.bio.nationality],['Age',s.bio.age],['Location',s.bio.location],['Office',b?.country],['Department',s.bio.department],['Calling',s.calling],['Specialization',s.bio.specialty]]
 return <article className="application">
  <div className="record-status">Confidential　 /　 Personnel file</div>
  <header><div><small>Ladies &amp; Gentlemen　/　Personnel</small><h2>Service record</h2><span>Form 06　·　{serial(c)}</span></div><Seal c={c}/></header>
  <div className="applicant">
   <div className="record-photo"><img alt="Applicant portrait" src={image(c.img)}/></div>
   <div><h3>{c.name}</h3><dl>{facts.map(([n,v])=><div key={n}><dt>{n}</dt><dd>{v||'—'}</dd></div>)}</dl></div>
  </div>
  <h4>I. Characteristics　·　{methods[s.bio.scoreMethod]||'Recorded scores'}</h4>
  <div className="marks-row">{Object.entries(traits).map(([key,n])=><div key={key} title={n}>{key.toUpperCase()}<b>{s[key]}</b></div>)}</div>
  <div className="measure-row">{Object.entries(trackNames).map(([k,n])=><span key={k}>{n}　<b>{s[k].value} / {s[k].max}</b></span>)}</div>
  <div className="app-list derived-review">{Object.entries(measures).map(([key,label])=><span key={key}>{label} <b>{derived[key]}</b></span>)}</div>
  <h4>II. Training &amp; qualifications</h4>
  <div className="app-list">{Object.entries(s.skills).filter(([k,v])=>v!==catalog[k].base).map(([k,v])=><span key={k}>{catalog[k].name} <b>{v}%</b></span>)}</div>
  {t&&<p><b>{t.name}.</b> {t.description}</p>}
  <h4>III. Equipment issued</h4>
  <div className="app-list"><span>{s.weapon} <b>{s.ammo}/{s.capacity}</b></span>{c.items.map((it,i)=><span key={i}>{it.name} <b>× {it.system.quantity??1}</b></span>)}</div>
  <h4>IV. Service history &amp; authorization</h4>
  {Object.entries({assignment:'Entry into service',...history}).map(([k,label])=>s.bio[k]&&<p key={k}><b>{label}.</b> {s.bio[k]}</p>)}
  <p>Filed with {b?.city} · {s.bio.department}. {c.items.some(it=>it.system.approvalId)?'Custom equipment cleared by administration. ':''}Operational clearance requires branch authorization.</p>
  <div className="signature"><span>{s.group}</span><strong>{c.name}</strong></div>
 </article>
}

// The selected file lifts from its position in the register. Both sides
// share one hinge, while the portrait on the paper beneath stays in color.
export function Cover({c,origin,version,closing,onClosed}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  const stage=ref.current,desk=stage.parentElement
  const rect=desk.getBoundingClientRect(),face=stage.querySelector('.folder-hinge')
  const height=desk.querySelector('.file-board').getBoundingClientRect().bottom-rect.top+14
  const width=rect.width
  const finish=()=>{stage.hidden=true;if(closing)onClosed()}
  if(!width||!stage.animate||document.documentElement.dataset.motion==='quiet'){finish();return}
  stage.hidden=false
  const scale=origin?.width?origin.width/width:.96
  const dx=origin?origin.left-rect.left:0,dy=origin?origin.top-rect.top:22
  const timing={duration:closing?790:960,direction:closing?'reverse':'normal',fill:'both'}
  const play=(el,frames)=>el.animate(frames,timing)
  // The two phases meet at 90 degrees. Swap faces exactly edge-on, even
  // when a composited parent flattens its descendants during the lift.
  const lift=play(stage,[
   {height:(origin?.height/scale||height)+'px',transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',easing:'cubic-bezier(.21,.65,.26,1)'},
   {height:height+'px',transform:'none',offset:.29},
   {height:height+'px',transform:'none'}
  ])
  const swing=play(face,[
   {transform:'rotateY(0deg)'},{transform:'rotateY(0deg)',offset:.24,easing:'cubic-bezier(.4,0,.8,.6)'},
   {transform:'rotateY(-90deg)',offset:.53,easing:'cubic-bezier(.16,.5,.33,1)'},
   {transform:'rotateY(-178deg)'}
  ])
  const side=(selector,a,b)=>play(stage.querySelector(selector),[
   {visibility:a},{visibility:a,offset:.53},{visibility:b,offset:.53},{visibility:b}
  ])
  const front=side('.folder-cover','visible','hidden'),back=side('.cover-lining','hidden','visible')
  const shadow=play(stage.querySelector('.hinge-shadow'),[
   {opacity:0},{opacity:0,offset:.25},{opacity:.48,offset:.44},{opacity:0,offset:.7},{opacity:0}
  ])
  const reveal=play(desk.querySelector('.inside-file'),[
   {opacity:0},{opacity:0,offset:.18},{opacity:1,offset:.25},{opacity:1}
  ])
  const fade=play(stage,[{opacity:1},{opacity:1,offset:.85},{opacity:0}])
  const clear=()=>{lift.onfinish=null;for(const anim of [lift,swing,shadow,front,back,reveal,fade])anim.cancel();stage.hidden=true}
  const done=()=>{clear();finish()}
  lift.onfinish=done
  if(!closing)desk.addEventListener('pointerdown',clear,{once:true})
  window.addEventListener('resize',done,{once:true})
  return ()=>{desk.removeEventListener('pointerdown',clear);window.removeEventListener('resize',done);clear()}
 },[closing])
 return <div ref={ref} className="folder-motion" aria-hidden="true">
  <div className="hinge-shadow"/>
  <div className="folder-hinge">
   <div className="folder-cover">
    <div className="folder-tab">File {serial(c)}</div>
    <div className="cover-index">
     <div className="record-photo"><img src={image(c.img)||image('systems/ladies-and-gentlemen/assets/portrait-0.png')} alt=""/></div>
     <div><small>Ladies &amp; Gentlemen　/　{c.system.calling}</small>
       <strong>{c.name}</strong><span>{[c.system.bio.location,c.system.group].filter(Boolean).join(' · ')}</span>
     </div>
    </div>
    <div className="cover-sign"><b>Personnel　/　Private</b><Seal c={c}/></div>
    <div className="cover-rule">Revision {version||1}　 ·　 {serial(c)}</div>
   </div>
   <div className="cover-lining"/>
  </div>
 </div>
}
