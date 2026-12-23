import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {byCode,branches,fold} from '../../foundry-system/branches.mjs'
import {catalog,traits,trackNames} from '../../foundry-system/ledger.mjs'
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
export function Resume({c}){
 const s=c.system,b=byCode[s.bio.branch],t=talentFor(c)
 const facts=[['Occupation',s.occupation],['Nationality',s.bio.nationality],['Age',s.bio.age],['Location',s.bio.location],['Office',b?.country],['Department',s.bio.department],['Calling',s.calling],['Specialization',s.bio.specialty]]
 return <article className="application">
  <Clip/>
  <header><div><small>Ladies &amp; Gentlemen　/　Personnel</small><h2>Service record</h2><span>Form 06　·　{serial(c)}</span></div><Seal c={c}/></header>
  <div className="applicant">
   <div className="record-photo"><img alt="Applicant portrait" src={image(c.img)}/></div>
   <div><h3>{c.name}</h3><dl>{facts.map(([n,v])=><div key={n}><dt>{n}</dt><dd>{v||'—'}</dd></div>)}</dl></div>
  </div>
  <h4>I. Characteristics　·　{methods[s.bio.scoreMethod]||'Recorded scores'}</h4>
  <div className="marks-row">{Object.entries(traits).map(([key,n])=><div key={key} title={n}>{key.toUpperCase()}<b>{s[key]}</b></div>)}</div>
  <div className="measure-row">{Object.entries(trackNames).map(([k,n])=><span key={k}>{n}　<b>{s[k].value} / {s[k].max}</b></span>)}</div>
  <h4>II. Training &amp; qualifications</h4>
  <div className="app-list">{Object.entries(s.skills).filter(([k,v])=>v!==catalog[k].base).map(([k,v])=><span key={k}>{catalog[k].name} <b>{v}%</b></span>)}</div>
  {t&&<p><b>{t.name}.</b> {t.description}</p>}
  <h4>III. Equipment issued</h4>
  <div className="app-list"><span>{s.weapon} <b>{s.ammo}/{s.capacity}</b></span>{c.items.map((it,i)=><span key={i}>{it.name} <b>× {it.system.quantity??1}</b></span>)}</div>
  {['assignment','background','motivation','people','fears','experience'].map(k=>s.bio[k]&&<p key={k}><b>{({assignment:'Entry into service',background:'History',motivation:'Motivation',people:'Contacts',fears:'Fears',experience:'Encounter'})[k]}.</b> {s.bio[k]}</p>)}
  <div className="signature"><span>{s.group}</span><strong>{c.name}</strong></div>
 </article>
}

export function Cover({c}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  const leaf=ref.current
  const anim=leaf.animate([{transform:'perspective(1600px) rotateY(0deg)'},{transform:'perspective(1600px) rotateY(-105deg)',offset:.78},{transform:'perspective(1600px) rotateY(-143deg)'}],{duration:790,delay:130,fill:'both',easing:'cubic-bezier(.37,.02,.29,1)'})
  anim.onfinish=()=>{leaf.hidden=true;anim.cancel()}
  return ()=>anim.cancel()
 },[])
 return <div className="folder-motion" aria-hidden="true"><div ref={ref} className="folder-cover">
  <span>Private　/　Personnel file</span><strong>{c.name}</strong>
  <div className="record-photo"><img src={image(c.img)} alt=""/></div><Seal c={c}/>
  <span>File {serial(c)}</span>
 </div></div>
}

// The information on a leaf is live DOM. Keep focusable controls on only one
// page and animate the paper itself, including on devices with CSS motion limits.
export function FlipPage({tab,tabs,turn,children}){
 const ref=useRef(null),last=useRef(tab),touch=useRef(null)
 const i=tabs.indexOf(tab)
 function move(delta){
  if(!tabs[i+delta])return
  turn(tabs[i+delta])
 }
 useLayoutEffect(()=>{
  if(tab===last.current)return
  const page=ref.current,forward=i>tabs.indexOf(last.current)
  last.current=tab
  if(page.getBoundingClientRect().top<-40)page.scrollIntoView({block:'start',behavior:'instant'})
  const edge=forward?'left':'right',angle=forward?89:-89
  const animation=page.animate([
   {transformOrigin:edge,transform:'perspective(1800px) rotateY('+angle+'deg)',filter:'brightness(.58)'},
   {transformOrigin:edge,transform:'perspective(1800px) rotateY('+(angle*.26)+'deg)',filter:'brightness(.88)',offset:.5},
   {transformOrigin:edge,transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)'}
  ],{duration:520,easing:'cubic-bezier(.27,.52,.2,1)'})
  return ()=>animation.cancel()
 },[tab])
 useEffect(()=>{
  function keys(e){
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||
    e.target.closest('input,select,textarea,button,summary,[contenteditable]'))return
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  }
  document.addEventListener('keydown',keys)
  return ()=>document.removeEventListener('keydown',keys)
 })
 function start(e){
  if(e.button!==0||!e.isPrimary||e.target.closest('a,button,input,textarea,select,summary,label,svg,details,[contenteditable]'))return
  touch.current=[e.pointerId,e.clientX,e.clientY]
 }
 function stop(e){
  const start=touch.current
  touch.current=null
  if(!start||start[0]!==e.pointerId)return
  const dx=e.clientX-start[1]
  if(Math.abs(dx)>52&&Math.abs(dx)>1.5*Math.abs(e.clientY-start[2]))move(dx<0?1:-1)
 }
 const controls=<nav className="leaf-controls" aria-label="Dossier pages">
  <button disabled={!i} onClick={()=>move(-1)}>‹ Previous</button>
  <span aria-live="polite">{tab}　·　{String(i+1).padStart(2,'0')} / {String(tabs.length).padStart(2,'0')}</span>
  <button disabled={i===tabs.length-1} onClick={()=>move(1)}>Next page ›</button>
 </nav>
 return <div className="file-leaf" ref={ref} onPointerDown={start} onPointerUp={stop} onPointerCancel={()=>touch.current=null}>
  {controls}{children}<div className="leaf-end">{controls}</div>
 </div>
}
