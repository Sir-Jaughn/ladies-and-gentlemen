import React,{useId,useRef,useState} from 'react'
import {branches,byCode,fold,profile} from '../../foundry-system/branches.mjs'
import {zones,zoneSearch,designations} from '../../foundry-system/zones.mjs'
import {Mark} from './Mark.jsx'

const offices=branches.map(b=>{
  const file=profile(b),zone=zones.filter(z=>z.office===b.code)
  const names=[b.country,b.city,b.code,file.period,file.city,file.alias,b.house]
  return {b,zone,names:names.map(fold),query:fold([...names,...zone.map(zoneSearch)].join(' '))}
})
function zoneLink(zone){
  if(!zone)return null
  return <a key={zone.key} className={'branch-zone '+zone.kind} target="_blank" rel="noopener" href={'#map/'+zone.key}>
    <Mark name={zone.kind==='safe'?'Sanctuary':'Warning'}/>{zone.name} · {designations[zone.kind].label} ↗
  </a>
}

export function Branch({value,change}){
  const [query,search]=useState('')
  const [choosing,show]=useState(false)
  const input=useRef(null),opener=useRef(null),id=useId()
  const current=Object.hasOwn(byCode,value)?byCode[value]:null
  const term=fold(query)
  const rank=x=>x.names.includes(term)?0:x.names.some(n=>n.startsWith(term))?1:2
  const results=term?offices.filter(x=>x.query.includes(term)).sort((a,b)=>rank(a)-rank(b)):query.trim()?[]:offices
  function close(){
    show(false)
    search('')
    opener.current.focus()
  }
  function select(code){
    change(code)
    close()
  }
  function keys(e){
    if(e.key==='Escape'){e.preventDefault();close();return}
    const buttons=Array.from(e.currentTarget.querySelectorAll('.office-matches button'))
    if(!buttons.length)return
    const i=buttons.indexOf(e.target)
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      const next=e.key==='ArrowDown'?Math.min(i+1,buttons.length-1):i-1
      const target=buttons[next]||input.current
      target.focus()
    }else if(e.key==='Enter'&&e.target===input.current){
      e.preventDefault()
      buttons[0].click()
    }
  }
  return <div className="branch-field">
    <span id={id+'-name'}>Country &amp; branch</span>
    <button type="button" className="branch-pick" ref={opener} aria-expanded={choosing} aria-controls={choosing?id:undefined}
      aria-labelledby={id+'-name '+id+'-selection'} onClick={()=>choosing?close():show(true)}>
      <Mark name="Branches"/><span id={id+'-selection'}>{current?current.country+' · '+current.city:'Select a branch'}
      {current&&<small>{profile(current).alias}</small>}</span><Mark name="down"/>
    </button>
    {choosing?<div id={id} className="office-search" onKeyDown={keys}>
      <label>Find a country, city, branch or zone
        <input ref={input} type="search" autoFocus autoComplete="off" value={query}
          placeholder="Try Cebu, Elba or Latvia" onChange={e=>search(e.target.value)}/>
      </label>
      <span role="status">{results.length?results.length+' matching '+(results.length===1?'office':'offices'):'No match. Try a country or city.'}</span>
      <div className="office-matches" key={term}>
        {results.map(({b,zone})=><button type="button" key={b.code} aria-pressed={b.code===value} onClick={()=>select(b.code)}>
          <span>{b.country} · {b.city}{zone.map(z=><small key={z.key}>{z.name} · {designations[z.kind].label}</small>)}</span>
          <b>{b.code}</b>
        </button>)}
      </div>
      <div><button type="button" onClick={close}>Cancel</button>{current&&<button type="button" onClick={()=>select('')}>Clear assignment</button>}</div>
    </div>:zones.filter(z=>z.office===current?.code).map(zoneLink)}
  </div>
}
