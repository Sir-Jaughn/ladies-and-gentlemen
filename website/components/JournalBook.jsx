import React,{forwardRef,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {bindPages,neighbor,spreadOf} from './binder-pages.mjs'
import {curl,paperPoint,printLeaf,quiet} from './binder-turn.mjs'
import {Binding,Leaf} from './JournalLeaf.jsx'

const sound=detail=>window.dispatchEvent(new CustomEvent('lng-sound',{detail}))
const phone=()=>matchMedia('(max-width:750px)').matches

// The print on a moving side is frozen for the entire turn. Cloning a DOM
// canvas alone loses its ink, and textarea scroll positions are not cloned.
export function printed(source){
 const copy=printLeaf(source)
 const canvas=copy.querySelector('canvas')
 canvas.getContext('2d').drawImage(source.querySelector('canvas'),0,0)
 const textarea=source.querySelector('textarea')
 const text=document.createElement('div')
 text.className='j-print'
 text.textContent=textarea.value
 text.style.transform='translateY(-'+textarea.scrollTop+'px)'
 copy.querySelector('textarea').replaceWith(text)
 copy.querySelector('.picked')?.classList.remove('picked')
 copy.querySelector('.j-continue')?.remove()
 copy.removeAttribute('data-active')
 return copy
}

export const JournalBook=forwardRef(function JournalBook({volume,agent,current,select,phase,setPhase,finish,locked,lock,leafProps},ref){
 const [compact,small]=useState(phone),[destination,setDestination]=useState(null)
 const slot=useRef(null),root=useRef(null),flight=useRef(null),drag=useRef(null),pending=useRef(null)
 const pages=volume.pages,book=bindPages(['journal'],{journal:pages.length})
 const focus=book.pages[current-1],spread=spreadOf(focus)
 const view=book.spreads[spread]
 const previous=neighbor(book,focus,-1,compact),next=neighbor(book,focus,1,compact)
 const printSource=n=>root.current.querySelector('.j-sides > .j-face > [data-n="'+n+'"]')
 function cancel(){
  drag.current=null
  pending.current=null
  flight.current?.close()
  flight.current=null
 }
 useEffect(()=>{
  const resize=()=>{cancel();setDestination(null);small(phone());lock(false)}
  const blur=()=>{if(drag.current)resize()}
  window.addEventListener('resize',resize)
  window.addEventListener('blur',blur)
  return ()=>{cancel();window.removeEventListener('resize',resize);window.removeEventListener('blur',blur)}
 },[])
 useEffect(()=>{
  if(!['opening','closing'].includes(phase))return
  sound('folder')
  const timer=setTimeout(()=>phase==='opening'?setPhase('open'):finish(),quiet()?60:875)
  return ()=>clearTimeout(timer)
 },[phase])

 // Two static leaves and the two printed sides of the moving sheet are
 // mounted ahead of time. On phones we pan between sides of one spread.
 function step(to){
  const after=book.spreads[spreadOf(to)]
  return {before:view,after,pan:view===after,reverse:to.number<current,compact}
 }
 function lift(to,corner,held,duration){
  return curl(slot.current,{...step(to),print:face=>printed(printSource(face.number)),held,corner,duration})
 }
 function ready(to){
  const {before,after}=step(to)
  const images=[before.left,before.right,after.left,after.right].filter(Boolean)
   .flatMap(p=>[...printSource(p.number).querySelectorAll('img')]).filter(i=>!i.complete)
  if(images.length)return Promise.allSettled(images.map(i=>i.decode()))
 }
 function land(to,close){
  flight.current=null
  flushSync(()=>{
   select(to.number)
   lock(false)
   if(destination&&to.number!==destination.n)return
   setDestination(null)
   if(close)setPhase('closing')
  })
 }
 function perform(to,point,close=false){
  if(!to||flight.current&&!point||pending.current)return
  lock(true)
  if((!point?.moved&&quiet())||!compact&&spread===spreadOf(to)||current===to.number){
   cancel();select(to.number);lock(false);setDestination(null);if(close)setPhase('closing')
   return
  }
  const run=()=>{
   const sheet=flight.current=point?.fold||lift(to,point?.corner||'b',false,close?440:destination&&destination.n!==to.number?330:650)
   if(!point?.fold&&point?.position)sheet.peel(point.position)
   sound('turn')
   sheet.release(true,()=>land(to,close))
  }
  const wait=!point?.fold&&ready(to)
  if(!wait){run();return}
  pending.current=wait
  wait.then(()=>{if(pending.current===wait){pending.current=null;run()}})
 }
 function turn(n,close=false){
  if(phase!=='open'||locked||drag.current)return
  let to=book.pages[n-1]
  if(!to)return
  if(compact&&!quiet()&&Math.abs(n-current)>1){
   // Pan to the side that actually lifts before gathering sheets. Land on
   // the moving reverse, then pan across the new spread if needed.
   if(n>current)to=current%2===0?next:n%2===1?book.pages[n-2]:to
   else to=current%2===1?previous:n%2===0?book.pages[n]:to
  }
  // A jump to a distant spread gathers the intervening leaves as one stack.
  perform(to,null,close)
 }
 // A requested page outside the nearby spreads is first typeset in a
 // parked frame. This also covers the newly appended pair of blank sides.
 useLayoutEffect(()=>{
  if(destination&&!locked&&book.pages[destination.n-1])turn(destination.n,destination.close)
 },[destination,pages.length,current,locked])
 useImperativeHandle(ref,()=>({
  go:n=>setDestination({n}),close:()=>setDestination({n:1,close:true}),
  move:d=>{const to=d>0?next:previous;if(to)turn(to.number)}
 }))
 useEffect(()=>{
  function key(e){
   if(phase!=='open'||locked||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
    document.querySelector('dialog[open]')||e.target.closest?.('textarea,input,select,[role=button],[contenteditable]'))return
   const face=e.key==='ArrowLeft'?previous:e.key==='ArrowRight'?next:null
   if(face){e.preventDefault();turn(face.number)}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })

 function begin(e,to){
  if(phase!=='open'||locked||flight.current||drag.current||e.button!==0||!e.isPrimary)return
  const rect=root.current.getBoundingClientRect(),width=rect.width/2
  const reverse=to.number<current
  const edge={left:compact?rect.right-width:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,height:rect.height}
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={to,reverse,rect:edge,width,edge:true,id:e.pointerId,x:e.clientX,y:e.clientY,corner:e.clientY-rect.top<rect.height/2?'t':'b'}
 }
 function pull(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  const delta=(e.clientX-d.x)*(d.reverse?1:-1)
  if(!d.moved&&Math.abs(delta)<4)return
  d.moved=true
  // The whole edge is grabbable, with a gentle lift near the middle.
  const pos=paperPoint(d,e.clientX,e.clientY)
  pos.lift=Math.min(pos.lift,Math.max(18,pos.pull*.72))
  d.position=pos
  if(!d.fold){
   if(ready(d.to))return
   d.fold=flight.current=lift(d.to,d.corner,true,quiet()?310:590)
  }
  d.fold.peel(pos)
 }
 function drop(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null
  const distance=(e.clientX-d.x)*(d.reverse?1:-1)
  if(e.type==='pointerup'&&(!d.moved||distance>Math.min(68,d.width*.16))){
   perform(d.to,d)
  }else if(d.fold){
   lock(true)
   d.fold.release(false,()=>{flight.current=null;lock(false)})
  }
 }
 function edge(to,dir){
  if(!to||phase!=='open')return null
  return <button type="button" className={'j-edge '+dir} aria-label={'Turn '+dir+' by dragging'} disabled={locked}
   onPointerDown={e=>begin(e,to)} onPointerMove={pull} onPointerUp={drop} onLostPointerCapture={drop} onPointerCancel={drop}
   onClick={e=>{if(e.detail===0)turn(to.number)}}/>
 }
 const preload=new Set([spread-1,spread,spread+1,0])
 if(destination)preload.add(Math.floor(destination.n/2))
 const faces=[...preload].flatMap(index=>{
  const s=book.spreads[index]
  return [s?.left,s?.right].filter(Boolean)
 })
 const {binding,title}=volume
 const lining=<div className="j-inside">
  <div className="j-card"><small>Ex libris</small><i>{agent||title}</i><span>Ladies &amp; Gentlemen</span></div>
  <div className="j-pocket"><img alt="" src={import.meta.env.BASE_URL+'art/monogram.svg'}/></div>
 </div>
 return <div className="j-window" data-phase={phase} data-compact={compact||undefined}>
  <div className="j-board" ref={root} style={{'--cloth':binding.color,'--stock':binding.stock}} aria-busy={locked}>
   <div className="j-backboard"/>
   {phase==='open'&&<div className="j-frontboard">{lining}</div>}
   <div className="j-sides">
    {faces.map(face=>{
     const n=face.number,show=compact?n===current:spread===spreadOf(face)
     return <div key={n} className="j-face" data-pos={show?compact||n%2?'right':'left':'parked'} inert={!show||locked||phase!=='open'?'':undefined} aria-hidden={!show||undefined}>
      <Leaf page={pages[n-1]} n={n} binding={binding} {...leafProps(n,show)}/>
     </div>
    })}
   </div>
   <div className="j-turn" ref={slot} inert="" aria-hidden="true"/>
   {edge(previous,'back')}{edge(next,'forward')}
   {phase!=='open'&&<div className="j-hinge">
    <div className="j-cover-face"><Binding {...{binding,title,agent}}/></div>
    <div className="j-cover-back">{lining}</div>
   </div>}
  </div>
 </div>
})
