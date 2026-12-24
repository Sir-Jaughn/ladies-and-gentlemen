import React,{useEffect,useState,useRef} from 'react'
import {arts,schools} from '../../salon/arts.mjs'
import {preview} from '../../salon/preview.mjs'
import {useQuiet} from '../services/motion.js'
import '../styles/effects.css'

export function EffectPreview(){
 const [key,select]=useState('step'),[replay,bump]=useState(0)
 const screen=useRef(null)
 const [title,,color,group,,hint]=arts[key]
 const choices=category=>Object.keys(arts).filter(k=>arts[k][3]===category)
 const reduced=useQuiet()
 useEffect(()=>preview(screen.current,key,null,null,reduced),[key,replay,reduced])
 function choose(k){select(k);bump(n=>n+1)}
 return <section id="effect-stage" className="lng-samples" tabIndex={-1} aria-labelledby="effects-title">
   <header><div><small>Midnight Salon · 22 built-in previews</small><h2 id="effects-title">Token effects</h2></div>
     <a href="#rules/guide/salon">Dealer &amp; effects guide →</a>
   </header>
   <div className="fx-schools" role="group" aria-label="Effect category">
     {[...schools,'Director'].map(name=><button type="button" key={name} aria-pressed={name===group} onClick={()=>choose(choices(name)[0])}>{name==='Director'?'GM only':name}</button>)}
   </div>
   <div className="fx-body">
     <div className="fx-picks" role="group" aria-label="Choose an animation">
       {choices(group).map((k,i)=><button type="button" key={k} aria-pressed={k===key} onClick={()=>choose(k)}><span>0{i+1}</span>{arts[k][0]}</button>)}
     </div>
     <div className="fx-stage">
       <canvas width="1152" height="384" ref={screen} aria-label={title+' animation preview'} role="img" />
       <div className="fx-caption"><div aria-live="polite"><h3 style={{color}}>{title}</h3><p>{hint}</p></div>
         {reduced?<button type="button" onClick={()=>window.dispatchEvent(new Event('lng-mixer'))}>Motion settings</button>:<button type="button" onClick={()=>bump(n=>n+1)}>↻ Replay</button>}
       </div>
     </div>
   </div>
   <p className="fx-help">For your Sequencer packs, press <b>Shift + X</b> in Foundry. {group==='Director'?'As GM, choose GM only to play an effect for the whole scene.':'Select your token and optionally target another. Choose an effect, preview it, then press Play on scene.'}</p>
 </section>
}
