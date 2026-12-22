import React,{useEffect,useRef,useState} from 'react'
import {character,trackNames} from '../../foundry-system/ledger.mjs'
import {roles} from '../../foundry-system/rules.mjs'
import {draftFor,steps,branchFor} from '../services/desk.mjs'
import {id} from '../services/database.js'
import {Mark} from './Mark.jsx'

export function DraftLink({uid}){
  const d=draftFor(uid)
  if(!d)return null
  return <a href="#create" className="resume-slip">
    <Mark name="quill"/><span><small>Draft on this device · {d.step+1} of {steps.length} · {steps[d.step]}</small>
    <strong>{d.name.trim()||'Unnamed '+(d.type==='agent'?d.job:roles[d.type]||'dossier')}</strong></span>
    <b>Resume draft <Mark name="arrow"/></b>
  </a>
}

export function ImportButton({roster,uid,open,run}){
  const input=useRef(null)
  const [sheet,setSheet]=useState(null)
  const [busy,setBusy]=useState(false)
  async function read(file){
    if(!file)return
    setBusy(true)
    try{
      if(file.size>6000000)throw Error('Choose a dossier smaller than 6 MB. Reduce the portrait or token size if needed.')
      let parsed
      try{parsed=JSON.parse(await file.text())}
      catch{throw Error('This file could not be read. Choose the JSON from Export JSON on a Ladies & Gentlemen sheet.')}
      setSheet(character(parsed))
    }finally{setBusy(false)}
  }
  const match=sheet&&roster.find(r=>r.sheet.uid===sheet.uid&&(!uid||r.owner===uid))
  function proceed(copy){
    const c=character(sheet)
    if(copy){
      c.uid=id()
      c.name=c.name.slice(0,90)+' · Copy'
      c.system.recordID=''
    }
    open({...(!copy&&match||{}),sheet:c},true)
    setSheet(null)
  }
  return <>
    <button type="button" disabled={busy} onClick={()=>input.current.click()}><Mark name="import"/>{busy?'Reading…':'Import JSON'}</button>
    <input hidden type="file" ref={input} aria-label="Import a dossier" accept=".json,application/json" onChange={e=>{
      const file=e.target.files[0]
      e.target.value=''
      if(file)run(()=>read(file))
    }}/>
    {sheet&&<ImportPreview sheet={sheet} match={match} close={()=>setSheet(null)} proceed={copy=>run(()=>proceed(copy))}/>}
  </>
}

function ImportPreview({sheet,match,close,proceed}){
  const ref=useRef(null)
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  const saved=match?.sheet
  const conflict=saved&&sheet.type!==saved.type
  const fields=[
    ['Name',c=>c.name],
    ['Role',c=>c.type==='agent'?c.system.calling:roles[c.type]],
    ['Branch',c=>branchFor(c)?.city||c.system.group||'Unassigned'],
    ...Object.entries(trackNames).map(([k,n])=>[n,c=>c.system[k].value+' / '+c.system[k].max]),
    ['Inventory',c=>c.items.length],
    ['Weapons',c=>c.items.filter(i=>i.type==='weapon').length],
    ['Marked skills',c=>Object.values(c.system.trained||{}).filter(Boolean).length],
    ['Custom abilities',c=>c.items.filter(i=>i.type==='power').length]
  ]
  return <dialog className="import-preview" ref={ref} aria-labelledby="incoming-title" onCancel={close}>
    <div className="review-top"><small>Foundry VTT · {roles[sheet.type]}</small><button onClick={close} aria-label="Close preview"><Mark name="close"/></button></div>
    <h2 id="incoming-title">Review import</h2>
    <p>{conflict?'This file belongs to a different type of character. You can keep it as a separate copy.':
      saved?'This ID matches a saved dossier. Open the changes to review the full sheet, or keep both copies.':
      'This is a new dossier. Check the details before opening it.'}</p>
    <table>
      <thead><tr><th>Summary</th>{saved&&<th>Saved · v{match.version}</th>}<th>Incoming</th></tr></thead>
      <tbody>{fields.map(([name,value])=><tr key={name}><th scope="row">{name}</th>{saved&&<td>{value(saved)}</td>}
        <td className={saved&&value(sheet)!==value(saved)?'changed':''}>{value(sheet)}</td></tr>)}</tbody>
    </table>
    {sheet.items.length>0&&<details><summary>Review incoming equipment</summary><ul>{sheet.items.map((i,n)=><li key={n}>{i.name}{i.type==='weapon'&&i.system.ammo>0?' · '+i.system.ammo+' loaded':''}</li>)}</ul></details>}
    <p>Nothing changes until you choose <b>Save sheet</b>.</p>
    <div className="review-buttons">
      {!conflict&&<button className="gold" onClick={()=>proceed(false)}>{saved?'Review changes':'Open dossier'}</button>}
      {saved&&<button onClick={()=>proceed(true)}>Open as a copy</button>}
      <button onClick={close}>Cancel</button>
    </div>
  </dialog>
}
