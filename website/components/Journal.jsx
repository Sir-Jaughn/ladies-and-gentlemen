import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Sketch} from './Notebook.jsx'
import {db,request} from '../services/database.js'
import {curl,quiet} from './binder-turn.mjs'
import {fabrics,annotations,pageText,fittings,colors,newJournal,blankPage,encodeBook,decodeBook,localJournals,photograph,cloudLimit} from '../services/journal.mjs'
import {character} from '../../foundry-system/ledger.mjs'
import {withNote} from '../../foundry-system/notebook.mjs'
import '../styles/journal.css'

const sound=detail=>window.dispatchEvent(new CustomEvent('lng-sound',{detail}))
const numbering=n=>String(n).padStart(2,'0')
const fabric=book=>'custom-book '+book.fabric.toLowerCase()
function Hardware({trims}){
 return <>
  {trims.includes('Brass corners')&&<span className="corner-guards" aria-hidden="true"><i/><i/><i/><i/></span>}
  {trims.includes('Ribbon')&&<i className="satin" aria-hidden="true"/>}
  {trims.includes('Elastic')&&<i className="book-strap" aria-hidden="true"/>}
  {trims.includes('Clasp')&&<i className="book-buckle" aria-hidden="true"/>}
 </>
}
function Cover({book}){
 return <span className={fabric(book)+' journal-cover'} style={{'--cloth':book.color}}>
  <span className="blind-stamp">
   <img alt="" src={import.meta.env.BASE_URL+'art/monogram.svg'}/>
   <strong>{book.title.trim()||'Untitled'}</strong>
   <span>Blackwood　·　1932</span>
  </span>
  <Hardware trims={book.trims}/>
 </span>
}

function Bindery({book,change,cid,uid,submit,cancel}){
 return <div className="bindery">
  <div className="fabric-sample"><Cover book={book}/></div>
  <form onSubmit={e=>{e.preventDefault();submit()}}>
   <small>Blackwood　 /　 Bookbindery</small>
   <h2>{book.id?'Change the binding':'Make your journal'}</h2>
   <label>Title<input required maxLength={140} value={book.title} onChange={e=>change({title:e.target.value})}/></label>
   <fieldset><legend>Cover color</legend>
    <div className="swatches">
     {Object.entries(colors).map(([name,tint])=><button type="button" key={name} title={name} aria-label={name} style={{'--swatch':tint}} aria-pressed={book.color===tint} onClick={()=>change({color:tint})}>{book.color===tint?'✓':''}</button>)}
     <input type="color" aria-label="Custom color" value={book.color} onChange={e=>change({color:e.target.value})}/>
    </div>
   </fieldset>
   <fieldset><legend>Fabric</legend>
    <div className="fabric-picks">{fabrics.map(t=><button key={t} type="button" aria-pressed={book.fabric===t} onClick={()=>change({fabric:t})}>{t}</button>)}</div>
   </fieldset>
   <fieldset><legend>Attachments</legend>
    <div className="trimmings">{fittings.map(t=><label key={t}><input type="checkbox" checked={book.trims.includes(t)} onChange={e=>change({trims:e.target.checked?[...book.trims,t]:book.trims.filter(v=>v!==t)})}/>{t}</label>)}</div>
   </fieldset>
   {uid&&<label>Visibility<select value={book.visibility} onChange={e=>change({visibility:e.target.value})}>
    <option value="personal">Personal</option>{cid&&<option value="team">Share this whole journal with the campaign</option>}
   </select></label>}
   <div className="bar">
    <button className="gold" disabled={!book.title.trim()}>{book.id?'Apply binding':'Open journal'}　›</button>
    {cancel&&<button type="button" onClick={cancel}>Cancel</button>}
   </div>
  </form>
 </div>
}

function Annotation({name,page,own,write,hint}){
 return <label className="annotation">{annotations[name]}
  <input maxLength={name==='caption'||name==='lead'?180:90} placeholder={own?hint:'—'} value={page[name]??''} readOnly={!own} onChange={event=>write({[name]:event.target.value})}/>
 </label>
}

export function Journal({uid,cid,records,changed,refresh,roster,open,run}){
 const [local,setLocal]=useState(null)
 const books=useMemo(()=>uid?records.filter(row=>row.kind==='journal'&&(!row.campaign||row.campaign===cid)).map(decodeBook):local,[uid,cid,records,local])
 const [book,setBook]=useState(newJournal),[mode,setMode]=useState('shelf')
 const [index,position]=useState(0),[busy,setBusy]=useState(false),[message,report]=useState('')
 const [dirty,mark]=useState(false),[photo,inspect]=useState(null),[destination,address]=useState('')
 const spread=useRef(null),undo=useRef(null),input=useRef(null)
 const old=useRef(null),layer=useRef(null)
 useLayoutEffect(()=>{
  if(!old.current||!layer.current)return
  const {before,reverse}=old.current
  old.current=null
  if(quiet())return
  if(matchMedia('(max-width:720px)').matches){
   spread.current.animate([{opacity:.65},{opacity:1}],{duration:190})
   return
  }
  const turn=curl(layer.current,{before,reverse,after:[...spread.current.querySelectorAll(':scope > section')]})
  turn.release()
  return turn.close
 },[index,mode])
 const own=!book.id||book.owner===uid
 const page=book.pages[index]
 const nextIndex=book.pages.length
 const personal=roster.filter(r=>!uid||r.owner===uid)
 const length=uid?encodeBook(book).length:0
 const oversized=length>cloudLimit
 function flag(value){changed.current=value;mark(value)}
 useEffect(()=>{
  let live=true
  if(!uid)localJournals().then(list=>{if(live)setLocal(list)}).catch(()=>{if(live)report('Browser storage is unavailable. Allow site data to keep a personal journal.')})
  return ()=>{live=false;changed.current=false}
 },[])
 function patch(fields){
  flag(true)
  setBook(previous=>({...previous,...fields}))
  report('')
  if(mode==='shelf')setMode('bind')
 }
 function write(fields){patch({pages:book.pages.map((p,i)=>i===index?{...p,...fields}:p)})}
 function bind(){
  undo.current=mode==='read'?{book,dirty}:null
  if(!undo.current){setBook(newJournal());position(0)}
  report('')
  setMode('bind')
 }
 function cancel(){
  setBook(undo.current?.book||newJournal())
  flag(!!undo.current?.dirty)
  setMode(undo.current?'read':'shelf')
 }
 function read(saved){
  undo.current=null
  if(saved){position(0);setBook(saved);flag(false)}
  else{flag(true);setBook(b=>({...b,title:b.title.trim()}))}
  setMode('read')
  report('')
  sound('folder')
 }
 function close(){
  if(dirty&&!confirm('Close this journal without saving your changes?'))return
  sound('folder')
  flag(false);position(0);setBook(newJournal());setMode('shelf');report('');address('');undo.current=null
 }
 function visit(to){
  if(to===index||to<0||to>nextIndex)return
  if(to===nextIndex){
   if(!own)return
   patch({pages:[...book.pages,blankPage()]})
  }
  old.current={before:[...spread.current.querySelectorAll(':scope > section')],reverse:to<index}
  sound('turn')
  position(to)
 }
 async function append(files){
  if(!files.length||busy)return
  if(files.length+page.photos.length>4){report('Keep up to four images on a spread. Add another spread for more.');return}
  setBusy(true)
  try{
   const photos=[...page.photos]
   for(const file of files)photos.push(await photograph(file,!!uid))
   if(uid&&length+JSON.stringify(photos).length-JSON.stringify(page.photos).length>cloudLimit)
    throw Error('There is too little room for these photos in this volume. Save it and start another journal.')
   write({photos})
  }catch(error){report(error.message||'This picture could not be opened.')}
  finally{setBusy(false)}
 }
 async function save(){
  if(busy||!own||oversized)return
  setBusy(true)
  try{
   let saved
   if(uid){
    const {title,visibility}=book
    if(visibility==='team'&&!cid)throw Error('Select a campaign or choose Personal in the binding settings.')
    const data={title,visibility,campaign:visibility==='team'?cid:null,body:encodeBook(book)}
    const table=db.from('records')
    const query=book.id?table.update(data).eq('id',book.id).eq('updated_at',book.updated_at):table.insert({...data,kind:'journal'})
    saved=decodeBook(await request(query.select().single()))
    await run(refresh)
   }else{
    saved=await localJournals('save',book)
    setLocal(rows=>[saved,...rows.filter(row=>row.id!==saved.id)])
   }
   setBook(saved);flag(false);sound('stamp')
   report(uid?'Journal saved to your account.':'Journal saved in this browser.')
  }catch(error){report(error.message||'The journal could not be saved. Keep it open and try again.')}
  finally{setBusy(false)}
 }
 async function remove(b){
  if(!confirm('Delete “'+b.title+'” and all its pages?'))return
  setBusy(true)
  try{
   if(uid){
    await request(db.from('records').delete().eq('id',b.id).eq('updated_at',b.updated_at).select('id').single())
    await refresh()
   }else{
    await localJournals('delete',b)
    setLocal(rows=>rows.filter(r=>r.id!==b.id))
   }
   report('Journal deleted.')
  }catch(error){report(error.message)}
  finally{setBusy(false)}
 }
 function attach(){
  const target=personal.find(r=>r.id===destination)
  if(!target||dirty)return
  const body=pageText(page)
  if(body.length>12000){report('Dossier notes can hold 12,000 characters. Divide this entry across two or more spreads before copying.');return}
  run(()=>{
   const sheet=character(target.sheet)
   sheet.system.bio=withNote(sheet.system.bio,{
    id:crypto.randomUUID(),title:(page.heading||book.title).slice(0,100),body,lines:page.lines
   })
   open({...target,sheet,initialTab:'Notes'},true)
  })
 }
 return <section className="journal-volume">
  <div className="journal-status">
   <small>{uid?'Account library':'Library on this device'}　 /　 {books?.length||0} {(books?.length===1)?'journal':'journals'}</small>
   {mode==='shelf'&&!!books?.length&&<button className="gold" onClick={bind} disabled={busy}>+ New journal</button>}
   {mode==='read'&&<>
    <span aria-live="polite">{own?dirty?'Unsaved changes':'Saved':'Read only'}　·　{book.visibility==='team'?'Campaign':'Personal'}</span>
    {own&&<button disabled={busy} onClick={bind}>Customize</button>}
    {own&&<button className="gold" disabled={busy||!dirty||oversized} onClick={save}>Save journal</button>}
    <button onClick={close} disabled={busy}>Close journal</button>
   </>}
  </div>
  {message&&<p className="journal-message" role="status">{message}</p>}
  {!books&&!message&&<p>Opening your library…</p>}
  {books&&(mode==='bind'||mode==='shelf'&&!books.length)&&
   <Bindery book={book} change={patch} cid={cid} uid={uid} submit={()=>read()} cancel={undo.current||books.length?cancel:null}/>}
  {mode==='shelf'&&!!books?.length&&<div className="book-case">
   {books.map(b=><article key={b.id}>
    <button className="volume-link" aria-label={'Open '+b.title} onClick={()=>read(b)} disabled={busy}><Cover book={b}/></button>
    <div><span>{b.visibility==='team'?'Campaign':'Personal'} · {b.pages.length} {b.pages.length===1?'spread':'spreads'}</span>
     {b.owner===uid&&<button onClick={()=>remove(b)} disabled={busy}>Delete</button>}</div>
   </article>)}
  </div>}
  {mode==='read'&&<div className="writing-desk">
   <div className="spread-navigation">
    <button disabled={!index||busy} onClick={()=>visit(index-1)}>‹ Previous</button>
    <select aria-label="Choose a spread" disabled={busy} value={index} onChange={e=>visit(+e.target.value)}>
     {book.pages.map((p,i)=><option key={i} value={i}>{numbering(i+1)}　{p.heading||'Spread '+(i+1)}</option>)}
    </select>
    <button onClick={()=>visit(index+1)} disabled={busy||!own&&index===nextIndex-1}>{index<nextIndex-1?'Next ›':own?'+ Add spread':'End'}</button>
   </div>
   {oversized&&<p role="alert">This journal is over its account limit by {length-cloudLimit} characters. Remove a photo or shorten an entry to save it.</p>}
   <fieldset disabled={busy} className={fabric(book)+' open-journal'} style={{'--cloth':book.color}}>
    <Hardware trims={book.trims}/>
    <div className="bound-pages" ref={spread}>
     <section className="verso-page" key={'v'+index}>
      <span className="running-title">{book.title}</span>
      <input aria-label="Entry title" placeholder="Untitled entry" maxLength={100} readOnly={!own} value={page.heading} onChange={e=>write({heading:e.target.value})}/>
      <div className="case-dateline">
       <Annotation name="caseRef" {...{page,own,write}} hint="Branch reference"/>
       <Annotation name="date" {...{page,own,write}} hint="When was this?"/>
       <Annotation name="place" {...{page,own,write}} hint="Scene or address"/>
       <Annotation name="source" {...{page,own,write}} hint="Name or alias"/>
      </div>
      <textarea aria-label="Journal entry" placeholder={own?'What did you see or hear? Record the exact words before drawing conclusions.':''} readOnly={!own} value={page.text} onChange={e=>write({text:e.target.value})}/>
      <Annotation name="lead" {...{page,own,write}} hint="What will you check next?"/>
      <span className="page-number">◆　{numbering(index*2+1)}　◆</span>
     </section>
     <section className="recto-page" key={'r'+index}>
      <span className="running-title">Illustrations　 /　 Exhibits</span>
      <div className="exhibits">
       <div className="photo-tray">
        {page.photos.map((src,i)=><div key={i}>
         <button className="mounted" title="View image" onClick={()=>inspect(src)}><img src={src} alt={'Exhibit '+(i+1)}/></button>
         {own&&<button className="unmount" aria-label={'Remove image '+(i+1)} onClick={()=>write({photos:page.photos.filter((_,j)=>i!==j)})}>×</button>}
        </div>)}
        {own&&page.photos.length<4&&<button className="add-image" onClick={()=>input.current.click()}>+ Add image</button>}
       </div>
       {own&&<input hidden type="file" ref={input} multiple accept="image/png,image/jpeg,image/gif,image/webp" aria-label="Journal images" onChange={e=>{append(Array.from(e.target.files));e.target.value=''}}/>}
      </div>
      <Annotation name="caption" {...{page,own,write}} hint="Identify the exhibit and where it was found"/>
      <div className="drawing-paper">
       <span>{own?'Sketch in ink':'Sketch'}</span>
       <Sketch lines={page.lines} change={own?lines=>write({lines}):null}/>
      </div>
      <span className="page-number">◆　{numbering(index*2+2)}　◆</span>
     </section>
     <div className="journal-layer" inert="" aria-hidden="true" ref={layer}/>
    </div>
   </fieldset>
   <div className="journal-end">
    <span>Spread {index+1} of {nextIndex}{uid&&own?'　·　'+Math.ceil(length/500)+'% of account volume used':''}</span>
    {own&&nextIndex>1&&<button disabled={busy} onClick={()=>{
     if(confirm('Remove both pages of this spread?')){
      patch({pages:book.pages.filter((_,i)=>i!==index)})
      position(Math.max(0,index-1))
     }
    }}>Remove spread</button>}
    {own&&!!personal.length&&<details>
     <summary>Copy to a dossier</summary>
     <p>Save the journal first. Text, annotations and ink go to Notes. Photographs stay in the journal. Save the character sheet to keep the copy.</p>
     <select value={destination} aria-label="Destination dossier" onChange={e=>address(e.target.value)}>
      <option value="">Choose a character…</option>{personal.map(r=><option key={r.id} value={r.id}>{r.sheet.name}</option>)}
     </select>
     <button disabled={!destination||dirty||busy} onClick={attach}>Copy text and sketch</button>
    </details>}
   </div>
  </div>}
  {photo&&<dialog className="photo-view" aria-label="Journal photograph" ref={node=>{if(node&&!node.open)node.showModal()}} onCancel={()=>inspect(null)}>
   <img alt="Journal exhibit" src={photo}/><button onClick={()=>inspect(null)}>Close image</button>
  </dialog>}
 </section>
}
