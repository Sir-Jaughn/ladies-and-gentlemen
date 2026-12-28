import React,{useEffect,useRef} from 'react'
import {alarms,crisis,durations,expires,families,hazards,levels,priority,radii,scope,status} from '../services/atlas/crises.mjs'
import {color,label,position} from '../services/atlas/signals.mjs'
import {AlarmButton,Beacon} from './CrisisRelay.jsx'

export function CrisisBar({draft,busy,count,select,openLog}){
 return <div className="crisis-controls">
  <div className="crisis-modes">
   <button type="button" disabled={busy} aria-pressed={!crisis(draft)} onClick={()=>select('standard')}>Transmission</button>
   <button type="button" disabled={busy} aria-pressed={crisis(draft)} onClick={()=>select('alert')}>Crisis alert</button>
  </div>
  <button type="button" className="crisis-count" disabled={!count} onClick={openLog}><i/>{count} live {count===1?'alert':'alerts'}</button>
  <button type="button" className="code-red" disabled={busy} onClick={()=>select('red')} title="Prepare a red alert for review"><Beacon/>Code Red</button>
 </div>
}
export function CrisisControls({draft:d,patch}){
 function preset(hazard){
  const [title,text]=hazards[d.hazard]
  const [name,message]=hazards[hazard]
  patch({hazard,title:!d.title||d.title===title?name:d.title,text:!d.text||d.text===text?message:d.text})
 }
 const options=table=>Object.entries(table).map(([v,name])=><option key={v} value={v}>{name}</option>)
 return <>
  <div className="alert-levels" role="group" aria-label="Alert level">
   {['watch','warning','red'].map(id=><button type="button" key={id} style={{'--tone':levels[id].color}}
    aria-pressed={d.severity===id} onClick={()=>patch({severity:id,alarm:levels[id].tone})}>{levels[id].label}</button>)}
  </div>
  <label>Hazard<select value={d.hazard} onChange={e=>preset(e.target.value)}>
   {Object.entries(families).map(([group,list])=><optgroup key={group} label={group}>
    {Object.entries(list).map(([id,[name]])=><option key={id} value={id}>{name}</option>)}</optgroup>)}
  </select></label>
  <div className="atlas-fields">
   <label>Broadcast to<select value={d.site?'site':d.band} onChange={e=>{
    const value=e.target.value
    patch({site:value==='site',band:value==='site'?'both':value})
   }}>{options({site:'Website + Atlas',both:'Both Atlas channels',agents:'Agents Channel',regular:'Regular Channel'})}</select></label>
   <label>Duration<select value={d.duration} onChange={e=>patch({duration:Number(e.target.value)})}>
    {[15,60,360,1440,0].map(m=><option key={m} value={m}>{durations[m]}</option>)}
   </select></label>
  </div>
  <div className="atlas-fields">
   <label>Hazard radius<select value={d.radius} onChange={e=>patch({radius:Number(e.target.value)})}>{options(radii)}</select></label>
   <label>Alarm<select value={d.alarm} onChange={e=>patch({alarm:e.target.value})}>{options(alarms)}</select></label>
  </div>
  <div className="alarm-test"><AlarmButton tone={d.alarm}/><span>{d.alarm==='none'?'Visual alert only':'Only you hear this test'}</span></div>
 </>
}
export function AlertProof({d}){
 return <div className="alert-proof" style={{'--alert-ink':color(d)}}>
  <div><Beacon/><span>{label(d)}</span></div>
  <h3>{d.title}</h3>
  <p>{d.text}</p>
  <div className="proof-spec">{scope(d)} · {d.radius&&!Number.isFinite(d.lat)?'Choose a position':position(d)}<br/>{alarms[d.alarm]} · {durations[d.duration]}</div>
 </div>
}
export function CrisisReview({pending,close,confirm}){
 const dialog=useRef()
 useEffect(()=>{
  const node=dialog.current
  node.showModal()
  return ()=>node.close()
 },[])
 const {action,data:d}=pending
 return <dialog className="editor-window crisis-review" ref={dialog} aria-labelledby="alert-review" onCancel={close}>
  <h2 id="alert-review">{action}?</h2>
  <AlertProof d={d}/>
  <p>This is a public game dispatch. {d.site?'It will appear across the website and on both Atlas channels.':'It will appear on the selected Atlas channel or channels.'}
   {d.alarm!=='none'?' The alarm plays once for listeners with sound enabled.':''}</p>
  <div className="bar editor-actions">
   <button type="button" onClick={close}>Cancel</button>
   <button type="button" className={d.severity==='red'?'destructive':'gold'} onClick={confirm}>{action}</button>
  </div>
 </dialog>
}
export function CrisisRegister({alerts,now,busy,edit,moderate,review,log}){
 if(!alerts.length)return null
 const live=d=>status(d,now)==='Live'
 const ordered=[...alerts].sort((a,b)=>Number(live(b))-Number(live(a))||Number(a.hidden)-Number(b.hidden)||priority(a,b))
 return <div className="crisis-register" ref={log}>
  <div className="admin-heading"><h3>Crisis alerts · {alerts.length}</h3><a href="#map">View on Atlas ↗</a></div>
  <div className="admin-list">{ordered.map(d=>{
   const state=status(d,now),clear=d.severity==='clear'
   return <article key={d.id} style={{'--alert-ink':color(d)}}>
    <div className="admin-meta"><span data-state={state.toLowerCase()}>{state}</span><strong>{label(d)}</strong> · {scope(d)} · {position(d)}</div>
    <h3>{d.title}</h3><p>{d.text}</p>
    <div className="admin-meta">{alarms[d.alarm]} · {d.hidden||!d.duration?durations[d.duration]:(state==='Expired'?'Ended ':'Ends ')+new Date(expires(d)).toLocaleString()}</div>
    <div className="bar">
     {live(d)&&<button disabled={busy} className="resolve-alert" onClick={()=>review(d,'Issue all-clear')}>Issue all-clear</button>}
     {!clear&&<button disabled={busy} onClick={()=>edit(d)}>Edit</button>}
     {!clear&&<button disabled={busy} onClick={()=>review(d,live(d)?'Rebroadcast':'Publish alert')}>{live(d)?'Rebroadcast':'Publish alert'}</button>}
     {!d.hidden&&state!=='Expired'&&<button disabled={busy} onClick={()=>moderate(d,'Hide')}>Hide</button>}
     <button disabled={busy} className="danger-link" onClick={()=>moderate(d,'Delete')}>Delete</button>
    </div>
   </article>
  })}</div>
 </div>
}
