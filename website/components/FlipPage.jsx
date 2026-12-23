import React,{forwardRef,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import $ from '../../foundry-system/vendor/turn.mjs'

// Curl a disposable print of the current sheet. The live page underneath
// retains its focus, field values and pointer handlers during the turn.
function printLeaf(leaf){
 const copy=leaf.cloneNode(true)
 const originals=leaf.querySelectorAll('select')
 copy.querySelectorAll('select').forEach((s,i)=>s.selectedIndex=originals[i].selectedIndex)
 for(const node of copy.querySelectorAll('[id],[name],[for],[list],[autofocus],datalist')){
  if(node.localName==='datalist'){node.remove();continue}
  for(const k of ['id','name','for','list','autofocus'])node.removeAttribute(k)
 }
 return copy
}

// Only the loose paper moves. The transparent destination exposes the real
// next page, so its controls, drawings and computed column widths stay live.
function curl(slot,leaf,reverse,fromTop){
 const book=document.createElement('div')
 const {width,height,top,bottom}=leaf.getBoundingClientRect()
 slot.style.top=leaf.offsetTop+'px'
 slot.style.height=height+'px'
 // Turn.js measures the content box. Keep the page margins inside a
 // padding-free wrapper so the fold starts inside its true bottom corner.
 const before=document.createElement('div'),next=document.createElement('div')
 // Keep the columns at their measured size even while turn.js moves
 // the copy between its temporary wrappers.
 const copy=printLeaf(leaf)
 copy.style.width=width+'px'
 copy.style.height=height+'px'
 before.append(copy)
 book.className='paper-turn held'
 book.append(...(reverse?[next,before]:[before,next]))
 slot.append(book)
 const upper=fromTop??(bottom-innerHeight>Math.max(0,-top))
 const corner=(upper?'t':'b')+(reverse?'l':'r')
 const source=reverse?2:1,turn=$(book),moving=$(before)
 const duration=document.documentElement.dataset.motion==='quiet'?1:540
 let timeout,closed=false
 function close(){
  if(closed)return
  closed=true
  clearTimeout(timeout)
  moving.animatef(false)
  turn.remove()
 }
 function peel(distance){
  const x=Math.min(width*.86,distance)
  const y=Math.min(height*.34,3+x*.32)
  moving.flip('peel',corner,reverse?x:width-x,upper?y:height-y,false)
 }
 function release(commit){
  if(closed)return
  if(commit)book.classList.remove('held')
  timeout=setTimeout(close,duration+180)
  if(commit)moving.flip('turnPage',corner)
  else moving.flip('hideFoldedPage',true)
 }
 try{
  turn.turn({width,height,page:source,display:'single',acceleration:true,gradients:true,elevation:3,duration})
  moving.one('end',()=>queueMicrotask(close))
  peel(3)
  return {peel,release,close,reverse}
 }catch{
  close()
  // A browser without the curl effect can still navigate the sheet.
  let fallback
  return {reverse,peel(){},close(){fallback?.cancel()},release(commit){
   if(commit)fallback=leaf.animate([
    {transformOrigin:reverse?'right':'left',transform:'perspective(1400px) rotateY('+(reverse?-64:64)+'deg)',filter:'brightness(.83)'},
    {transformOrigin:reverse?'right':'left',transform:'none',filter:'brightness(1)'}
   ],{duration,easing:'ease-out'})
  }}
 }
}

// CSS columns lay the content out once in page-sized fragments. Only the
// visible page participates in keyboard navigation. Keep a disclosure or
// input on screen if opening it moves the row to the following page.
const interactive='a[href],button,summary,input,select,textarea,[tabindex]'
const gap=32
const number=v=>String(v).padStart(2,'0')
export const FlipPage=forwardRef(function FlipPage({tab,tabs,turn,head,tools,shortcuts,reference,filter,children},api){
 const paper=useRef(null),flow=useRef(null),slot=useRef(null),touch=useRef(null)
 const swiped=useRef(false)
 const request=useRef(null),cancel=useRef(null)
 const [{index,count},setPage]=useState({index:0,count:1})
 const current=useRef({index:0,count:1})
 const section=tabs.indexOf(tab)
 function go(target,page=0,held){
  if(!target)return
  // If another section was queued in this event, selecting the still
  // visible tab should keep it open and cancel the pending transition.
  if(target===tab&&request.current){
   request.current.fold.close()
   request.current=null
   turn(tab)
  }
  if(tab===target&&current.current.index===page)return
  if(!held)cancel.current?.()
  window.dispatchEvent(new CustomEvent('lng-sound',{detail:'turn'}))
  const reverse=target===tab?page<current.current.index:tabs.indexOf(target)<section
  const fold=held||curl(slot.current,paper.current,reverse)
  cancel.current=fold.close
  request.current={page,fold}
  if(target===tab)measure()
  else turn(target)
 }
 useImperativeHandle(api,()=>({go}))
 function move(delta,held){
  const {index,count}=current.current,dest=index+delta
  if(dest<0)go(tabs[section-1],Infinity,held)
  else if(dest>=count)go(tabs[section+1],0,held)
  else go(tab,dest,held)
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
  el.style.transform='translateX(calc('+(-index)+' * (100% + '+gap+'px)))'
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
  if(change){
   request.current=null
   change.fold.release(true)
  }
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
  measure(null,true)
 },[filter])
 useLayoutEffect(()=>{
  function reset(){touch.current=null;cancel.current?.()}
  window.addEventListener('resize',reset)
  return ()=>{window.removeEventListener('resize',reset);reset()}
 },[])
 useEffect(()=>{
  function keys(e){
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||
    e.target.closest('input,select,textarea,[contenteditable]'))return
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  }
  document.addEventListener('keydown',keys)
  return ()=>document.removeEventListener('keydown',keys)
 })
 function start(e){
  swiped.current=false
  if(e.button!==0||!e.isPrimary||e.target.closest('input,textarea,select,label,svg,[contenteditable]'))return
  if(e.target.closest('button,a')&&(e.pointerType==='mouse'||!paper.current.contains(e.target)))return
  const box=paper.current.getBoundingClientRect()
  touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,upper:e.clientY<box.top+box.height/2}
 }
 function drag(e){
  const point=touch.current
  if(!point||point.id!==e.pointerId)return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  if(!point.fold){
   if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){touch.current=null;return}
   if(Math.abs(dx)<10||Math.abs(dx)<1.5*Math.abs(dy))return
   const {index,count}=current.current
   if(dx>0?!index&&!section:index===count-1&&section===tabs.length-1)return
   e.currentTarget.setPointerCapture(e.pointerId)
   point.fold=curl(slot.current,paper.current,dx>0,point.upper)
   cancel.current=point.fold.close
  }
  swiped.current=true
  point.fold.peel(Math.max(3,dx*(point.fold.reverse?1:-1)))
 }
 function stop(e){
  const point=touch.current
  if(!point||point.id!==e.pointerId)return
  touch.current=null
  const dx=e.clientX-point.x
  if(e.type==='pointerup'&&Math.abs(dx)>Math.min(52,paper.current.clientWidth*.14)&&
    Math.abs(dx)>1.35*Math.abs(e.clientY-point.y)&&(!point.fold||point.fold.reverse===(dx>0))){
   swiped.current=true
   move(dx<0?1:-1,point.fold)
  }else point.fold?.release(false)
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
  <div className="file-leaf" onPointerDownCapture={()=>cancel.current?.()} onPointerDown={start} onPointerMove={drag} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={e=>{if(e.target===e.currentTarget)stop(e)}}
    onClickCapture={e=>{if(swiped.current&&e.detail){e.preventDefault();e.stopPropagation();swiped.current=false}}}>
   {head}
   <div ref={paper} className="leaf-paper">
    {tools}
    <div className="leaf-window">
     <div ref={flow} className="leaf-flow" style={{columnGap:gap}}>{children}</div>
    </div>
   </div>
   {controls}
  </div>
  <div className="turn-layer" aria-hidden="true" ref={slot} inert=""/>
 </>
})
