import React from 'react'
import {start,traits} from '../../foundry-system/ledger.mjs'
import {methods,budget,allocation,higher,rollScores} from '../services/intake.mjs'

export function Characteristics({d,patch}){
 const {scores,method='buy',dice}=d
 const {left,problem}=allocation(d)
 function switchTo(next){
  if(method===next)return
  const previous={...d.scoreSets,[method]:scores}
  patch({method:next,scoreSets:previous,scores:previous[next]||(next==='manual'?scores:{...start})})
 }
 function set(k,n){patch({scores:{...scores,[k]:n}})}
 return <section className="allocation">
  <div className="choice-line" role="group" aria-label="Score method">{Object.entries(methods).map(([id,name])=>
   <button key={id} type="button" onClick={()=>switchTo(id)} aria-pressed={method===id}>{name}</button>)}</div>
  <div className="stat-note">{method==='buy'?<>
    <strong aria-live="polite">{left} / {budget} left</strong><span>Move points between scores. Spend exactly {budget} points. Each score costs one point per level.</span></>:
   method==='manual'?<span>Enter nine agreed scores from 1 to 99. The point budget does not apply.</span>:
   <><button className="gold" onClick={()=>patch(rollScores())}>{dice?'Roll again':'Roll all nine'}</button><span>Roll 3d6 × 5 for each score. Size, Intelligence and Education use (2d6 + 6) × 5.</span></>}</div>
  <div className="score-cards">{Object.entries(traits).map(([k,label])=>
   <div className="trait-card" key={k}><label htmlFor={'trait-'+k}><b>{k.toUpperCase()}</b>{label}</label>
   {method==='rolled'?<div className="dice-audit"><span>{dice?.[k]?'('+dice[k].join(' + ')+(higher(k)?' + 6':'')+') × 5':'Awaiting roll'}</span><strong>{dice?scores[k]:'—'}</strong></div>:
    <div className="stat-edit"><button aria-label={'Decrease '+label} disabled={scores[k]<=1} onClick={()=>set(k,scores[k]-1)}>−</button>
     <input id={'trait-'+k} type="number" min="1" max="99" value={scores[k]} onChange={e=>set(k,e.target.value===''?'':+e.target.value)}/>
     <button aria-label={'Increase '+label} disabled={scores[k]>=99} onClick={()=>set(k,Number(scores[k])+1)}>+</button></div>}
   </div>)}</div>
  {problem&&<p role="status">{problem}</p>}
  {method!=='rolled'&&<button onClick={()=>patch({scores:{...start}})}>Restore defaults</button>}
 </section>
}
