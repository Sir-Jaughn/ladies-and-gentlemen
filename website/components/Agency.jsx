import {Badge,serial} from './Service.jsx'
import React,{useEffect,useRef,useState} from 'react'
import {Mark} from './Mark.jsx'
import {fold} from '../../foundry-system/branches.mjs'
import {roles} from '../../foundry-system/rules.mjs'
import {image} from '../services/database.js'
import {artFile,Clock,pages} from '../pages/Library.jsx'

const primary=['characters','rules','compendium','map']
const sections=[
  ['Agent desk',['dashboard','characters','create','journal']],
  ['Field library',['rules','compendium','map','bestiary','archive']],
  ['Cases',['case','evidence','gm','admin']],
  ['At the table',['downloads','bulletin','news']]
]
function Directory({nav,close}){
  const dialog=useRef(null)
  useEffect(()=>{
    const host=dialog.current
    host.showModal()
    return ()=>host.close()
  },[])
  return <dialog className="directory-menu" aria-labelledby="directory-title" ref={dialog}
    onCancel={close} onClick={e=>{if(e.target===dialog.current||e.target.closest('a'))close()}}>
    <div>
      <div className="menu-heading"><Clock/><h2 id="directory-title">Agency directory</h2>
        <button type="button" aria-label="Close menu" onClick={close}><Mark name="close"/></button>
      </div>
      <div className="directory-links">
        {sections.map(([title,items])=><div key={title}>
          <h3>{title}</h3>
          {items.filter(k=>nav.includes(k)).map(k=><a key={k} href={'#'+k}>{pages[k]}</a>)}
        </div>)}
      </div>
      <div className="menu-links">
        <a href="#compendium/Callings">Compare classes</a>
        <a href="#rules/8">Practice a D100 check</a>
        <a href="#rules/23">Transfer to Foundry</a>
      </div>
    </div>
  </dialog>
}

export function Masthead({page,uid,nav,menu,toggle,search}){
  const current=['create','sheet'].includes(page)?'characters':page
  useEffect(()=>{
    document.title=page==='home'?'Ladies & Gentlemen · The Blackwood Register':pages[page]+' · Ladies & Gentlemen'
  },[page])
  return <>
    <a className="skip-main" href="#content" onClick={e=>{
      e.preventDefault()
      document.querySelector('main')?.focus()
    }}>Skip to content</a>
    <header className="masthead">
      <a className="brand" href="#home" aria-label="Ladies & Gentlemen home"><Clock/><span>Ladies <i>&amp;</i> Gentlemen</span></a>
      <nav aria-label="Main">
        {primary.map(k=><a key={k} href={'#'+k} aria-current={current===k?'page':undefined}>{pages[k]}</a>)}
      </nav>
      <button className="menu" aria-label="Explore" aria-haspopup="dialog" aria-expanded={menu} onClick={()=>toggle(true)}>
        <Mark name="menu"/><span>Explore</span><Mark name="down"/>
      </button>
      <button className="searchbutton" title="Search · Ctrl K" aria-label="Search" onClick={search}><Mark name="lens"/></button>
      <a className="account" href="#login"><Mark name="key"/>{uid?'Account':'Sign in'}</a>
    </header>
    {menu&&<Directory nav={nav} close={()=>toggle(false)}/>}
  </>
}

export function Register({roster,uid,run,open,refresh,importFile,exportFile}){
  const input=useRef(null)
  const [query,setQuery]=useState('')
  const term=fold(query.trim())
  const matches=roster.filter(({sheet:{name,system:s,type}})=>!term||fold([name,s.calling,roles[type],s.group,s.bio?.branch].join(' ')).includes(term))
  return <section className="register" aria-label="Dossiers">
    <div className="register-tools">
      <div className="register-location">
        <small>{uid?'Cloud storage':'Local storage'} · {roster.length} {roster.length===1?'dossier':'dossiers'}</small>
        <p>{uid?'Choose a dossier to edit or export for Foundry.':'Saved in this browser. Export your local copies before signing in.'}</p>
      </div>
      <div className="register-buttons">
        <a className="btn gold" href="#create"><Mark name="quill"/>Create an Agent</a>
        <button onClick={()=>input.current.click()}><Mark name="import"/>Import JSON</button>
        <input hidden type="file" ref={input} aria-label="Import a dossier" accept=".json" onChange={e=>{
          const f=e.target.files[0];e.target.value='';if(f)run(()=>importFile(f))
        }}/>
        <button className="reload" title="Refresh dossiers" aria-label="Refresh dossiers" onClick={()=>run(()=>refresh())}><Mark name="refresh"/></button>
      </div>
    </div>
    {roster.length>0?<>
      <label className="filter-shelf"><Mark name="lens"/><input type="search" aria-label="Find a dossier" placeholder="Find by name, class or branch" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {matches.length===0&&<p role="status">No matching dossiers. <button onClick={()=>setQuery('')}>Clear search</button></p>}
      <div className="register-shelf">
        {matches.map(x=>{
          const {sheet:c}=x
          return <article key={x.id} className="agent-file">
            <div className="folder-tab">File {serial(c)}</div>
            <button className="file-cover" onClick={()=>run(()=>open(x))}>
              <img src={image(c.img)||artFile(0)} alt=""/>
              <span><small>{roles[c.type]||c.type}{c.type==='agent'?' · '+c.system.calling:''}</small>
              <strong>{c.name}</strong><span>{c.system.group||c.system.occupation||'Unassigned'}</span></span>
              <Badge c={c}/>
            </button>
            <div className="file-foot"><span>Revision {x.version}</span>
              <button aria-label={'Export '+c.name+' as JSON'} onClick={()=>run(()=>exportFile(c))}><Mark name="export"/>Export JSON</button>
            </div>
          </article>
        })}
      </div>
    </>:<div className="empty-register">
      <Mark name="folder"/><h2>Open your first dossier</h2>
      <p>Choose a calling and train five skills, or import a JSON file from Foundry.</p>
      <a href="#compendium/Callings">Compare the six classes <Mark name="arrow"/></a>
    </div>}
  </section>
}
