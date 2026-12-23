import React,{forwardRef,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'

import {curl,printLeaf,quiet} from './binder-turn.mjs'

// CSS columns lay the content out once in page-sized fragments. Only the
// visible page participates in keyboard navigation. Keep a disclosure or
// input on screen if opening it moves the row to the following page.
const interactive='a[href],button,summary,input,select,textarea,[tabindex]'
const gap=32
const number=v=>String(v).padStart(2,'0')
export const FlipPage=forwardRef(function FlipPage({tab,tabs,turn,head,tools,shortcuts,reference,filter,children,cover,serial,phase},api){
 const paper=useRef(null),flow=useRef(null),slot=useRef(null),touch=useRef(null)
 const swiped=useRef(false)
 const request=useRef(null),cancel=useRef(null)
 const [{index,count},setPage]=useState({index:0,count:1})
 const current=useRef({index:0,count:1})
 const [turned,stack]=useState([])
 const section=tabs.indexOf(tab),left=useRef(null)
 const facing=index?{tab,index:index-1}:turned.at(-1)
 const previous=()=>facing?[facing.tab,facing.index]:[tabs[section-1],Infinity]

 function go(target,page=0,grab){
  if(!target||phase!=='open'||touch.current?.started&&!grab)return
  if(tab===target&&current.current.index===page&&!request.current)return
  cancel.current?.()
  if(!grab)touch.current=null
  const reverse=target===tab?page<current.current.index:tabs.indexOf(target)<section
  const source={tab,index:current.current.index,print:printLeaf(paper.current)}
  // Keep one print for each earlier section, and derive the neighboring
  // column directly from the current layout after filtering or resizing.
  const kept=turned.filter(p=>tabs.indexOf(p.tab)<tabs.indexOf(target))
  const next=reverse||tab===target?kept:[...kept,source]
  request.current={page,reverse,grab,source,oldLeft:left.current?.firstElementChild,prior:turned}
  if(grab)grab.reverse=reverse
  stack(next)
  if(target!==tab)turn(target)
 }
 function gather(){
  touch.current=null
  cancel.current?.()
  request.current=null
  if(!quiet()&&left.current?.firstElementChild){
   const page=paper.current
   const fold=curl(slot.current,{reverse:true,collect:true,before:[left.current.firstElementChild,page],after:[null,page]})
   cancel.current=fold.close
   fold.release()
  }
  stack([])
 }
 useImperativeHandle(api,()=>({go,gather}))
 // A delayed frame must never leave the gathering sheet above the cover.
 useLayoutEffect(()=>{if(phase==='closing')cancel.current?.()},[phase])
 function move(delta,grab){
  const {index,count}=current.current,dest=index+delta
  if(delta<0)go(...previous(),grab)
  else if(dest>=count)go(tabs[section+1],0,grab)
  else go(tab,dest,grab)
 }
 function align(print,index){
  print.querySelector('.leaf-flow').style.transform='translateX(calc('+(-index)+' * (100% + '+gap+'px)))'
  print.querySelector('.sheet-folio').textContent=number(index+1)
 }
 function measure(anchor,reset=false){
  const el=flow.current
  if(!el?.clientWidth)return
  const change=request.current
  const step=el.getBoundingClientRect().width+gap
  const count=Math.max(1,Math.round((el.scrollWidth+gap)/step))
  let index=change?.page??(reset?0:current.current.index)
  if(!change&&anchor&&el.contains(anchor)&&anchor.getClientRects().length){
   const box=anchor.getBoundingClientRect()
   index=Math.floor((box.left+box.width/2-el.getBoundingClientRect().left)/step)
  }
  index=Math.max(0,Math.min(count-1,index))
  align(paper.current,index)
  if(current.current.index!==index||current.current.count!==count){
   current.current={index,count}
   setPage({index,count})
  }
  const frame=el.parentElement.getBoundingClientRect()
  const nodes=Array.from(el.querySelectorAll(interactive)).filter(node=>{
   const closed=node.closest('details:not([open])')
   return !closed||closed.firstElementChild===node
  })
  const hidden=nodes.map(node=>{
   const rect=node.getBoundingClientRect()
   return rect.width>0&&(rect.right<frame.left+1||rect.left>frame.right-1)
  })
  nodes.forEach((node,i)=>{if(node.inert!==hidden[i])node.inert=hidden[i]})

 }
 useLayoutEffect(()=>{
  const el=flow.current
  const target=el.querySelector('details[data-added][open] summary')
  measure(target)
  const resize=new ResizeObserver(()=>measure())
  resize.observe(el)
  const changes=new MutationObserver(()=>measure(el.contains(document.activeElement)?document.activeElement:null))
  changes.observe(el,{subtree:true,childList:true,characterData:true})
  const disclose=e=>measure(e.target.querySelector('summary'))
  const reflow=()=>measure()
  el.addEventListener('toggle',disclose,true)
  el.addEventListener('load',reflow,true)
  document.fonts?.addEventListener('loadingdone',reflow)
  return ()=>{
   resize.disconnect()
   changes.disconnect()
   el.removeEventListener('toggle',disclose,true)
   el.removeEventListener('load',reflow,true)
   document.fonts?.removeEventListener('loadingdone',reflow)
  }
 },[tab])
 useLayoutEffect(()=>{
  // Do not let an old filter reset a queued turn to a specific column.
  if(!request.current)measure(null,true)
 },[filter])
 useLayoutEffect(()=>{
  const change=request.current
  if(change)measure()
  if(left.current){
   const last=turned.at(-1)
   const position=current.current.index
   const sheet=position?paper.current:last?.print
   const copy=sheet&&printLeaf(sheet)
   if(copy)align(copy,position?position-1:last.index)
   left.current.replaceChildren(...(copy?[copy]:[]))
  }
  if(!change)return
  request.current=null
  const {grab,source,reverse,prior,oldLeft,restore}=change
  if(restore)return
  const dest=paper.current
  const fold=quiet()?null:curl(slot.current,{
   before:[oldLeft||null,source.print],after:[left.current?.firstElementChild||null,reverse?dest:null],
   reverse,held:!!grab,corner:grab?.corner
  })
  cancel.current=fold?.close
  if(grab){
   grab.fold=fold
   fold?.peel(grab.distance)
   grab.undo=()=>{
    request.current={page:source.index,restore:true}
    stack(prior)
    if(tab!==source.tab)turn(source.tab)
   }
  }else{
   window.dispatchEvent(new CustomEvent('lng-sound',{detail:'turn'}))
   fold?.release()
  }
 },[turned,index,count])
 useLayoutEffect(()=>{
  function reset(){touch.current=null;cancel.current?.()}
  window.addEventListener('resize',reset)
  return ()=>{window.removeEventListener('resize',reset);reset()}
 },[])
 useEffect(()=>{
  function keys(e){
   if(phase!=='open'||touch.current||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||
    e.target.closest('input,select,textarea,[contenteditable]'))return
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  }
  document.addEventListener('keydown',keys)
  return ()=>document.removeEventListener('keydown',keys)
 })
 function start(e){
  swiped.current=false
  if(phase!=='open'||e.button!==0||!e.isPrimary||e.target.closest('input,textarea,select,label,svg,[contenteditable]'))return
  const across=!!e.target.closest('.previous-leaf')
  if(!across&&e.target.closest('button,a')&&(e.pointerType==='mouse'||!paper.current.contains(e.target)))return
  const bounds=paper.current.getBoundingClientRect()
  touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,across,corner:e.clientY<bounds.top+bounds.height/2?'t':'b'}
 }
 function drag(e){
  const point=touch.current
  if(!point||point.id!==e.pointerId)return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  if(!point.started){
   if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){touch.current=null;return}
   if(point.across&&dx<0||Math.abs(dx)<10||Math.abs(dx)<1.5*Math.abs(dy))return
   const {index,count}=current.current
   if(dx>0?!index&&!section:index===count-1&&section===tabs.length-1)return
   e.currentTarget.setPointerCapture(e.pointerId)
   point.started=true
   point.distance=Math.abs(dx)
   if(point.across&&facing)go(facing.tab,facing.index,point)
   else move(dx<0?1:-1,point)
  }
  swiped.current=true
  const selection=window.getSelection()
  if(selection?.anchorNode&&slot.current.parentElement.contains(selection.anchorNode))selection.removeAllRanges()
  point.distance=Math.max(2,dx*(point.reverse?1:-1))
  point.fold?.peel(point.distance)
 }
 function stop(e){
  const point=touch.current
  if(!point||point.id!==e.pointerId)return
  touch.current=null
  const dx=e.clientX-point.x
  const commit=e.type==='pointerup'&&Math.abs(dx)>Math.min(52,paper.current.clientWidth*.14)&&
   Math.abs(dx)>1.35*Math.abs(e.clientY-point.y)
  if(!point.started){
   if(commit&&(!point.across||dx>0)){swiped.current=true;move(dx<0?1:-1)}
   return
  }
  const finish=commit&&point.reverse===(dx>0)
  if(finish)window.dispatchEvent(new CustomEvent('lng-sound',{detail:'turn'}))
  else point.undo?.()
  point.fold?.release(finish)
 }
 const gestures={
  onPointerDownCapture:()=>cancel.current?.(),onPointerDown:start,onPointerMove:drag,onPointerUp:stop,onPointerCancel:stop,
  onLostPointerCapture:e=>{if(e.target===e.currentTarget)stop(e)},
  onClickCapture:e=>{if(swiped.current&&e.detail){e.preventDefault();e.stopPropagation();swiped.current=false}}
 }
 const controls=<nav className="leaf-controls" aria-label="Dossier pages">
  {shortcuts}
  <button disabled={!section&&!index} onClick={()=>move(-1)}>‹ Previous</button>
  <span className="leaf-number" aria-live="polite">
   <b>{tab}</b>
   {count>1?<label className="page-picker">
    {number(index+1)} / {number(count)} ▾
    <select aria-label={'Choose a page in '+tab} value={index} onChange={e=>go(tab,+e.target.value)}>
     {Array.from({length:count},(_,n)=><option key={n} value={n}>{'Page '+(n+1)+' of '+count}</option>)}
    </select>
   </label>:<span>01 / 01</span>}
  </span>
  <button disabled={section===tabs.length-1&&index===count-1} onClick={()=>move(1)}>Next page ›</button>
  {reference}
 </nav>
 return <>
  <div className="binder-tools">{controls}{head}</div>
  <div className="file-board" style={{'--filed':Math.min(5,turned.length+index),'--unread':Math.min(5,count-index-1+tabs.length-section-1)}}>
   <div className="rings" aria-hidden="true"><i/><i/><i/><i/></div>
   <div className="file-leaf" {...gestures}>
    <div ref={paper} className="leaf-paper" data-section={tab}>
     <div className="paper-heading"><span>L&amp;G　/　{serial}</span><b>{tab}</b></div>
     {tools}
     <div className="leaf-window">
      <div ref={flow} className="leaf-flow" style={{columnGap:gap}}>{children}</div>
     </div>
     <div className="paper-foot"><span>Personnel　/　Private</span><span>◆　<span className="sheet-folio">{number(index+1)}</span>　◆</span></div>
    </div>
   </div>
   <aside className="inside-cover" aria-label="Turned pages" {...gestures}>
    <div className="file-pocket" aria-hidden="true"/>
    {phase==='open'&&<div className="file-print" ref={left} aria-hidden="true" inert=""/>}
    {phase==='open'&&facing&&<>
     <button className="previous-leaf" aria-label="Turn back from the rings"
      title={'Return to '+facing.tab+' · '+number(facing.index+1)} onClick={()=>go(facing.tab,facing.index)}>‹</button>
    </>}
   </aside>
   <div className="turn-layer" aria-hidden="true" ref={slot} inert=""/>
   {cover}
  </div>
 </>
})
