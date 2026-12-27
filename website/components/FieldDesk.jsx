import React,{useRef,useState} from 'react'
import {Practice} from './Practice.jsx'
import {trackNames} from '../../foundry-system/ledger.mjs'
import {calls,paths,talentFor} from '../../foundry-system/library.mjs'
import {roles} from '../../foundry-system/rules.mjs'
import {zones,designations} from '../../foundry-system/zones.mjs'
import {image} from '../services/database.js'
import {activeFile,remember,practiceSkills,example,branchFor} from '../services/desk.mjs'
import {DraftLink,ImportButton} from './Intake.jsx'
import {Mark} from './Mark.jsx'
import {serial} from './Service.jsx'

function Assignment({c}){
  const b=branchFor(c)
  if(!b)return null
  const sites=zones.filter(z=>z.office===b.code)
  return <div className="station-line">
    <a href={'#map/'+b.code}><Mark name="Branches"/>{b.city} · {b.country}</a>
    {sites.map(zone=><a key={zone.key} href={'#map/'+zone.key}><Mark name={zone.kind==='safe'?'Sanctuary':'Warning'}/>{zone.name} · {designations[zone.kind].label}</a>)}
  </div>
}

function DeskBook({file,choice,onPick,own,open,run,exportFile}){
  const c=file?.sheet||example(choice),s=c.system
  const {stats,all,pinned,picks}=practiceSkills(c)
  const [expanded,expand]=useState(false)
  const [selected,select]=useState('')
  const skill=all.includes(selected)?selected:picks[0]
  const tray=useRef(null)
  const talent=talentFor(c)
  const portrait=import.meta.env.BASE_URL+'art/portrait-'+(file?0:paths[choice][5])+'.png'
  function pickSkill(k){
    select(k)
    if(matchMedia('(max-width:900px)').matches){
      tray.current.scrollIntoView({block:'start'})
      tray.current.querySelector('select')?.focus({preventScroll:true})
    }
  }
  return <div className="desk-book">
    <section className="desk-feature" aria-label={file?'Dossier details':'Practice dossier'}>
      <div className="desk-ribbon">
        <small>{file?'Active dossier':'Sample dossier'}</small>
        {file&&own.length===1?<span>No. {serial(c)}</span>:
          <select aria-label={file?'Active dossier':'Sample class'} value={file?.id||choice} onChange={e=>onPick(e.target.value)}>
            {file?own.map(r=><option value={r.id} key={r.id}>{r.sheet.name}</option>):
              calls.map(n=><option key={n}>{n}</option>)}
          </select>}
      </div>
      <div className="desk-person">
        <img alt="" src={image(c.img)||portrait} onError={e=>{e.target.onerror=null;if(e.target.getAttribute('src')!==portrait)e.target.src=portrait}}/>
        <div>
          <small>{file?roles[c.type]+(c.type==='agent'?' · '+s.calling:''):'Try a class'}</small>
          <h2>{file?c.name:choice}</h2>
          {file?<Assignment c={c}/>:<p>{paths[choice][2]}</p>}
          {talent&&<a className="desk-talent" href={'#compendium/Abilities/'+s.calling}>{talent.name} <Mark name="arrow"/></a>}
        </div>
      </div>
      <div className="desk-vitals">
        {Object.entries(trackNames).map(([key,label])=><div key={key}>
          <span>{label}</span><b>{s[key].value} <i>/ {s[key].max}</i></b>
          <div aria-hidden="true"><div style={{width:(100*s[key].value/s[key].max)+'%'}}/></div>
        </div>)}
      </div>
      <div className="desk-actions">
        {file?<><button className="gold" onClick={()=>run(()=>open(file))}><Mark name="folder"/>Open dossier</button>
          <a className="btn" href={'#journal/'+file.id}><Mark name="quill"/>Journals</a>
          <button onClick={()=>run(()=>exportFile(c))}><Mark name="export"/>Export JSON</button></>:
          <><a className="gold btn" href={'#create/'+choice}><Mark name="quill"/>Create {['Investigator','Enforcer'].includes(choice)?'an':'a'} {choice}</a>
          <a href="#compendium/Callings">All classes <Mark name="arrow"/></a></>}
      </div>
      <div className="skill-stubs">
        <div className="stub-title"><small>{pinned.length?'Pinned skills':file?'Practice shortcuts':'Recommended skills'}</small>
          <button onClick={()=>pickSkill(skill)}>Go to dice ↓</button></div>
        {(expanded?pinned:picks).map(k=><button key={k} onClick={()=>pickSkill(k)} aria-pressed={k===skill}>
          <Mark name="dice"/>{stats[k][0]}<b>{stats[k][1]}%</b><Mark name="arrow"/>
        </button>)}
        {pinned.length>picks.length&&<button className="show-pins" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?'Show fewer':'See all '+pinned.length+' pinned skills'}</button>}
      </div>
    </section>
    <div className="desk-tray" ref={tray}><Practice {...{stats,all,skill}} changeSkill={select}/></div>
  </div>
}

export function FieldDesk({roster,open,user,run,exportFile}){
  const uid=user?.id
  const {own,file}=activeFile(uid,roster)
  const [pick,choose]=useState('')
  const [sampling,sample]=useState(false)
  const active=own.find(r=>r.id===pick)||file
  const choice=calls.includes(pick)?pick:calls[0]
  const links=[['map/zones','Zone register','Branches'],['rules/guide','Play guide','Book'],['rules','Field manual','Book'],['case','Case files','folder'],['evidence','Evidence board','quill']]
  function onPick(value){
    if(active&&!sampling)remember(uid,own.find(r=>r.id===value))
    choose(value)
  }
  return <div className="field-desk">
    <DraftLink uid={uid}/>
    <div className="desk-tools">
      <p>{active&&!sampling?(uid?'Cloud roster':'Saved in this browser')+' · '+own.length+(own.length===1?' dossier':' dossiers'):
        'Try a skill check with any class, or bring your own Agent.'}</p>
      <div>
        {active&&<button className="desk-mode" onClick={()=>sample(!sampling)}>{sampling?'My Agent':'Try a class'}</button>}
        <ImportButton {...{roster,uid,open,run}}/>
        <a href="#create" className="btn"><Mark name="plus"/>Create an Agent</a>
      </div>
    </div>
    <DeskBook key={sampling?choice:active?.id||choice} {...{choice,onPick,own,open,run,exportFile}} file={sampling?null:active}/>
    <div className="desk-index">
      {links.map(([k,n,g])=><a key={k} href={'#'+k}><Mark name={g}/>{n}<Mark name="arrow"/></a>)}
    </div>
  </div>
}
