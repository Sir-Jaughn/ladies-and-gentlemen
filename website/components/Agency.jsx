import {DraftLink,ImportButton} from './Intake.jsx'
import {branches,fold} from '../../foundry-system/branches.mjs'
import {Seal} from './Papers.jsx'
import {serial} from './Service.jsx'
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ListeningRoom} from './ListeningRoom.jsx'
import {Mark} from './Mark.jsx'
import {roles} from '../../foundry-system/rules.mjs'
import {image} from '../services/database.js'
import {artFile,pages} from '../pages/Library.jsx'

const primary=['home','dashboard','characters','journal','rules','compendium','map']
const sections=[
  ['Agent desk',['dashboard','characters','create','journal','notebook']],
  ['Field library',['rules','compendium','map','archive']],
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
      <div className="menu-heading"><img className="monogram" width="54" src={import.meta.env.BASE_URL+'art/monogram.svg'} alt=""/><h2 id="directory-title">Agency directory</h2>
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
        <a href="#dashboard">Practice a D100 check</a>
        <a href="#rules/guide">Play guide</a>
        <a href="#rules/guide/transfer">Transfer to Foundry</a>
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
      <a className="brand" href="#home" aria-label="Ladies & Gentlemen home"><img className="monogram" src={import.meta.env.BASE_URL+'art/monogram.svg'} alt=""/><span>Ladies <i>&amp;</i> Gentlemen</span></a>
      <nav aria-label="Main">
        {primary.map(k=><a key={k} href={'#'+k} aria-current={current===k?'page':undefined}>{pages[k]}</a>)}
        {nav.includes('admin')&&<a href="#admin" aria-current={current==='admin'?'page':undefined}>Admin</a>}
      </nav>
      <button className="menu" aria-label="Explore" aria-haspopup="dialog" aria-expanded={menu} onClick={()=>toggle(true)}>
        <Mark name="menu"/><span>Explore</span><Mark name="down"/>
      </button>
      <button className="searchbutton" title="Search · Ctrl K" aria-label="Search" onClick={search}><Mark name="lens"/></button>
      <a className="account" href="#login"><Mark name="key"/>{uid?'Account':'Sign in'}</a>
      <ListeningRoom page={page}/>
    </header>
    {menu&&<Directory nav={nav} close={()=>toggle(false)}/>}
  </>
}

const offices=new Map(branches.map(b=>[b.code,b.city+' '+b.country]))
export function Register({roster,uid,run,open,refresh,exportFile,shelfPosition}){
  const [query,setQuery]=useState(()=>shelfPosition.current&&shelfPosition.current.uid===uid?shelfPosition.current.query:'')
  const shelf=useRef(null)
  useLayoutEffect(()=>{
    const last=shelfPosition.current
    shelfPosition.current=null
    if(!last||last.uid!==uid)return
    const file=Array.from(shelf.current?.querySelectorAll('.file-cover')||[]).find(b=>b.dataset.file===String(last.id))
    if(file){
      file.focus({preventScroll:true})
      window.scrollTo({top:last.y,behavior:'instant'})
      file.scrollIntoView({block:'nearest',behavior:'instant'})
    }
  },[])
  const term=fold(query.trim())
  const matches=roster.filter(({sheet:{name,system:s,type}})=>!term||fold([name,s.calling,roles[type],s.group,s.bio?.location,s.bio?.branch,offices.get(s.bio?.branch)].join(' ')).includes(term))
  return <section className="register" aria-label="Dossiers">
    <div className="register-tools">
      <div className="register-location">
        <small>{uid?'Cloud storage':'Local storage'} · {roster.length} {roster.length===1?'dossier':'dossiers'}</small>
        <p>{uid?'Choose a dossier to edit or export for Foundry.':'Saved in this browser. Export your local copies before signing in.'}</p>
      </div>
      <div className="register-buttons">
        <a className="btn gold" href="#create"><Mark name="quill"/>Create an Agent</a>
        <a className="btn" href="#journal"><Mark name="quill"/>My journals</a>
        <ImportButton {...{roster,uid,open,run}}/>
        <button className="reload" title="Refresh dossiers" aria-label="Refresh dossiers" onClick={()=>run(()=>refresh())}><Mark name="refresh"/></button>
      </div>
    </div>
    <DraftLink uid={uid}/>
    {roster.length>0?<>
      <label className="filter-shelf"><Mark name="lens"/><input type="search" aria-label="Find a dossier" placeholder="Find by name, class or branch" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {matches.length===0&&<p role="status">No matching dossiers. <button onClick={()=>setQuery('')}>Clear search</button></p>}
      <div className="register-shelf" ref={shelf}>
        {matches.map(x=>{
          const {sheet:c}=x
          return <article key={x.id} className="agent-file">
            <button className="file-cover" data-file={x.id} aria-label={'Select dossier for '+c.name} onClick={()=>run(()=>{
              shelfPosition.current={uid,query,id:x.id,y:window.scrollY}
              open(x)
            })}>
              <span className="folder-tab">File {serial(c)}</span>
              <span className="shelf-brand">Ladies &amp; Gentlemen</span>
              <img src={image(c.img)||artFile(0)} alt=""/>
              <span className="shelf-identity"><small>{roles[c.type]||c.type}{c.type==='agent'?' · '+c.system.calling:''}</small>
              <strong>{c.name}</strong><span>{c.system.bio?.location&&c.system.bio.location+' · '}{c.system.group||c.system.occupation||'Unassigned'}</span></span>
              <span className="shelf-stamp"><b>Personnel / Private</b><Seal c={c}/></span>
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
