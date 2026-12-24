import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {byCode,branches,fold} from '../../foundry-system/branches.mjs'
import {catalog,traits,trackNames,measures,history} from '../../foundry-system/ledger.mjs'
import {talentFor} from '../../foundry-system/library.mjs'
import {image} from '../services/database.js'
import {methods} from '../services/intake.mjs'
import {quiet} from './binder-turn.mjs'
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
 const stamp=useRef(null),last=useRef(branch)
 useLayoutEffect(()=>{
  const changed=last.current!==branch
  last.current=branch
  if(!branch||!changed||quiet())return
  const press=stamp.current.animate?.([
   {scale:'1.75',rotate:'-7deg',opacity:0,filter:'blur(4px)'},
   {scale:'.92',rotate:'2deg',opacity:1,filter:'blur(0)',offset:.46},
   {scale:'1.07',rotate:'-1deg',offset:.65},{scale:'1',rotate:'0deg'}
  ],{duration:460,easing:'ease-out'})
  return ()=>press?.cancel()
 },[branch])
 return <svg ref={stamp} className="office-seal" viewBox="0 0 120 120" role="img" aria-label={(branch?.country||'Agency')+' branch stamp'}>
  <defs><path id={'top'+id} d="M17 60a43 43 0 0 1 86 0"/><path id={'lower'+id} d="M10 60a50 50 0 0 0 100 0"/></defs>
  <g stroke="currentColor" fill="none"><circle cx="60" cy="60" r="57" strokeWidth="2.5"/><circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="39"/><path d="M33 43Q60 37 87 43 M33 77Q60 83 87 77"/></g>
  <g fill="currentColor" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" fontSize="10" letterSpacing="1">
    <text><textPath startOffset="50%" href={'#top'+id}>LADIES &amp; GENTLEMEN</textPath></text>
    <text><textPath startOffset="50%" href={'#lower'+id}>{(branch?.city||'Field office').toUpperCase().slice(0,21)}</textPath></text>
    <text x="60" y="71" fontSize="32">{branch?.code||'LG'}</text><text x="13" y="64">◆</text><text x="107" y="64">◆</text>
  </g>
 </svg>
}
// Mount above the scrolling paper and its clipped edges. A save receipt
// appears only when a new revision has actually reached storage.
export function Imprint({c,label}){
 useEffect(()=>{window.dispatchEvent(new CustomEvent('lng-sound',{detail:'stamp'}))},[])
 return createPortal(<div role="status" className="filed-imprint">
  <Seal c={c}/><strong>{label}</strong>
 </div>,document.body)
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

// All moving parts use the same frame as the two boards. The fold is
// orthographic at either end so the closed edge and the lining land flush.
export function Cover({c,version,phase,open,finish}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  if(phase!=='opening'&&phase!=='closing')return
  const stage=ref.current,board=stage.parentElement,desk=board.parentElement
  const closing=phase==='closing'
  if(quiet()||!stage.animate){finish();return}
  const timing={duration:closing?805:940,direction:closing?'reverse':'normal',fill:'both'}
  const animations=[]
  function play(node,frames){
   const effect=node.animate(frames,timing)
   animations.push(effect)
   return effect
  }
  const reveal=(node,at)=>play(node,[
   {visibility:'hidden'},{visibility:'hidden',offset:at},{visibility:'visible',offset:at},{visibility:'visible'}
  ])
  // No lining or duplicate left board is visible under the closed folder.
  reveal(board.querySelector('.file-leaf'),.17)
  reveal(board.querySelector('.rings'),.5)
  reveal(board.querySelector('.inside-cover'),.995)
  for(const panel of desk.querySelectorAll('.identity-band,.binder-tools,.lng-transfer')){
   play(panel,[{opacity:0},{opacity:0,offset:.64},{opacity:1}])
  }
  play(stage.querySelector('.hinge-shadow'),[
   {opacity:0},{opacity:0,offset:.17},{opacity:.58,offset:.4},{opacity:0,offset:.7},{opacity:0}
  ])
  play(board,[
   {transform:'var(--closed-position)'},
   {transform:'var(--closed-position)',offset:.075,easing:'cubic-bezier(.37,0,.24,1)'},
   {transform:'translateX(0)',offset:.89},{transform:'translateX(0)'}
  ])
  const hinge=play(stage.querySelector('.folder-hinge'),[
   {transform:'rotateY(0deg)'},{transform:'rotateY(0deg)',offset:.165,easing:'cubic-bezier(.34,0,.69,.45)'},
   {transform:'rotateY(-90deg)',offset:.535,easing:'cubic-bezier(.24,.59,.32,1)'},
   {transform:'rotateY(-180deg) scaleY(1)'}
  ])
  hinge.onfinish=finish
  return ()=>{hinge.onfinish=null;animations.forEach(a=>a.cancel())}
 },[phase])
 return <div ref={ref} className="folder-motion">
  <div className="hinge-shadow"/>
  <div className="folder-hinge" aria-hidden="true">
   <div className="folder-cover">
    <div className="folder-tab">File {serial(c)}</div>
    <div className="cover-monogram"><b>L<span>&amp;</span>G</b>　Ladies &amp; Gentlemen</div>
    <div className="cover-index">
     <div className="record-photo"><img src={image(c.img)||image('systems/ladies-and-gentlemen/assets/portrait-0.png')} alt=""/></div>
     <div><small>Personnel file　/　{c.system.calling}</small>
       <strong>{c.name}</strong><span>{[c.system.bio.location,c.system.group].filter(Boolean).join(' · ')}</span>
     </div>
    </div>
    <div className="cover-sign"><b>Personnel　/　Private</b><Seal c={c}/></div>
    <div className="cover-rule"><span>Revision {version||1}</span><span>Open folder　›</span></div>
   </div>
   <div className="cover-lining"><div className="file-pocket"/></div>
  </div>
  {phase==='closed'&&<button type="button" className="unseal-folder" aria-label={'Open folder for '+c.name} onClick={open}/>}
 </div>
}
