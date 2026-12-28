import {CaseDesk} from '../components/CaseDesk.jsx'
import {Mark} from '../components/Mark.jsx'
import {useQuiet} from '../services/motion.js'
import {calls,paths,career,professions} from '../../foundry-system/library.mjs'
import {roles} from '../../foundry-system/rules.mjs'
import {catalog} from '../../foundry-system/ledger.mjs'
import manifest from '../../foundry-system/system.json'
import addon from '../../salon/module.json'
import {EffectPreview} from '../components/EffectPreview.jsx'
import portal from '../package.json'
export const version=portal.version
import React,{useState,useRef} from 'react'
import {Sound} from './Collection.jsx'
import {site,repo} from '../services/database.js'
export const pages={home:'Home',dashboard:'Dashboard',characters:'My Dossiers',journal:'Journal',notebook:'Loose page',map:'World Atlas',create:'Character Creation',sheet:'Character Sheet',rules:'Rulebook',compendium:'Compendium',bestiary:'Eldritch gods',case:'Case Files',evidence:'Evidence Board',archive:'World Archive',gm:'GM Panel',admin:'Admin Panel',downloads:'Downloads',bulletin:'Agency gazette',news:'Patch Notes',login:'Account'}
export const artFile=n=>import.meta.env.BASE_URL+'art/portrait-'+n+'.png'
export function Clock(){return <span className="lg-clock" aria-hidden="true"/>}
const numerals=['I','II','III','IV','V','VI']

function ClassGallery(){
  const [calling,choose]=useState(calls[0])
  const [title,,example,skills]=paths[calling]
  const [, ,talent,effect]=professions[calling]
  const {ratings}=career(calling)
  return <section className="callings" aria-labelledby="callings-heading">
    <div className="gallery-wrap">
      <div className="gallery-index">
        <small>Agent classes</small><h2 id="callings-heading">Choose a calling</h2>
        <div role="group" aria-label="Preview a class">
          {calls.map((name,i)=><button key={name} type="button" aria-pressed={calling===name} aria-controls="calling-preview" onClick={()=>choose(name)}>
            <span aria-hidden="true">{numerals[i]}</span>{name}<Mark name="arrow"/>
          </button>)}
        </div>
      </div>
      <div id="calling-preview" aria-live="polite" aria-atomic="true">
        <div className="calling-portrait"><img key={calling} src={artFile(paths[calling][5])} alt="" loading="lazy"/></div>
        <div className="calling-copy">
          <small>{title}</small><h3>{calling}</h3>
          <p>{example}</p>
          <p className="calling-talent"><a href={'#compendium/Abilities/'+calling}>{talent}</a> · {effect}</p>
          <div className="gallery-skills"><small>Recommended training</small>
            {skills.slice(0,2).map(k=><a key={k} href={'#compendium/Skills/'+k}>{catalog[k].name} <b>{ratings[k]}%</b></a>)}
          </div>
          <div className="gallery-actions"><a className="btn gold" href={'#create/'+calling}>Create {['Investigator','Enforcer'].includes(calling)?'an':'a'} {calling}</a>
          <a href={'#compendium/Callings/'+calling}>Class details <Mark name="arrow"/></a></div>
        </div>
      </div>
    </div>
  </section>
}
function Wordmark(){
  const base=import.meta.env.BASE_URL
  const reduced=useQuiet()
  const [still,freeze]=useState(false)
  return <h1 aria-label="Ladies & Gentlemen">
    {reduced||still?<img src={base+'wordmark.png'} alt="Ladies & Gentlemen"/>:
      <video src={base+'wordmark.webm'} poster={base+'wordmark.png'} muted playsInline autoPlay onError={()=>freeze(true)} aria-label="Ladies & Gentlemen"/>}
  </h1>
}
function SectionLink({glyph,title,detail,href,onClick}){
  const Tag=href?'a':'button'
  return <Tag href={href} onClick={onClick}>
    <Mark name={glyph}/><span><small>{detail}</small>{title}</span><Mark name="arrow"/>
  </Tag>
}
export function Home({announcements,draft,active,resume}){
  const gallery=useRef(null)
  return <main tabIndex={-1} id="content">
    <section className="hero salon-entry">
      <div className="lamplight" aria-hidden="true"/>
      <div className="intro">
        <Wordmark/>
        {draft?<p className="welcome-back">Continue your {draft.type==='agent'?draft.job:roles[draft.type]} dossier.<br/>{draft.name.trim()||'Unnamed dossier'} · Chapter {draft.step+1} of 6</p>:
          active?<p className="welcome-back">Welcome back to the agency.<br/>{active.sheet.name} · {active.sheet.type==='agent'?active.sheet.system.calling:roles[active.sheet.type]}</p>:
          <p>A game of supernatural investigation.<br/>Create your Agent and take a seat at the table.</p>}
        <div className="bar">
          {active&&!draft?<button type="button" className="gold btn" onClick={()=>resume(active)}><Mark name="quill"/>Open dossier</button>:
            <a className="gold btn" href="#create"><Mark name="quill"/>{draft?'Resume draft':'Create an Agent'}</a>}
          <a className="btn" href="#rules"><Mark name="book"/>Open the ledger</a>
        </div>
      </div>
      <Sound/>
    </section>
    <div className="front-links">
      <SectionLink glyph="Book" detail="New players" title="Start here" href="#rules/0/p2"/>
      <SectionLink glyph="Callings" detail="Six callings" title="Explore classes" onClick={()=>{gallery.current.focus({preventScroll:true});gallery.current.scrollIntoView()}}/>
      <SectionLink glyph="dice" detail="Dashboard" title="Practice D100" href="#dashboard"/>
      <SectionLink glyph="Branches" detail="Branches & zones" title="World atlas" href="#map"/>
    </div>
    <div ref={gallery} tabIndex={-1} className="gallery"><ClassGallery/></div>
    <section className="inn-desk">
      <div className="invitation"><small>Optional starter case</small>
        <h2>The Thirteenth Chime</h2>
        <p>A room key lies on the empty reception desk. The night clerk swears its owner never checked in. Where will you look first?</p>
        <div className="desk-links"><a href="#case/chime">Open the case <Mark name="arrow"/></a><a href="#case">All case files <Mark name="arrow"/></a><a href="#bulletin">Read the gazette <Mark name="arrow"/></a></div>
      </div>
      <div><small>Foundry VTT · D100</small><h2>Bring your Agent to the table</h2>
        <p>Save a dossier here, export it as JSON and import it into your Foundry game. You can start without an account.</p>
        <div className="desk-links"><a href="#rules/guide">Play guide <Mark name="arrow"/></a><a href="#rules/guide/transfer">Transfer guide <Mark name="arrow"/></a><a href="#downloads">Get the system <Mark name="arrow"/></a></div>
      </div>
    </section>
    {announcements&&<section className="inn-news">{announcements}</section>}
  </main>
}
function SalonInstall(){
 const [message,setMessage]=useState('')
 const link=site+'lng-salon/module.json',field=useRef(null)
 async function copy(){
   try{await navigator.clipboard.writeText(link);setMessage('Module manifest copied.')}
   catch{field.current.select();setMessage('Select Copy to copy the module link.')}
 }
 return <div className="install-manifest lng-addon">
   <small>Optional module · v{addon.version}</small><h2>Midnight Salon &amp; Token Effects</h2>
   <p>Open the wand under <b>Token Controls</b>. Press <b>Shift + X</b> for Effects or <b>Shift + G</b> for the Salon. Pin the panel to keep it open after a cast.</p>
   <p>In Foundry Setup, open <b>Add-on Modules → Install Module</b>. Paste this manifest URL and install. In your world, enable <b>Midnight Salon</b> under <b>Manage Modules</b> and reload.</p>
   <div className="copy-row"><input readOnly ref={field} aria-label="Midnight Salon manifest URL" value={link} onFocus={e=>e.target.select()}/><button className="gold" onClick={copy}>Copy module link</button></div>
   <div role="status">{message}</div>
   <div className="bar"><a className="btn install-zip" href={site+'lng-salon.zip'} download="lng-salon.zip"><Mark name="import"/>Download module ZIP</a>
   <button type="button" className="btn install-zip" onClick={()=>document.getElementById('effect-stage')?.focus()}>Try effects ↓</button></div>
   <details><summary>Use your Sequencer animations</summary>
     <p>Already installed? Update Midnight Salon under <b>Add-on Modules</b> in Setup. In your world, enable <b>Sequencer</b> and any of <b>JB2A</b>, <b>Eskie Effects Free</b> or <b>BLFX</b> in Manage Modules. Reload and press Shift + X.</p>
     <p>In <b>Macros &amp; rules</b>, check the available clips and install or refresh the macros as GM. Each player can pick an effect and use <b>Add to my hotbar</b>. Auto combines local clips. Built-in works without packs.</p>
     <p>Turn on <b>Sheet effects</b> for public successes in the updated game system. Leave it off if Automated Animations already plays those effects. The choice is saved per world and user on this device.</p>
   </details>
   <details><summary>Missing from Foundry? Check the folder</summary>
      <p>Close Foundry. Open <code>Data/modules</code> in your Foundry user data. If you see <code>Ladies-and-Gentlemen-Midnight-Salon-v0.8.0</code>, rename it to <code>lng-salon</code> if that folder does not already exist. Reopen Setup and update the module.</p>
      <p>For a manual install, extract the files into one <code>lng-salon</code> folder. The file path must end in <code>Data/modules/lng-salon/module.json</code>. Avoid a second folder inside it.</p>
      <p>As GM, press Shift + G and choose <b>Macros &amp; rules → Install or refresh macros</b>. You can also use Effects without macros.</p>
   </details>
 </div>
}
function Downloads(){
  const [status,setStatus]=useState('')
  const url=site+'system.json'
  const manifestField=useRef(null)
  async function copy(){
    try{await navigator.clipboard.writeText(url);setStatus('Manifest link copied.')}
    catch{manifestField.current.select();setStatus('Link selected. Use your device’s Copy command.')}
  }
  return <section className="install lng-downloads">
    <div className="install-manifest">
      <small>Game system · v{manifest.version}</small><h2>Foundry VTT 14</h2>
      <p>In Foundry Setup, open <b>Game Systems</b> and choose <b>Install System</b>. Paste this link into the manifest field.</p>
      <div className="copy-row"><input aria-label="Foundry manifest URL" readOnly ref={manifestField} onFocus={e=>e.target.select()} value={url}/>
        <button className="gold" onClick={copy}>Copy link</button></div>
      <div role="status">{status}</div>
      <a className="btn install-zip" href={site+'ladies-and-gentlemen.zip'} download><Mark name="import"/>Download ZIP · {manifest.version}</a>
      <details><summary>Manual installation</summary>
        <p>Back up your world and close Foundry. Extract the ZIP into <code>Data/systems/ladies-and-gentlemen</code>. Keep system.json directly inside that folder.</p>
      </details>
    </div>
    <SalonInstall/>
    <EffectPreview/>
    <div className="install-files"><small>Library</small>
      <a href="#rules/guide">Play guide <Mark name="arrow"/></a>
      <a href="#rules/guide/salon">Run the Salon <Mark name="arrow"/></a>
      <a href="#compendium/Weapons/midnight">Midnight weapons <Mark name="arrow"/></a>
      <a href={site+'Field-Manual.pdf'} download>Field manual · PDF <Mark name="import"/></a>
      <a href="#rules/23">Transfer a dossier <Mark name="arrow"/></a>
      {['Player','GM','Installation','Migration','Verification'].map(n=><a key={n} href={repo+'/blob/main/documentation/'+n+'.md'}>{n} guide <Mark name="arrow"/></a>)}
      <a href={repo}>Source on GitHub <Mark name="arrow"/></a>
      <a href={site+'ledger-notices.txt'}>Ledger credits <Mark name="arrow"/></a>
    </div>
  </section>
}
export function Reference({page}){
 const [q,Q]=useState('')
 const library={
 archive:[['Ladies & Gentlemen','A game of supernatural investigation. Your group chooses the time, the place and the first mystery. Use a sample case or write your own.'],['The Agency','Agents bring their own trades and contacts to each investigation. Decide how your team met and who first asked for help.'],['The Veil','Supernatural traces persist in objects long after their owners are gone. Mediums risk their own memories to read them.']],
 news:[['0.27.0 · The night files','Case Files now holds fifteen optional investigations. Use the Night Atlas III filter to explore eight illustrated scenes, or search by place or clue. Follow leads, open the matching Atlas chart and copy the player briefing without the ending. Each case has an optional reveal for the GM.'],['0.26.0 · Crisis alerts','Headquarters can issue a Watch, Warning or Code Red on the Atlas or across the site. Open Details for orders. The check mark acknowledges the dispatch on your device. The alarm follows your radio volume.'],['0.25.1 · Ladies & Gentlemen','Your group chooses where and when the story begins. Journal covers and stationery now leave those details to you. Older journals keep their original artwork.'],['0.25.0 · Personal journals','Open Journal to bind a volume, choose its paper and write or draw on both sides of each sheet. Add photographs, captions and Agency stamps. Drag the paper edges to turn pages.','Choose Customize to link a volume to a saved character. Find it again under Notes. Your journal stays private when you share or export a dossier.','Signed-in journals save to your account. Guest journals save in this browser. Back up a volume to keep a portable copy.'],['0.24.0 · Across the airwaves','Open the Transport register to locate a vessel or aircraft and watch for its next destination. Tap the Agents Channel ticker to read recent reports or play their Morse code.','On the Regular Channel, choose a country for live news and talk radio. Enable sound to listen. Some countries have no compatible station, and local restrictions may apply.'],['0.23.0 · Calling insignia','Agents now have square tokens with a different emblem for every calling. Use Edit sheet → Token → Square border to match your class, select another frame or turn the trim off.','Midnight Salon 0.12.0 adds one sequence for each calling and Drifting fog for the GM. Enable Sequencer and your local JB2A, BLFX Free and Eskie Free packs. Refresh the shared macros under Shift + X → Macros & rules.'],['0.22.0 · Effects for the party','Preview 57 effects, inspect the timing of a spell and copy its Foundry script. Try Kinetic Pulse to see a charge travel from caster to target.','Update the game system and Midnight Salon 0.11.0 in Foundry Setup. As GM, press Shift + X and install or refresh the macros under Macros & rules. Players can add effects to a free hotbar slot and opt into animations on successful public rolls.'],['0.20.0 · My Dossiers','Select a file and click its cover to open it. Tap a folded corner or drag it across the rings to turn a page.','Click the inside cover or the Close file tab to return to your search. The controls stay above the folder as you turn the pages.'],['0.19.0 · At the table','Open Chapter 03 to see how to set the stakes for a check. In Chapter 08, try the three difficulties with the same roll.','The Compendium now explains how to use skills in a scene. Find case records and advancement under Notes on your character sheet.'],['0.18.0 · Personnel records','The binder opens from a closed cover. Turn your record over the rings while the portrait, controls and vital signs stay above both pages.','Practice a debrief in Chapter 19 and follow Ada through her training.'],['0.17.0 · The bookbindery','Read the gilt Field Manual from its cover.','Turn back from the rings, open the gilt Field Manual or explore the full-screen Atlas with floating controls.'],['0.16.0 · The night desk','Open a ring binder or file a new personnel record. Compare agency and public traffic in the Atlas, review advancement in the field manual and mix the sounds of the night desk.'],['0.15.2 · On the clipboard','Your resources and tabs stay in place as you turn the paper. Drag a corner and release it to settle the page, or pull farther to turn it. The page number at the foot of the sheet lets you jump through a long list.'],['0.15.1 · At the filing desk','Open a stamped folder from My Dossiers. The portrait is in color inside. Turn the paper on a fixed clipboard with a swipe, the arrow keys or the page buttons. Choose the page number to jump within a section.'],['0.15.0 · Personnel files','Choose a location and branch, buy, enter or roll your scores, and browse illustrated field kits. Send custom items to the admin. Open stamped dossiers and file handwritten sketches alongside your notes. Larger rulebook pages and new atlas warnings are now available.'],['0.14.0 · World Atlas and Field Ledger','Follow ships, aircraft and radio signals across the map. City lights follow real daylight. Search for a town or investigate three unknown signals in Antarctica. The ledger keeps a fixed size and curls on every turn.'],['0.13.3 · Lift a corner','Move your mouse near a corner to lift it. Click to turn, pull it across the book or let it fall back by moving away. On a touchscreen, swipe left or right.'],['0.13.2 · Drag the page','Drag left anywhere on the paper to turn the page, or right to go back. Tap a link to open it. To select text with a mouse, hold Shift while dragging.'],['0.13.0 · The Midnight Salon','Turn pages without losing your place. Try a shotgun load in Chapter 12 or practice with medical supplies and gadgets in Chapter 21. Your character sheet now shows Armor Rating.'],['0.12.0 · The field ledger','Turn the pages of the Rulebook and try out combat, abilities and armor. Chapter 12 shows how Standard, HE and AP rounds change your chances. Inventory now tracks armor and shield charges separately.'],['0.11.0 · The branch armory','Find Ladies & Gentlemen Certified under Weapons. Explore new armor, throwables, explosives and artifacts. Match ammunition to a weapon in Inventory and transfer a packet to its reserve.'],['0.10.0 · The wand','Find Effects and Salon in Token Controls. Choose a Sequencer animation pack for each effect and pin the panel to keep it open between casts. The website previews use the built-in versions.'],['0.9.0 · Token effects','Try twenty new abilities and two GM scene effects in Downloads. Install the optional Midnight Salon module in Foundry 14, enable it in your world and press Shift + X. The game system remains at 0.8.0.'],['0.8.0 · The Midnight Salon','The optional Foundry module adds three GM-run table games and token effects for players and GMs. Find both manifests in Downloads. Visit the play guide for worked examples, then explore twelve new weapons and four Medium gifts. Character transfers still use schema 1.'],['0.7.3 · The Reliquary','Ten Holy and Unholy weapons have joined the Compendium. Choose Weapons to inspect them, rehearse a required check from Inventory or take an Agent to Foundry to change forms and invoke a relic.'],['0.7.2 · The Agent’s Desk','Try all six classes on the dashboard or roll your own skills with Foundry’s D100 rules. Review JSON before importing and keep both copies when a file matches an existing dossier. Search by city, country or zone to find a branch. This website update works with Foundry system 0.7.1.'],['0.7.1 · Zone register','Find the Vyer Priests on Elba, look up the sanctuaries of Latvia and Nepal, and check four Critical Zones in the World Atlas. The Locations compendium and chapter 20 explain both designations.'],['0.7.0 · The Grand Registry','Six chapters now guide you through your first Agent. Carry a printable service card, record advancement and relationships, and review your kit in the illustrated catalogue. Open the Foundry desk to set shortcuts and adjust the dashboard. Back up your world before updating.'],['0.6.0 · The Agency register','Explore all six classes on the home page. See a talent and two starting skill ratings before opening a dossier. Use Explore to find the full directory, or press Ctrl+K to search. Find a saved Agent in My Dossiers and export the file straight to Foundry JSON. Existing Agents keep their ratings and equipment.'],['0.5.0 · Agent training','Search and swap skills while creating your Agent. Practice checks in the rulebook. Follow links between classes, skills and gifts. In Foundry, review imports, pin checks and roll a talent from Abilities. Back up your world before updating.'],['0.4.0 · International Register','A searchable atlas, guided dossiers and a shared encyclopedia. Attack from Inventory in Foundry. Back up your world before updating.'],['0.3.0 · The Agency register','Linked artwork, nine traits, expanded skills, injuries, confidential GM checks, a 30-chapter manual and a companion portal. Existing resources remain unchanged on load.'],['0.2.0 · The exchange','Quick and Tactical attacks, rapid pairs, counters and GM resolution.'],['0.1.0 · Opening night','The inn, starter case, four actor types, Medium gifts and a movable dashboard.']]}
 if(page==='case')return <CaseDesk/>
 if(page==='downloads')return <Downloads/>
 if(page==='bulletin')return <article className="press-room opening-edition">
  <div className="newshead"><small>International edition · No. 1</small><h2>Ladies &amp; Gentlemen Gazette</h2></div>
  <div className="news-columns">
   <section><small>From the port of Cebu</small><h3>Ferry bell heard at low tide</h3>
    <div className="branch-plate" style={{backgroundImage:'url("'+import.meta.env.BASE_URL+'art/offices.png")',backgroundPosition:'100% 0%'}}/>
    <p>The Cebu office reports a bell beneath its floorboards. The harbor master insists the ferry never left its berth. Nine passengers are still missing.</p><div className="bar"><a href="#case/cebu">Open the case →</a><a href="#map/PH">Cebu office ↗</a></div></section>
   <section><small>Local affairs</small><h3>One key left unclaimed</h3><p>A night clerk found a solitary key on the reception desk. The register contains no entry for the room it opens.</p><a href="#case/chime">Read the briefing →</a></section>
   <section><small>Wireless · Nevada</small><h3>Missing pilot requests a landing</h3><p>Three years after the search ended, an operator heard a missing pilot ask for lights. The station log records a second voice in the room.</p><a href="#case/nevada">Read the radio report →</a></section>
   <section><small>Along the Kamo</small><h3>Rain falls on glass alone</h3><p>Guests at a Kyoto tea house are certain it was a dry afternoon. A photographer has brought six wet portraits to the branch and is reluctant to develop the seventh.</p><a href="#case/kyoto">Examine the plates →</a></section>
  </div></article>
 const entries=library[page]
 if(!entries)return null
 const matches=entries.filter(row=>row.join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 return <div className="panel reference">
  {entries.length>1&&<input type="search" aria-label={'Search '+pages[page]} placeholder={'Search '+pages[page].toLowerCase()} value={q} onChange={e=>Q(e.target.value)}/>}
  {!matches.length&&<p role="status">No entries found. <button onClick={()=>Q('')}>Clear search</button></p>}
  {matches.map(([title,...lines])=><details key={title} open={page!=='news'||title===entries[0][0]||!!q}><summary>{title}</summary>{lines.map((v,j)=><p key={j}>{v}</p>)}{page==='news'&&title.startsWith('0.27.0')&&<div className="bar"><a href="#case">Browse the cases ↗</a><a href="#case/cornwall">The Last Light ↗</a></div>}{page==='news'&&title.startsWith('0.24.0')&&<div className="bar"><a href="#map">Open World Atlas ↗</a></div>}{page==='news'&&title.startsWith('0.23.0')&&<div className="bar"><a href="#downloads/effects/reconstruct">Preview class borders ↗</a><a href="#downloads/effects/fog">Drifting fog ↗</a></div>}{page==='news'&&title.startsWith('0.22.0')&&<div className="bar"><a href="#downloads/effects/pulse">Try Kinetic Pulse ↗</a><a href="#rules/guide/salon">Setup guide ↗</a></div>}{page==='news'&&title.startsWith('0.7.3')&&<div className="bar"><a href="#compendium/Weapons/holy">Holy Weapons ↗</a><a href="#compendium/Weapons/unholy">Unholy Weapons ↗</a></div>}</details>)}
 </div>
}

