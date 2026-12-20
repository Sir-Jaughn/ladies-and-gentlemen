import React,{useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {catalog,thresholds} from '../../foundry-system/ledger.mjs'
import {practiceRoll,practiceSkills} from '../services/desk.mjs'
import {Mark} from './Mark.jsx'

const difficulty=[['Regular',1],['Hard',2],['Extreme',5]]
const pad=n=>String(n).padStart(2,'0')
const labels=['2 penalty','1 penalty','Normal','1 bonus','2 bonus']

// Each division is one percentile. The green arc is the current success range.
function Dial({target,result}){
  const angle=result?result.n*3.6:target*3.6
  return <div className={'percentile'+(result?result.success?' passed':' failed':'')} aria-hidden="true">
    <svg viewBox="0 0 200 200" fill="none">
      <circle cx="100" cy="100" r="96" stroke="#825f32" strokeWidth="5"/>
      <circle cx="100" cy="100" r="97" stroke="#edd190"/>
      <circle cx="100" cy="100" r="93" stroke="#efc17a"/>
      <circle cx="100" cy="100" r="87" pathLength="100" transform="rotate(-90 100 100)" stroke="#87d1b2"
        strokeDasharray={target+' 100'} strokeWidth="5"/>
      {Array.from({length:100},(_,i)=><path key={i} transform={'rotate('+i*3.6+' 100 100)'}
        stroke={i%5?'#967847':'#f3d395'} strokeWidth={i%5?1:2} d={'M100 17V'+(i%5?21:i%10?25:29)}/>)}
      <circle cx="100" cy="100" r="67" stroke="#a58855"/>
      <circle cx="100" cy="100" r="63" stroke="#a5885566"/>
      <path d="M55 100H65M135 100H145M94 52H106M94 148H106" stroke="#ca975a"/>
      <path className="result-hand" style={{transform:'rotate('+angle+'deg)'}} d="M100 7 106 23 100 36 94 23Z" stroke="#ffe7a5" fill="#bd692e"/>
    </svg>
    <div><span>{result?'Roll':'Target'}</span><b>{result?pad(result.n):target+'%'}</b></div>
  </div>
}

export function Practice({stats,all,skill,changeSkill,close}){
  const [level,setLevel]=useState(0),[mod,setMod]=useState(0)
  const [rolls,log]=useState([])
  const [last,record]=useState(null)
  useEffect(()=>record(null),[skill,level,mod])
  const [name,rating]=stats[skill]
  const targets=thresholds(rating),target=targets[level]
  const result=last?.skill===skill&&last.level===level&&last.mod===mod&&last.rating===rating?last:null
  function roll(){
    const check={...practiceRoll(rating,difficulty[level][1],mod),skill,name,rating,level,mod}
    record(check)
    log(old=>[check,...old].slice(0,8))
  }
  return <section className="practice-tray" aria-labelledby="tray-name">
    <div className="practice-title"><small>Practice only</small>{close?<button className="close-tray" onClick={close} aria-label="Close practice"><Mark name="close"/></button>:<a href="#rules/8">How to roll <Mark name="arrow"/></a>}</div>
    <h2 id="tray-name">D100 skill check</h2>
    <div className="tray-picker">
      <label>Skill<select aria-label="Practice skill" value={skill} onChange={e=>changeSkill(e.target.value)}>
        {all.map(k=><option value={k} key={k}>{stats[k][0]} · {stats[k][1]}%</option>)}
      </select></label>
      <label>Tens dice<select aria-label="Tens dice" value={mod} onChange={e=>setMod(+e.target.value)}>
        {labels.map((label,i)=><option key={i} value={i-2}>{label}</option>)}
      </select></label>
    </div>
    <div className="challenge" role="group" aria-label="Difficulty">
      {difficulty.map(([title],i)=><button key={title} aria-pressed={i===level} onClick={()=>setLevel(i)}>{title} <b>{targets[i]}%</b></button>)}
    </div>
    <div className="dial-row">
      <Dial target={target} result={result}/>
      <div className="check-out">
        <div role="status" aria-atomic="true">
          {target===0?<><strong>Out of reach</strong><p>This target rounds down to zero. Try a lower difficulty.</p></>:result?<><strong className={result.success?'hit':'miss'}>{result.label}</strong>
            <p>Rolled <b>{pad(result.n)}</b> against {target}%.</p>
            {mod!==0&&<p className="candidates">{mod>0?'Lowest':'Highest'} of {result.candidates.map(pad).join(' · ')}</p>}</>:
            <><strong>Roll {target} or less</strong>
              <p>{mod===0?'A roll of 100 is a fumble.':mod>0?'Keep the lowest result. The ones die stays the same.':'Keep the highest result. The ones die stays the same.'}</p></>}
        </div>
        <button className="gold roll-check" disabled={!target} onClick={roll}><Mark name="dice"/>Roll D100</button>
      </div>
    </div>
    <div className="check-notes">
      <b>{name}</b> · {catalog[skill]?.description||(['str','con','dex','san'].includes(skill)?'Rehearse this check here. Foundry handles the actual relic action.':'Custom skill from your dossier.')}
    </div>
    <details className="roll-history">
      <summary>Recent rolls{rolls.length?' · '+rolls.length:''}</summary>
      <p>The last eight rolls stay here until you leave this tray. Practice never spends resources or changes your sheet.</p>
      {rolls.length>0&&<><ol>{rolls.map((r,i)=><li key={i}><b>{pad(r.n)}</b><span>{r.name} · {difficulty[r.level][0]} {r.target}%{r.mod?' · '+labels[r.mod+2]:''}</span><span>{r.label}</span></li>)}</ol>
      <button onClick={()=>{log([]);record(null)}}>Clear rolls</button></>}
    </details>
  </section>
}

export function PracticeDialog({c,start,close}){
  const dialog=useRef(null)
  const {stats,all,picks}=practiceSkills(c)
  if(['str','con','dex','san'].includes(start))all.unshift(start)
 const [skill,changeSkill]=useState(all.includes(start)?start:picks[0])
  useEffect(()=>{
    const node=dialog.current
    node.showModal()
    return ()=>node.close()
  },[])
  return createPortal(<dialog className="desk-tray quick-check" aria-label="Practice a skill" ref={dialog} onCancel={close}
    onClick={e=>{if(e.target===dialog.current)close()}}>
    <Practice {...{stats,all,skill,changeSkill,close}}/>
  </dialog>,document.body)
}
