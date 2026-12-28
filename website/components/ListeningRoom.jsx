import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {followMotion,useQuiet} from '../services/motion.js'
import {soundAlarm} from '../services/atlas/alarms.mjs'
import {keySignal} from '../services/atlas/telegraph.mjs'

const key='lng.listening-room.1'
const levels={master:'Master volume',music:'Noir jazz',ambient:'Rain',interface:'Interface effects',radio:'Radio communications'}
const defaults={master:55,music:42,ambient:55,interface:64,radio:42,mute:true,motion:'system'}
function restore(){
 try{
  const {quiet,motion,...saved}=JSON.parse(localStorage.getItem(key))||{}
  // Keep both positions of the previous "Reduce motion" switch. A new
  // browser follows the device until the reader makes a site choice.
  const previous=quiet===true?'quiet':quiet===false?'full':'system'
  return {...defaults,...saved,motion:['full','quiet','system'].includes(motion)?motion:previous}
 }catch{return defaults}
}
// Offsets into a recorded sound-effects reel, in seconds. Reuse a single
// foreground voice for all incidental sounds, even during rapid navigation.
const cues={
 turn:[1.83,.59,7],folder:[1.76,1.13,6],clip:[3.97,.32,1],stamp:[5.04,.65,1.1],
 pencil:[7.37,.83,3],key:[8.36,.35,3],tune:[8.7,.47,4],agents:[10.99,2.69,3],
 regular:[13.94,2.45,3.5],distress:[16.66,.72,3],branch:[2.33,.54,4],clock:[19.46,3.14,23]
}
function player(report){
 let playing=null,receiving=false,alert=null
 function stopAlarm(e){
  if(e?.detail&&e.detail!==alert?.owner)return
  const item=alert
  alert=null
  item?.cancel?.()
  item?.done()
 }
 function stopKey(){
  const item=playing
  playing=null
  item?.cancel?.()
  item?.done()
 }
 let ctx,master,foreground,serial=0,settings=restore(),page='',disposed=false
 const stems={},loads={}
 const load=name=>loads[name]??=fetch(import.meta.env.BASE_URL+'audio/'+name+'.mp3')
  .then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()})
  .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{delete loads[name];report('Unable to load '+name+'. Check your connection and enable sound again.');return null})
 const volume=id=>Math.max(0,Math.min(1,Number(settings[id])/100))
 function ramp(node,v,time=.22){
  node.gain.cancelScheduledValues(ctx.currentTime)
  node.gain.setTargetAtTime(v,ctx.currentTime,time)
 }
 function mix(){
  if(!ctx)return
  const off=settings.mute||document.hidden
  ramp(master,off?0:volume('master'),.04)
  for(const [id,gain] of Object.entries(stems)){
   const factor=page==='map'?.45:page==='rules'?.6:page==='create'?.74:1
   ramp(gain,receiving?0:volume(id)*(id==='music'?factor:.86))
  }
  if(off){serial++;foreground?.stop();stopKey();stopAlarm()}
 }
 async function start(){
  if(settings.mute||disposed)return
  if(!window.AudioContext){report('Audio playback is unavailable in this browser.');return}
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain()
   master.gain.value=0
   master.connect(ctx.destination)
   mix()
  }
  if(ctx.state==='suspended')await ctx.resume()
  if(disposed||settings.mute)return
  report('')
  for(const [id,name] of [['music','noir'],['ambient','puddles']]){
   if(stems[id])continue
   const gain=stems[id]=ctx.createGain()
   gain.gain.value=0
   gain.connect(master)
   load(name).then(buffer=>{
    if(disposed||!buffer){delete stems[id];return}
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    source.connect(gain);source.start()
    mix()
   })
  }
  load('office')
 }
 async function cue(id){
  if(!ctx||settings.mute||disposed||document.hidden||playing||alert||receiving)return
  const network=document.querySelector('.atlas')?.dataset.network
  if(id==='radio'){
   if(!network||document.querySelector('.wire-line')?.hidden||document.querySelector('.without-incidents'))return
   id=network
  }
  if(id.startsWith('channel-'))id='tune'
  const radio=['regular','agents','tune','distress'].includes(id)
  const level=radio?'radio':'interface'
  if(!volume(level)||!cues[id])return
  const ticket=++serial,buffer=await load('office')
  if(disposed||!buffer||ticket!==serial||settings.mute)return
  const [offset,duration,trim]=cues[id],begin=ctx.currentTime
  const source=ctx.createBufferSource(),gain=ctx.createGain(),amp=volume(level)*trim
  gain.gain.setValueAtTime(0,begin)
  gain.gain.linearRampToValueAtTime(amp,begin+.018)
  gain.gain.setValueAtTime(amp,begin+duration-.07)
  gain.gain.linearRampToValueAtTime(0,begin+duration)
  source.buffer=buffer
  source.connect(gain).connect(master)
  foreground?.stop()
  foreground=source
  source.onended=()=>{if(foreground===source)foreground=null}
  source.start(begin,offset,duration)
 }
 return {
  start,cue,mix,stopKey,
  unmute(){this.settings({...settings,mute:false});start()},
  levels(e){Object.assign(e.detail,{mute:settings.mute,volume:volume('master')*volume('radio')})},
  reception(e){receiving=e.detail;if(receiving){stopKey();foreground?.stop();serial++}mix()},
  stopAlarm,
  async alarm(e){
   stopAlarm()
   const item=alert=e.detail
   if(disposed||document.hidden||settings.mute||!volume('radio')||!volume('master'))return stopAlarm()
   if(!item.manual&&ctx?.state!=='running')return stopAlarm()
   stopKey();foreground?.stop();serial++
   try{
    if(item.manual)await start()
    if(item!==alert)return
    if(!ctx||ctx.state!=='running'||disposed||document.hidden||settings.mute)return stopAlarm()
    item.cancel=soundAlarm(ctx,master,item.tone,volume('radio'),()=>{
     if(alert===item){alert=null;item.done()}
    })
   }catch{if(item===alert)stopAlarm();report('Could not play the alert. Check your sound settings.')}
  },
  async key(e){
   stopAlarm()
   stopKey()
   const item=playing=e.detail
   serial++;foreground?.stop()
   try{
    await start()
    if(playing!==item)return
    if(!ctx||disposed||document.hidden||settings.mute||!volume('radio'))return stopKey()
    item.cancel=keySignal(ctx,master,item.code,volume('radio'),()=>{
     if(playing===item){playing=null;item.done()}
    })
   }catch{if(playing===item)stopKey();report('Unable to play Morse. Check your sound settings.')}
  },
  settings(value){
   if(settings.radio!==value.radio){stopKey();stopAlarm()}
   if(!value.master)stopAlarm()
   settings=value;mix();window.dispatchEvent(new Event('lng-receiver-change'))
  },
  scene(name){
   page=name;mix()
   if(page==='sheet')cue('folder')
   else if(page==='map')cue('tune')
   else if(page==='create')cue('clip')
   else if(page==='characters'||page==='rules')cue('turn')
   else if(page==='dashboard')cue('clock')
   else if(page==='bestiary')cue('distress')
  },
  dispose(){disposed=true;serial++;stopKey();stopAlarm();ctx?.close()}
 }
}
export function ListeningRoom({page}){
 const [prefs,update]=useState(restore),[error,report]=useState('')
 const reduced=useQuiet()
 useLayoutEffect(()=>followMotion(prefs.motion),[prefs.motion])
 const dialog=useRef(null),device=useRef(null)
 if(!device.current)device.current=player(report)
 const mix=device.current
 useEffect(()=>{
  const show=()=>{if(!dialog.current.open)dialog.current.showModal()}
  const sound=e=>mix.cue(e.detail)
  const resume=()=>{update(previous=>({...previous,mute:false}));mix.unmute()}
  const listeners={'lng-alarm':mix.alarm,'lng-stop-alarm':mix.stopAlarm,'lng-enable-sound':resume,'lng-receiver-levels':mix.levels,'lng-morse':mix.key,'lng-stop-morse':mix.stopKey,'lng-reception':mix.reception}
  for(const [name,fn] of Object.entries(listeners))window.addEventListener(name,fn)
  const wake=()=>{mix.start();document.removeEventListener('pointerdown',wake);document.removeEventListener('keydown',wake)}
  const button=e=>{
   const b=e.target.closest('button,summary')
   if(!b||b.closest('.desk-audio,.close-folder,.leaf-controls,.tabs,.frequencies,.chapter-advance,.steps,.branchlist,.regular-index'))return
   if(!b.matches('[aria-label="Save sheet"]'))mix.cue(b.closest('.stat-edit')?'pencil':b.closest('.office-matches')?'branch':'key')
  }
  window.addEventListener('lng-sound',sound)
  window.addEventListener('lng-mixer',show)
  document.addEventListener('pointerdown',wake)
  document.addEventListener('keydown',wake)
  document.addEventListener('click',button,true)
  document.addEventListener('visibilitychange',mix.mix)
  return ()=>{
   document.removeEventListener('pointerdown',wake);document.removeEventListener('keydown',wake)
   document.removeEventListener('click',button,true)
   document.removeEventListener('visibilitychange',mix.mix)
   window.removeEventListener('lng-sound',sound);window.removeEventListener('lng-mixer',show)
   for(const [name,fn] of Object.entries(listeners))window.removeEventListener(name,fn)
   mix.dispose()
  }
 },[mix])
 useEffect(()=>{mix.scene(page)},[page,mix])
 useEffect(()=>{
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{report('This browser cannot remember your sound settings.')}
 },[prefs])
 function set(name,value){
  const next={...prefs,[name]:value}
  update(next);mix.settings(next)
  if(name==='mute'&&!value)mix.start()
 }
 return <>
 <button className={'desk-audio sound-trigger'+(page==='map'?' on-chart':'')} onClick={()=>dialog.current.showModal()} title="Sound and motion" aria-label="Sound and motion" aria-haspopup="dialog">
  <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d={prefs.mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14'}/></svg>
  {page==='map'&&<span>Sound</span>}
 </button>
 <dialog className="desk-audio sound-desk" ref={dialog} aria-label="Sound and motion" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <section><div className="sound-title"><h2>Listening room</h2><button onClick={()=>dialog.current.close()} aria-label="Close sound settings">×</button></div>
  <button className="gold" aria-pressed={!prefs.mute} onClick={()=>set('mute',!prefs.mute)}>{prefs.mute?'Enable sound':'Mute all sounds'}</button>
  {Object.entries(levels).map(([id,label])=><label key={id}><span>{label}</span><input type="range" min="0" max="100" aria-label={label} value={prefs[id]} onChange={e=>set(id,+e.target.value)} onPointerUp={()=>mix.cue(id==='radio'?'tune':id==='interface'?'turn':'')}/><output>{prefs[id]}%</output></label>)}
  <label className="quiet-switch">Animations
   <select aria-label="Website animations" value={prefs.motion} onChange={e=>set('motion',e.target.value)}>
    <option value="system">Use device setting</option><option value="full">Full motion</option><option value="quiet">Reduced motion</option>
   </select>
  </label>
  <p role="status">{reduced?'Reduced motion is active. Choose Full motion for page turns, stamps and previews.':'Full motion is active for page turns, stamps and previews.'}</p>
  <p>Jazz Noir Detective Music and Rain Forest Puddles · looping excerpts. Your mix stays on this device.</p>
  {error&&<p role="alert">{error}</p>}
  </section>
 </dialog></>
}
