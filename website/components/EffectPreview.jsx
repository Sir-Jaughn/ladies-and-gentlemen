import React,{useEffect,useState,useRef} from 'react'
import {effects,families,exclusive,duration,sceneWide,selfOnly,commandFor,still} from '../../salon/effects.mjs'
import {routines} from '../../salon/routines.mjs'
import {packs} from '../../salon/packs.mjs'
import {drawSample,preview} from '../../salon/preview.mjs'
import {designs,frameImage} from '../../foundry-system/frames.mjs'
import {talentCue} from '../../foundry-system/animation.mjs'
import {useQuiet} from '../services/motion.js'
import '../styles/effects.css'

const keys=Object.keys(effects).filter(k=>k!=='clear')
const callings=new Map(Object.keys(designs).filter(c=>talentCue(c)).map(c=>[talentCue(c),c]))
const choices=family=>keys.filter(k=>effects[k][3]===family)
const requested=()=>keys.find(k=>location.hash==='#downloads/effects/'+k)
const label=name=>name==='Director'?'GM only':name
const seconds=ms=>(ms/1000).toFixed(2)+'s'

export function EffectPreview(){
 const [key,select]=useState(()=>requested()||'step'),[replay,bump]=useState(0)
 const [position,seek]=useState(null),[notice,notify]=useState('')
 const screen=useRef(null),input=useRef(null),stage=useRef(null)
 const [title,,color,group,,hint]=effects[key]
 const reduced=useQuiet(),parts=routines[key]?.parts
 const form=group==='Form'||key==='beast'
 const target=sceneWide(key)?'Whole scene':selfOnly(key)?'Selected token':'Caster and target'
 useEffect(()=>{
   if(position==null)return preview(screen.current,key,null,null,reduced)
   const ctx=screen.current?.getContext('2d')
   if(ctx)drawSample(ctx,key,position/100)
 },[key,replay,reduced,position])
 function choose(k){
   select(k);seek(null);notify('');bump(n=>n+1)
   // Give each animation a shareable URL without scrolling to the top on every replay.
   if(requested()!==k)history.replaceState(history.state,'','#downloads/effects/'+k)
 }
 useEffect(()=>{
   let frame
   function open(){
     const k=requested()
     if(!k)return
     choose(k)
     cancelAnimationFrame(frame)
     frame=requestAnimationFrame(()=>{
       stage.current?.focus({preventScroll:true})
       screen.current?.scrollIntoView({block:'center'})
     })
   }
   open()
   window.addEventListener('hashchange',open)
   return ()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',open)}
 },[])
 async function copy(){
   try{await navigator.clipboard.writeText(commandFor(key));notify('Script copied.')}
   catch{input.current?.select();notify('Select Copy to copy the script.')}
 }
 return <section id="effect-stage" ref={stage} className="lng-samples" tabIndex={-1} aria-labelledby="effects-title">
   <header><div><small>Midnight Salon · {keys.length} animation previews</small><h2 id="effects-title">Token effects</h2></div>
     <a href="#rules/guide/salon">Dealer &amp; effects guide →</a>
   </header>
   <div className="fx-schools" role="group" aria-label="Effect category">
     {families.map(name=><button type="button" key={name} aria-pressed={name===group} onClick={()=>choose(choices(name)[0])}>{label(name)}</button>)}
   </div>
   <div className="fx-body">
     <div className="fx-picks" role="group" aria-label="Choose an animation">
       {choices(group).map((k,i)=>{
         const role=callings.get(k)
         return <button type="button" key={k} aria-pressed={k===key} onClick={()=>choose(k)}>
          {role?<><i className="fx-badge" data-frame={role}>
           <img alt="" src={import.meta.env.BASE_URL+'art/portrait-'+i+'.png'}/>
           <img alt="" src={frameImage(role)}/>
          </i><b><em>{role}</em>{effects[k][0]}</b></>:<><span>{String(i+1).padStart(2,'0')}</span>{effects[k][0]}</>}
         </button>
       })}
     </div>
     <div className="fx-stage">
       <div className="fx-meta"><small>{exclusive(key)?'GM only':'Players & GM'}　·　{target}</small><small>{seconds(duration(key))}</small></div>
       <canvas width="1152" height="384" ref={screen} aria-label={title+' animation preview'} role="img" />
       {group==='Callings'&&<p className="fx-border-note"><strong>{designs[callings.get(key)][0]}</strong> · In your dossier, choose Edit sheet → Token → Square border to change the frame.</p>}
       <div className="fx-caption"><div aria-live="polite"><h3 style={{color}}>{title}</h3><p>{hint||(form?'Changes the selected token’s art in Foundry. Restore form returns the saved image.':'A visual cue for your table. Resolve the roll on the character sheet.')}</p></div>
         {reduced?<button type="button" onClick={()=>window.dispatchEvent(new Event('lng-mixer'))}>Motion settings</button>:<button type="button" onClick={()=>choose(key)}>↻ Replay</button>}
       </div>
       {parts&&<ol className="fx-beats" aria-label="Suggested Foundry layers">{parts.map((p,i)=><li key={i}>
         <time>{seconds(p.start)}</time><strong>{effects[p.key][0]}</strong><span>{packs[p.pack]}</span>
       </li>)}</ol>}
       <label className="fx-seek">Inspect frame<input aria-label="Inspect frame" type="range" min="0" max="100" value={position??Math.round(still(key)*100)} onChange={e=>seek(Number(e.target.value))}/><output>{position===null?'Auto':seconds(position*duration(key)/100)}</output></label>
       <details className="fx-macro"><summary>Foundry macro · {title}</summary>
        <p>In Foundry, enable Midnight Salon. The GM can install the shared macros once under <b>Shift + X → Macros &amp; rules</b>. Under <b>Effects</b>, select {label(group)} → {title} and choose <b>Add to my hotbar</b>.</p>
        <p>For a custom Script macro, use this command.</p>
        <div className="copy-row"><input readOnly ref={input} value={commandFor(key)} aria-label="Foundry macro script" onFocus={e=>e.target.select()}/><button type="button" onClick={copy}>Copy script</button></div>
        <div role="status">{notice}</div>
       </details>
     </div>
   </div>
   <p className="fx-help">This preview uses the built-in artwork. Foundry adds clips from your enabled Sequencer packs. <b>Shift + X → Sheet effects</b> links successful public rolls to animations. Visual macros never roll dice or spend ammunition.</p>
 </section>
}
