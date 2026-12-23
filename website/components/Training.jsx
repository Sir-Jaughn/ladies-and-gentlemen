import React,{useRef,useState} from 'react'
import {catalog} from '../../foundry-system/ledger.mjs'
import {assignSkill,paths,training} from '../../foundry-system/library.mjs'
import '../styles/training.css'

const related={Investigation:'INT',Academic:'EDU',Social:'APP',Physical:'CON / DEX',Technical:'EDU',Melee:'STR',Ranged:'DEX',Tactical:'DEX',Supernatural:'POW'}
export function Training({plan,job,train,pin,patch}){
 const dialog=useRef(null),[slot,select]=useState(0),[query,search]=useState('')
 const recommended=paths[job][3],bonus=training[slot]
 const results=Object.entries(catalog)
  .filter(([,s])=>[s.name,s.category,s.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  .sort(([k,a],[j,b])=>Number(recommended.includes(j))-Number(recommended.includes(k))||a.name.localeCompare(b.name))
 function open(i){
  select(i)
  search('')
  dialog.current.showModal()
  dialog.current.querySelector('input').focus()
  dialog.current.querySelector('.choices').scrollTop=0
 }
 return <section className="training">
  <div className="bar"><p role="status"><strong>{70-plan.remaining} / 70 points · {plan.remaining} left</strong> · Choose five different skills. ★ marks a {job} recommendation.</p>
   <button onClick={()=>patch({train:[...recommended]})}>Use recommended training</button></div>
  <p>Base + training gives your permanent rating. The calling suggests skills. Background and related traits add no automatic bonus. Apply situational gear at the table. <a href="#rules/8" target="_blank">Try a D100 example ↗</a></p>
  {plan.slots.map(({key,skill,bonus,targets},i)=><div className="training-row" key={i}>
   <strong className="bonus">+{bonus}</strong>
   <div><b>{recommended.includes(key)&&'★ '}{skill?.name||'Choose a skill'}</b> {skill&&<span>· {related[skill.category]} · Base {skill.base}% + {bonus} = {skill.base+bonus}%</span>}
    <div>{skill?.description||'Each bonus needs its own skill.'}</div></div>
   <div className="thresholds">{['Regular','Hard','Extreme'].map((n,j)=><div key={n}>{n}<b>{targets?targets[j]+'%':'—'}</b></div>)}</div>
   <button aria-label={'Change '+(skill?.name||'skill '+(i+1))} onClick={()=>open(i)}>Change</button>
  </div>)}
  <label className="pin-training"><input type="checkbox" checked={pin} onChange={e=>patch({pin:e.target.checked})}/>Pin these skills to Favorites on the sheet and Foundry dashboard</label>
  <dialog ref={dialog} aria-labelledby="training-title">
   <div className="bar"><h3 id="training-title">Choose a skill · +{bonus}</h3><button onClick={()=>dialog.current.close()}>Close</button></div>
   <input type="search" aria-label="Find a skill" placeholder="Search by name, category or use" value={query} onChange={e=>{search(e.target.value);dialog.current.querySelector('.choices').scrollTop=0}}/>
   <div className="choices">
    {!results.length&&<p>No matching skills. Try a shorter word.</p>}
    {results.map(([k,skill])=>{
     const next=assignSkill(train,slot,k),same=train[slot]===k
     return <button key={k} disabled={same||next===train} onClick={()=>{patch({train:next});dialog.current.close()}}>
      <span><b>{recommended.includes(k)&&'★ '}{skill.name}</b> · {skill.category}<span>{skill.description}</span></span>
      <strong>{same?'Selected':next===train?'Above 99%':(train.includes(k)?'Swap · ':'')+(skill.base+bonus)+'%'}</strong>
     </button>
    })}
   </div>
  </dialog>
 </section>
}
