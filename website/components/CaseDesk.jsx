import React,{useEffect,useRef,useState} from 'react'
import {byCode} from '../../foundry-system/branches.mjs'
import {zones} from '../../foundry-system/zones.mjs'
import {catalog} from '../../foundry-system/ledger.mjs'
import {briefings,matchBriefings,publicBriefing} from '../services/briefings.mjs'
import {Mark} from './Mark.jsx'
import '../styles/case-desk.css'

const number=file=>String(briefings.indexOf(file)+1).padStart(2,'0')
const selected=()=>location.hash.split('/')[1]||briefings[0].key

function DispatchMap({file}){
 const branch=byCode[file.branch],zone=zones.find(z=>z.key===file.zone)
 const target=zone||branch
 if(!target)return <a className="dispatch-photo" href="#compendium/Locations/inn">
  <img alt="The reception desk at the inn" src={import.meta.env.BASE_URL+'art/foyer.png'}/>
  <span>Inspect the inn ↗</span>
 </a>
 const {x,y}=target
 // The relief art starts at 90° N. Atlas coordinates start at 84° N.
 const top=Math.max(-20,Math.min(580-128,y-64)),left=Math.max(0,Math.min(1200-195,x-97.5))
 return <a className="dispatch-photo" href={'#map/'+(file.zone||file.branch)} aria-label={'Open World Atlas at '+(zone?.name||branch.city)}>
  <svg viewBox={[left,top,195,128].join(' ')} aria-hidden="true">
   <image href={import.meta.env.BASE_URL+'maps/relief.webp'} width="1200" height="600" y="-20" preserveAspectRatio="none"/>
   <g transform={'translate('+x+' '+y+')'} fill="none" stroke="#562013" strokeWidth="1.1">
    <path d="M-23 0H-5M23 0H5 M0 -23V-5 M0 23V5"/>
    <circle r="15"/><circle r="3.5" fill="#a32519" stroke="#ffe7a5"/>
   </g>
  </svg>
  <span>{zone?zone.name:branch.city+' office'} ↗</span>
 </a>
}
const plateURL=file=>import.meta.env.BASE_URL+'plates/'+file.plate+'.jpg'
function ScenePlate({file}){
 const viewer=useRef(null)
 const description=file.setting+' · '+file.place
 const [expanded,zoom]=useState(false)
 return <>
  <button type="button" className="case-plate" aria-label={'Enlarge scene · '+file.scene}
   aria-haspopup="dialog" onClick={()=>viewer.current.showModal()}>
   <img src={plateURL(file)} alt={description} decoding="async"/>
   <span className="plate-caption"><span><small>Night Atlas III</small>{file.scene}</span>
    <span className="plate-enlarge"><Mark name="lens"/>Enlarge</span></span>
  </button>
  <dialog className="plate-viewer" aria-labelledby="plate-title" ref={viewer}
   onClose={()=>zoom(false)} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <div className="plate-bar">
    <div id="plate-title"><small>Night Atlas III</small>{file.scene}</div>
    <button type="button" aria-pressed={expanded} onClick={()=>zoom(!expanded)}>{expanded?'Fit':'Zoom'}</button>
    <button type="button" aria-label="Close scene" onClick={()=>viewer.current.close()}><Mark name="close"/></button>
   </div>
   <div className="plate-image" tabIndex={expanded?0:-1} data-zoom={expanded}>
    <img src={plateURL(file)} alt={description} decoding="async"/>
   </div>
  </dialog>
 </>
}
function File({file,checks,toggle}){
 const branch=byCode[file.branch]
 const [copied,setCopy]=useState(''),fallback=useRef(null)
 async function copy(){
  try{await navigator.clipboard.writeText(publicBriefing(file));setCopy('Copied player briefing.')}
  catch{setCopy('Select the briefing below to copy it.')}
 }
 useEffect(()=>{fallback.current?.select()},[copied])
 return <article className="case-paper" data-file={file.key} aria-labelledby="dispatch-title">
  <div className="dispatch-heading">
   <div><small>Case {number(file)}  /  {file.setting}</small>
    <h2 id="dispatch-title">{file.title}</h2>
    <div>{file.place}{branch?' · '+branch.country:''}</div>
   </div>
   <DispatchMap file={file}/>
  </div>
  <div className="dispatch-brief">
   <p>{file.opening}</p>
   {file.plate&&<ScenePlate file={file}/>}
   <div className="lead-heading"><h3>First leads</h3><span aria-live="polite">{checks.length} / {file.leads.length} followed</span></div>
   {file.leads.map(([skill,hint],i)=><div className="case-trace" key={skill}>
    <label><input type="checkbox" checked={checks.includes(i)} onChange={()=>toggle(i)}/><span>{hint}</span></label>
    <a href={'#compendium/Skills/'+skill}>{catalog[skill].name} ↗</a>
   </div>)}
   <div className="trace-hint">Marks last for this tab. The GM decides when a roll is needed.</div>
   <details className="case-answer">
    <summary>Behind the case · spoilers</summary>
    <p>{file.truth}</p><p><b>Decision</b> · {file.choice}</p>
   </details>
  </div>
  <div className="dispatch-links">
   <button type="button" onClick={copy}><Mark name="clip"/>Copy player briefing</button>
   <a href={file.zone?'#map/'+file.zone:file.branch?'#map/'+file.branch:'#map'}>World Atlas ↗</a>
   {branch&&<a href={'#compendium/Branches/'+file.branch}>{branch.city} branch ↗</a>}
   <a href="#journal">Journal ↗</a>
  </div>
  {copied&&<div className="copy-feedback" role="status">{copied}
   {copied.startsWith('Select')&&<textarea readOnly aria-label="Player briefing" ref={fallback} value={publicBriefing(file)}/>}</div>}
 </article>
}

function savedMarks(){
 try{
  const stored=JSON.parse(sessionStorage.getItem('lng.briefing.traces'))
  return Object.fromEntries(briefings.map(({key})=>[key,[0,1].filter(i=>Array.isArray(stored?.[key])&&stored[key].includes(i))]))
 }catch{return {}}
}
export function CaseDesk(){
 const [key,choose]=useState(selected),[query,search]=useState(''),[atlas,filter]=useState(false)
 const [open,expand]=useState(false),[marks,mark]=useState(savedMarks)
 const file=briefings.find(item=>item.key===key)||briefings[0]
 const checks=marks[file.key]||[]
 const list=matchBriefings(query).filter(f=>!atlas||f.plate)
 useEffect(()=>{
  const follow=()=>{choose(selected());expand(false)}
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[])
 function toggle(i){
  const next={...marks,[file.key]:checks.includes(i)?checks.filter(n=>n!==i):[...checks,i]}
  mark(next)
  try{sessionStorage.setItem('lng.briefing.traces',JSON.stringify(next))}catch{/* Session storage is optional. */}
 }
 return <div className="case-desk">
  <div className="case-topline">
   <span>Optional investigations</span>
   <a href="#compendium/Cases">Compendium cases ↗</a>
  </div>
  <div className="dispatch-layout">
   <aside className="case-directory" aria-label="Optional investigations" data-open={open}>
    <button type="button" className="browse-dispatches" aria-controls="dispatches" aria-expanded={open} onClick={()=>expand(!open)}>
     <Mark name="folder"/>{open?'Close list':'Browse cases'} · {briefings.length}<Mark name="down"/>
    </button>
    <div id="dispatches">
     <div className="dispatch-find">
      <input aria-label="Search optional cases" type="search" value={query} placeholder="City, scene or clue…" onChange={e=>search(e.target.value)}/>
      <div><button type="button" aria-pressed={!atlas} onClick={()=>filter(false)}>All files</button>
       <button type="button" aria-pressed={atlas} onClick={()=>filter(true)}>Night Atlas III</button>
       <span role="status">{list.length} found</span></div>
     </div>
     <div className="dispatch-index" data-plates={atlas}>
      {!list.length&&<p>No cases found. <button type="button" onClick={()=>{search('');filter(false)}}>Clear filters</button></p>}
      {list.map(item=><a href={'#case/'+item.key} key={item.key} aria-current={file===item?'page':undefined} onClick={()=>expand(false)}>
       {atlas?<img src={plateURL(item)} alt="" loading="lazy"/>:<span className="file-index">{number(item)}</span>}
       <span><small>{item.place}</small><strong>{item.title}</strong>{item.scene&&<span className="scene-name">{item.scene}</span>}</span>
      </a>)}
     </div>
    </div>
   </aside>
   <File key={file.key} {...{file,checks,toggle}}/>
  </div>
 </div>
}
