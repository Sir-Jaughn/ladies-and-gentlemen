import React,{useEffect,useLayoutEffect,useMemo,useState} from 'react'
import {createPortal} from 'react-dom'
import {db,request} from '../services/database.js'
import {readDispatches,color,label,position} from '../services/atlas/signals.mjs'
import {alarms,crisis,expires,levels as severity,onAir,revision} from '../services/atlas/crises.mjs'
import {signalAlarm,silence} from '../services/atlas/alarms.mjs'
import {levels,enable} from '../services/atlas/telegraph.mjs'

export function Beacon(){
 return <svg className="alert-beacon" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
  <path d="M6 27h20l-1-4H7zM9 23l1-8a6 6 0 0 1 12 0l1 8M13 17l.2-2a3 3 0 0 1 2-2.5M16 2v3M6 6l2.5 2.5M26 6l-2.5 2.5M2 15h4m20 0h4"/>
 </svg>
}
export function AlarmButton({tone,owner='preview'}){
 const [playing,play]=useState(false),[muted,mute]=useState(()=>levels().mute)
 useEffect(()=>{
  const refresh=()=>mute(levels().mute)
  refresh()
  window.addEventListener('lng-receiver-change',refresh)
  return ()=>{window.removeEventListener('lng-receiver-change',refresh);silence(owner)}
 },[owner,tone])
 function listen(){
  if(playing)return silence(owner)
  if(!enable())return
  play(true)
  signalAlarm(tone,owner,()=>play(false),true)
 }
 const text=owner==='preview'?'Preview alarm':'Play alarm'
 return <button type="button" className="listen-alarm" disabled={tone==='none'} onClick={listen}>{playing?'Stop alarm':(muted&&tone!=='none'?'Enable sound & ':'')+text}</button>
}

// One subscription for the site and the map. A refresh must never rebuild the
// reader, change the map viewport or reset an unsaved character or admin form.
function useAirwaves(records,ready,map){
 const [rows,replace]=useState([]),[now,tick]=useState(Date.now)
 useEffect(()=>{replace(readDispatches(records));tick(Date.now())},[records])
 useEffect(()=>{
  if(!ready)return
  let closed=false,loading=false,queued=false
  async function refresh(){
   if(closed||document.hidden)return
   // A tab may regain focus during an older in-flight request. Always fetch
   // once more in that case so a withdrawal cannot be lost until the next poll.
   if(loading){queued=true;return}
   loading=true
   try{
    const next=readDispatches(await request(db.from('records').select('id,title,body,kind,visibility,campaign,hidden,updated_at')
     .eq('visibility','public').eq('kind','settings').eq('hidden',false).is('campaign',null)
     .like('title',map?'@atlas/%':'@atlas/crisis/%').order('updated_at',{ascending:false})))
    if(closed)return
    replace(previous=>{
     const merged=map?next:[...next.filter(crisis),...previous.filter(d=>!crisis(d))]
     return JSON.stringify(previous)===JSON.stringify(merged)?previous:merged
    })
   }catch{ /* Preserve the last good register. Local expiry keeps running. */ }
   finally{
    loading=false
    if(queued&&!closed){queued=false;refresh()}
   }
  }
  const resume=()=>{if(!document.hidden){tick(Date.now());refresh()}}
  if(map)refresh()
  const timer=setInterval(refresh,12000)
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('online',resume)
  window.addEventListener('focus',resume)
  return ()=>{
   closed=true
   clearInterval(timer)
   document.removeEventListener('visibilitychange',resume)
   window.removeEventListener('online',resume)
   window.removeEventListener('focus',resume)
  }
 },[ready,records,map])
 const live=useMemo(()=>onAir(rows,Math.max(now,Date.now())),[rows,now])
 useEffect(()=>{
  const end=Math.min(...live.map(expires))
  if(!Number.isFinite(end))return
  const timer=setTimeout(()=>tick(Date.now()),Math.min(2147483647,Math.max(5,end-Date.now()+5)))
  return ()=>clearTimeout(timer)
 },[live])
 return live
}
const sounded=new Set()
function Flash({entry,view,count,next,ack}){
 const [more,expand]=useState(false),key=revision(entry)
 useEffect(()=>{
  if(entry.alarm==='none'||sounded.has(key))return
  sounded.add(key)
  const storageKey='lng.crisis.'+entry.id
  try{
   if(sessionStorage.getItem(storageKey)===key)return
   sessionStorage.setItem(storageKey,key)
  }catch{}
  signalAlarm(entry.alarm,key)
  return ()=>silence(key)
 },[key,entry.alarm])
 return <div className={'crisis-flash '+(view?'on-atlas':'on-site')} data-level={entry.severity} style={{'--alert-ink':color(entry)}}>
  <div className="flash-row">
   <Beacon/>
   <div className="flash-head" role={entry.severity==='red'?'alert':'status'}>
    <strong>{severity[entry.severity].label} · L&amp;G game alert</strong>
    <span>{entry.title}</span>
   </div>
   {count>1&&<button type="button" onClick={next}>Next ({count})</button>}
   <button type="button" aria-expanded={more} onClick={()=>expand(!more)}>{more?'Less':'Details'}</button>
   <button type="button" aria-label="Acknowledge alert and silence this device" title="Acknowledge on this device" onClick={ack}>✓</button>
  </div>
  {more&&<div className="flash-body">
   <div>{label(entry)} · {alarms[entry.alarm]}<br/>{position(entry)}{entry.duration?' · Ends '+new Date(expires(entry)).toLocaleString():' · Until cleared'}</div>
   <p>{entry.text}</p>
   <div className="bar">
    {entry.alarm!=='none'&&<AlarmButton tone={entry.alarm} owner={key}/>}
    {view?<button onClick={()=>{expand(false);view.inspect(entry)}}>View dispatch</button>:<a href="#map">Open World Atlas ↗</a>}
    <button type="button" onClick={ack}>Acknowledge</button>
   </div>
  </div>}
 </div>
}
export function CrisisRelay({records,page,ready}){
 const [desk,setDesk]=useState(null),[seen,mark]=useState([]),[choice,choose]=useState(null)
 const map=page==='map',view=map?desk:null,live=useAirwaves(records,ready,map)
 useLayoutEffect(()=>{
  const receive=e=>setDesk(e.detail)
  window.addEventListener('lng-atlas-view',receive)
  return ()=>window.removeEventListener('lng-atlas-view',receive)
 },[])
 useEffect(()=>{view?.sync(live)},[view,live])
 const alerts=live.filter(d=>crisis(d)&&!seen.includes(revision(d))&&
  (view?(d.band==='both'||d.band===view.band):d.site))
 if(!alerts.length||(map&&!view))return null
 const lead=revision(alerts[0])
 const index=choice?.lead===lead?Math.max(0,alerts.findIndex(d=>revision(d)===choice.key)):0
 const entry=alerts[index],key=revision(entry)
 const next=()=>choose({lead,key:revision(alerts[(index+1)%alerts.length])})
 const ack=()=>{silence(key);mark(s=>[...s,key]);choose(null)}
 const flash=<Flash key={key} {...{entry,view,next,ack}} count={alerts.length}/>
 return view?createPortal(flash,view.root):flash
}
