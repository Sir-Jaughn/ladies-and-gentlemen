import React,{useState} from 'react'
import {chapters,tables} from '../../foundry-system/book.mjs'
import {catalog} from '../../foundry-system/ledger.mjs'
import {powers} from '../../foundry-system/rules.mjs'
import {site,repo} from '../services/database.js'
export const pages={home:'Home',dashboard:'Dashboard',characters:'My Characters',create:'Character Creation',sheet:'Character Sheet',rules:'Rulebook',compendium:'Compendium',bestiary:'Bestiary',case:'Case Files',evidence:'Evidence Board',archive:'World Archive',journal:'Journal',roll:'Dice Roller',gm:'GM Panel',admin:'Admin Panel',downloads:'Downloads',news:'Patch Notes',login:'Account'}
export const artFile=n=>import.meta.env.BASE_URL+'art/portrait-'+n+'.png'
export function Clock(){return <svg className="clock" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="38"/>{Array.from({length:60},(_,i)=><path key={i} transform={'rotate('+i*6+' 50 50)'} d={i%5?'M50 14V17':'M50 12V22'} strokeWidth={i%5?1:2}/>)}<path d="M50 8L55 46L74 36L53 52L50 70L47 53L36 56L46 46Z" fill="currentColor"/><path d="M50 0L55 7L50 13L45 7Z M0 50L7 45L13 50L7 55Z M50 100L45 93L50 87L55 93Z M100 50L93 55L87 50L93 45Z" fill="currentColor"/></svg>}
export function Home({announcements}){
 return <><section className="hero"><div><div className="eyebrow"><span/> Blackwood · October 1932</div><h1>Ladies <i>&amp;</i><br/>Gentlemen</h1><p>At midnight, the foyer clock struck thirteen.<br/>By the last chime, a guest had vanished.</p><div className="bar"><a className="gold btn" href="#dashboard">Enter the agency <b>→</b></a><a className="btn" href="#rules">Read the rules</a></div></div></section>
 <div className="triptych">{[['01','The dossier','Create an Agent','create'],['02','The investigation','Open case files','case'],['03','The table','Install for Foundry','downloads']].map(([n,x,t,p])=><a href={'#'+p} key={p}><em>{n}</em><span><small>{x}</small>{t}</span><b>↗</b></a>)}</div>
 <section className="wrap"><div className="welcome"><div><small>The Thirteenth Chime</small><h2>A room for the living.<br/>A register for the lost.</h2><p>Follow the trail from the grand foyer to the carriage drive in an original D100 investigation. Read a witness, lift a key through the Veil, or risk a close exchange with whatever came down the stairs.</p><a href="#archive">Explore Blackwood →</a></div><video src={import.meta.env.BASE_URL+'wordmark.webm'} muted loop playsInline autoPlay aria-label="Ladies and Gentlemen"/></div>{announcements}</section></>
}
export function Reference({page}){
 const [q,Q]=useState('')
 const library={
 rules:chapters,
 compendium:[['Service revolver','Firearms · 1d8 · 30 ft · 6 loaded / 18 reserve'],['Pearl-handled knife','Fighting · 1d4+1 · 5 ft'],['Heavy revolver','Firearms · 1d10 · 30 ft'],['Unarmed','Fighting · 1d4 · 5 ft'],['Flashbulb','Gear · One use. Documents a manifestation.'],['Field dressing','Gear · One use. Attempt First Aid within reach.'],...Object.values(powers).map(p=>[p.name,p.desc,[p.cost+' Focus',p.distance,p.duration,p.target,p.damage,p.critical,p.backlash].filter(Boolean).join(' · ')]),...Object.values(catalog).map(v=>[v.name,v.category+' · '+v.base+'% · '+v.description])],
 bestiary:[['The Hollow','Entity · The staircase keeps the impression of a guest who never signed out. At the last stroke of midnight, listen for a second heartbeat.'],['Night Hound','Monster · A dark muzzle breaks the surface of the mist. Watch the reflections in the fountain before crossing the drive.']],
 archive:[['Blackwood','The private line to town has been disconnected for twenty years. On wet nights the receiver still rings.'],['Ladies & Gentlemen','Established in 1932, the inn offers meals, shelter and confidential assistance to guests with inexplicable problems.'],['The Agency','Agents keep their trade and travel under their own names. A stopped watch is the only credential the night staff will ask to see.'],['The Veil','Supernatural traces persist in objects long after their owners are gone. Mediums risk their own memories to read them.']],
 case:[['The Thirteenth Chime','Starter case · Locate a vanished guest. Begin at the foyer clock. Find a witness, identify what changed at midnight and return the guest before the next chime.']],
 news:[['0.3.0 · The Blackwood Register','Linked artwork, nine traits, expanded skills, injuries, confidential GM checks, a 30-chapter manual and a companion portal. Existing resources remain unchanged on load.'],['0.2.0 · The exchange','Quick and Tactical attacks, rapid pairs, counters and GM resolution.'],['0.1.0 · Opening night','The inn, starter case, four actor types, Medium gifts and a movable dashboard.']]}
 if(page==='downloads')return <div className="panel"><h2>Foundry VTT 14</h2><p>Open Setup → Game Systems → Install System. Paste this manifest URL.</p><input readOnly onFocus={e=>e.target.select()} value={site+'system.json'}/><div className="bar"><a className="btn gold" href={site+'ladies-and-gentlemen.zip'}>Download ZIP · 0.3.0</a><a className="btn" href={site+'system.json'}>system.json</a></div><p>For a manual installation, extract the ZIP into Data/systems/ladies-and-gentlemen. Back up your world first.</p><div className="bar">{['Player','GM','Installation','Migration','Verification'].map(n=><a key={n} href={repo+'/blob/main/documentation/'+n+'.md'}>{n} guide ↗</a>)}</div><a href={repo}>Source on GitHub ↗</a></div>
 const entries=library[page]
 if(!entries)return null
 const rules=page==='rules'
 return <div className="panel"><input type="search" placeholder={'Search '+pages[page].toLowerCase()} value={q} onChange={e=>Q(e.target.value)}/><div className={rules?'chapters':''}>{entries.map(([title,...lines],i)=>{
 if(![title,...lines].join(' ').toLowerCase().includes(q.toLowerCase()))return null
 return <details key={i} open={!!q||entries.length<8||i===0}><summary>{rules&&<em>{String(i+1).padStart(2,'0')} </em>}{title}</summary>{page==='bestiary'&&<img className="avatar" src={artFile(i+4)} alt=""/>}{lines.map((v,j)=><p key={j}>{v}</p>)}{rules&&i===29&&tables.map(([labels,...rows],j)=><table key={j}><thead><tr>{labels.map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{rows.map((r,n)=><tr key={n}>{r.map((v,z)=><td key={z}>{v}</td>)}</tr>)}</tbody></table>)}</details>
 })}</div></div>
}

