import React from 'react'
import {start,traits} from '../../foundry-system/ledger.mjs'
import {methods,budget,allocation,higher,rollScores} from '../services/intake.mjs'

export function Characteristics({d,patch}){
 const {scores,method='buy',dice}=d
 const {left}=allocation(d)
 function switchTo(next){
  if(method===next)return
  const previous={...d.scoreSets,[method]:scores}
  patch({method:next,scoreSets:previous,scores:previous[next]||(next==='manual'?scores:{...start})})
 }
 const preferred={Investigator:'INT · EDU',Medium:'POW · INT',Enforcer:'STR · CON',Scholar:'EDU · INT',Physician:'EDU · DEX',Scout:'DEX · CON'}
 const purpose={str:'Carry weight & close combat',con:'Health & endurance',siz:'Health & build',dex:'Initiative & base Dodge',app:'Presence & first impressions',int:'Reasoning & connections',pow:'Focus & resistance',edu:'Training & knowledge',luck:'Chance & fortune'}
 // A temporarily empty field still needs its minimum point.
 const limit=k=>method==='buy'?Math.min(99,budget-Object.entries(scores)
  .reduce((used,[key,v])=>used+(k===key?0:Math.max(1,Number(v)||1)),0)):99
 function set(k,n){
  if(n!=='')n=Math.max(1,Math.min(limit(k),Math.trunc(n)))
  patch({scores:{...scores,[k]:n}})
 }
 return <section className="allocation">
  <div className="choice-line" role="group" aria-label="Score method">{Object.entries(methods).map(([id,name])=>
   <button key={id} type="button" onClick={()=>switchTo(id)} aria-pressed={method===id}>{name}</button>)}</div>
  <div className="stat-note">{method==='buy'?<>
    <div className="pool"><strong aria-live="polite">{budget-left} / {budget} allocated　·　{left} left</strong><progress value={budget-left} max={budget}/></div>
    <span>Spend one point per level, 1–99 per score. Lower a score to free points. {d.type==='agent'&&<>Suggested for {d.job} · <b>{preferred[d.job]}</b></>}</span></>:
   method==='manual'?<span>Enter nine agreed scores from 1 to 99. The point budget does not apply.</span>:
   <><button className="gold" onClick={()=>patch(rollScores())}>{dice?'Roll again':'Roll all nine'}</button><span>Roll 3d6 × 5 for each score. Size, Intelligence and Education use (2d6 + 6) × 5.</span></>}</div>
  <div className="score-cards">{Object.entries(traits).map(([k,label])=>
   <div className="trait-card" key={k}><label htmlFor={'trait-'+k}><b>{k.toUpperCase()}</b>{label}</label>
   {method==='rolled'?<div className="dice-audit"><span>{dice?.[k]?'('+dice[k].join(' + ')+(higher(k)?' + 6':'')+') × 5':'Awaiting roll'}</span><strong>{dice?scores[k]:'—'}</strong></div>:
    <div className="stat-edit"><button aria-label={'Decrease '+label} disabled={scores[k]<=1} onClick={()=>set(k,scores[k]-1)}>−</button>
     <input id={'trait-'+k} type="number" min="1" max={limit(k)} value={scores[k]} onBlur={()=>{if(scores[k]==='')set(k,1)}} onChange={e=>set(k,e.target.value===''?'':+e.target.value)}/>
     <button aria-label={'Increase '+label} disabled={scores[k]>=limit(k)} onClick={()=>set(k,Number(scores[k])+1)}>+</button></div>}
    <span className="trait-use">{purpose[k]}</span>
   </div>)}</div>
  {method==='buy'&&<button onClick={()=>patch({scores:Object.fromEntries(Object.keys(start).map(k=>[k,1]))})}>Allocate from minimum</button>}
  {method!=='rolled'&&<button onClick={()=>patch({scores:{...start}})}>Restore defaults</button>}
 </section>
}
