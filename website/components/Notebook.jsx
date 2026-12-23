import React,{useRef,useState} from 'react'
import {id} from '../services/database.js'
import {readNotes,withNote,inks,paper,strokePath} from '../../foundry-system/notebook.mjs'
import {character} from '../../foundry-system/ledger.mjs'

const fresh=()=>({id:id(),title:'',body:'',lines:[]})
export function Sketch({lines,change}){
 const [ink,setInk]=useState(0)
 const drag=useRef(null)
 function trace(e){
  const path=drag.current
  if(!path||e.pointerId!==path.pointer)return
  const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
  const [x,y]=[pos.x,pos.y].map((v,j)=>Math.max(0,Math.min(paper[j],Math.round(v))))
  const last=path.line
  if(last.length>1&&Math.hypot(last.at(-2)-x,last.at(-1)-y)<2)return
  last.push(x,y)
  change([...path.before,[...last]])
 }
 function begin(e){
  if(e.button!==0||!e.isPrimary||lines.length>=400)return
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={pointer:e.pointerId,before:lines,line:[ink]}
  trace(e)
 }
 return <div className="sketch">
  {change&&<div className="bar pens">{inks.map((v,i)=><button type="button" key={v} style={{'--ink':v}} aria-pressed={ink===i} aria-label={['Blue ink','Red ink','Green ink','Brown ink'][i]} onClick={()=>setInk(i)}/>)}
    <button type="button" disabled={!lines.length} aria-label="Undo stroke" onClick={()=>change(lines.slice(0,-1))}>Undo<span> stroke</span></button>
    <button type="button" disabled={!lines.length} aria-label="Clear sketch" onClick={()=>{if(confirm('Clear the drawing on this note?'))change([])}}>Clear<span> sketch</span></button>
    {lines.length>=400&&<small>Drawing full. Start another note.</small>}</div>}
  <svg viewBox={'0 0 '+paper.join(' ')} aria-label={change?'Draw in this area':'Saved drawing'} role="img"
   onPointerDown={change?begin:undefined} onPointerMove={change?trace:undefined}
   onPointerUp={e=>{if(drag.current?.pointer===e.pointerId){trace(e);drag.current=null}}}
   onLostPointerCapture={()=>{drag.current=null}} style={change?{touchAction:'none',cursor:'crosshair'}:{}}>
   {lines.map((line,i)=><path key={i} d={strokePath(line)} stroke={inks[line[0]]} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>)}
  </svg>
 </div>
}
function Editor({note,change,submit,label,alert}){
 const patch=data=>change({...note,...data})
 return <section className="writing">
  <label>Note title<input maxLength="100" value={note.title} placeholder="Untitled field note" onChange={e=>patch({title:e.target.value})}/></label>
  <label>Observations<textarea rows="5" maxLength="12000" value={note.body} placeholder="Record an interview, a lead or a question…" onChange={e=>patch({body:e.target.value})}/></label>
  <Sketch lines={note.lines} change={lines=>patch({lines})}/>
  {alert&&<p role="alert">{alert}</p>}
  <button type="button" className="gold" onClick={submit} disabled={!note.body.trim()&&!note.lines.length&&!note.title.trim()}>{label}</button>
 </section>
}

export function Notebook({uid,roster,open,run}){
 const own=roster.filter(r=>!uid||r.owner===uid)
 const key='lng-notebook-'+(uid||'guest')
 const [target,choose]=useState('')
 const [note,N]=useState(()=>{
  try{return readNotes({fieldNotes:localStorage.getItem(key)})[0]||fresh()}catch{return fresh()}
 })
 const [error,E]=useState('')
 function update(v){
  N(v)
  try{localStorage.setItem(key,JSON.stringify([v]));E('')}catch{E('Draft storage full. Attach this page before leaving.')}
 }
 function attach(){
  const row=own.find(x=>x.id===target)
  if(!row){E('Choose the destination dossier first.');return}
  run(()=>{
   const sheet=character(row.sheet)
   sheet.system.bio=withNote(sheet.system.bio,note)
   open({...row,sheet,initialTab:'Notes',noteDraft:key},true)
  })
 }
 return <div className="stationery panel notebook">
  <h2 className="lg-rule">Loose page</h2>
  <p>Your draft stays in this browser. Select a file, attach the page, then save the sheet. The campaign GM can see notes in a shared file.</p>
  <label>File in<select value={target} onChange={e=>choose(e.target.value)}><option value="">Choose a character…</option>
   {own.map(r=><option key={r.id} value={r.id}>{r.sheet.name} · {r.sheet.system.bio?.branch||'Unassigned'} · {r.sheet.uid.slice(-6)}</option>)}</select></label>
  {!own.length&&<p>Save a character in <a href="#characters">My Dossiers</a> to attach your page.</p>}
  <Editor note={note} change={update} submit={attach} label="Attach to dossier" alert={error}/>
 </div>
}

export function FiledNotes({s,changed,current,edit}){
 const notes=readNotes(s.bio)
 const [error,E]=useState('')
 function put(note,remove=false){
  try{s.bio=withNote(s.bio,note,remove);changed();edit(null);E('')}catch(e){E(e.message)}
 }
 return <section className="filed-notes">
  {current?<><div className="bar note-commands"><h3>Field note</h3>
    <button onClick={()=>{if(confirm('Discard the note in progress?'))edit(null)}}>Cancel</button></div>
   <Editor note={current} change={edit} submit={()=>put(current)} label="File this note" alert={error}/></>:<>
  <div className="bar note-commands"><h3>Field notes · {notes.length}</h3><button onClick={()=>edit(fresh())}>New note</button></div>
  <p>Choose File this note, then Save sheet. The campaign GM can read notes in shared files.</p>
  {notes.map(n=><article key={n.id}><h3>{n.title||'Untitled field note'}</h3>
   <p style={{whiteSpace:'pre-wrap'}}>{n.body}</p>
   {!!n.lines.length&&<Sketch lines={n.lines}/>}
   <div className="bar"><button onClick={()=>edit(n)}>Edit note</button>
    <button onClick={()=>{if(confirm('Remove this note from the file?'))put(n,true)}}>Remove note</button></div></article>)}</>}
 </section>
}
