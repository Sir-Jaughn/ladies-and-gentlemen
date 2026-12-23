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

function curl(slot,before,after,reverse){
 const book=document.createElement('div')
 const {width,height,top,bottom}=after.getBoundingClientRect()
 const next=printLeaf(after)
 book.className='paper-turn'
 book.append(...(reverse?[next,before]:[before,next]))
 slot.append(book)
 const corner=(bottom-innerHeight>Math.max(0,-top)?'t':'b')+(reverse?'l':'r')
 const source=reverse?2:1,turn=$(book),moving=$(book.children[source-1])
 const duration=640
 let timeout
 function close(){
  clearTimeout(timeout)
  if(!book.isConnected)return
  moving.animatef(false)
  turn.remove()
 }
 try{
  turn.turn({width,height,page:source,display:'single',acceleration:true,gradients:true,elevation:3,duration})
  moving.one('end',()=>queueMicrotask(close))
  timeout=setTimeout(close,duration+300)
  moving.flip('peel',corner,reverse?3:width-3,corner[0]==='t'?3:height-3,false)
  moving.flip('turnPage',corner)
  return close
 }catch{
  close()
  const swing=after.animate([
   {transformOrigin:reverse?'right':'left',transform:'perspective(2000px) rotateY('+(reverse?-75:75)+'deg)',filter:'brightness(.7)'},
   {transformOrigin:reverse?'right':'left',transform:'none',filter:'brightness(1)'}
  ],{duration,easing:'ease-out'})
  return ()=>swing.cancel()
 }
}

// CSS columns lay the content out once in page-sized fragments. Only the
// visible page participates in keyboard navigation. Keep a disclosure or
// input on screen if opening it moves the row to the following page.
const interactive='a[href],button,summary,input,select,textarea,[tabindex]'
const gap=32
const number=v=>String(v).padStart(2,'0')
export const FlipPage=forwardRef(function FlipPage({tab,tabs,turn,head,tools,filter,children},api){
 const paper=useRef(null),flow=useRef(null),slot=useRef(null),touch=useRef(null)
 const swiped=useRef(false)
 const request=useRef(null),last=useRef(null),cancel=useRef(null)
 const [{index,count},setPage]=useState({index:0,count:1})
 const current=useRef({index:0,count:1})
 const section=tabs.indexOf(tab)
 function go(target,page=0){
  if(!target)return
  if(tab===target&&current.current.index===page)return
  cancel.current?.()
  request.current={page,reverse:target===tab?page<current.current.index:tabs.indexOf(target)<section,old:printLeaf(paper.current)}
  if(target===tab)measure()
  else turn(target)
 }
 useImperativeHandle(api,()=>({go}))
 function move(delta){
  const {index,count}=current.current,dest=index+delta
  if(dest<0)go(tabs[section-1],Infinity)
  else if(dest>=count)go(tabs[section+1])
  else go(tab,dest)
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
   last.current=change
   // Commit the new page counter before photographing the incoming sheet.
   queueMicrotask(()=>{
    if(last.current!==change||!paper.current)return
    last.current=null
    cancel.current=curl(slot.current,change.old,paper.current,change.reverse)
   })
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
 useEffect(()=>()=>{last.current=null;cancel.current?.()},[])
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
  if(e.pointerType==='mouse'&&e.target.closest('a,button'))return
  touch.current=[e.pointerId,e.clientX,e.clientY]
 }
 function stop(e){
  const from=touch.current
  touch.current=null
  if(!from||from[0]!==e.pointerId)return
  const dx=e.clientX-from[1]
  if(Math.abs(dx)>52&&Math.abs(dx)>1.5*Math.abs(e.clientY-from[2])){
   swiped.current=true
   move(dx<0?1:-1)
  }
 }
 const controls=(bottom=false)=><nav className={'leaf-controls'+(bottom?' leaf-end':'')} aria-label={bottom?'Foot of page':'Dossier pages'}>
  <button disabled={!section&&!index} onClick={()=>move(-1)}>‹ Previous</button>
  <span className="leaf-number" aria-live={bottom?'off':'polite'}>
   <b>{tab}</b>
   {count>1?<label className="page-picker">
    {number(index+1)} / {number(count)} ▾
    <select aria-label={'Choose a page in '+tab} value={index} onChange={e=>go(tab,+e.target.value)}>
     {Array.from({length:count},(_,n)=><option key={n} value={n}>{'Page '+(n+1)+' of '+count}</option>)}
    </select>
   </label>:<span>01 / 01</span>}
  </span>
  <button disabled={section===tabs.length-1&&index===count-1} onClick={()=>move(1)}>Next page ›</button>
 </nav>
 return <>
  <div className="file-leaf" ref={paper} onPointerDownCapture={()=>cancel.current?.()} onPointerDown={start} onPointerUp={stop} onPointerCancel={()=>touch.current=null}
    onClickCapture={e=>{if(swiped.current&&e.detail){e.preventDefault();e.stopPropagation();swiped.current=false}}}>
   {head}
   {controls()}
   {tools}
   <div className="leaf-window">
    <div ref={flow} className="leaf-flow" style={{columnGap:gap}}>{children}</div>
   </div>
   {controls(true)}
  </div>
  <div className="turn-layer" aria-hidden="true" ref={slot} inert=""/>
 </>
})
