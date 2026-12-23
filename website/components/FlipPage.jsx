import React,{forwardRef,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'

import {flushSync} from 'react-dom'
import {curl,paperPoint,printLeaf,quiet} from './binder-turn.mjs'

// CSS columns lay the content out once in page-sized fragments. Only the
// visible page participates in keyboard navigation. Keep a disclosure or
// input on screen if opening it moves the row to the following page.
const interactive='a[href],button,summary,input,select,textarea,[tabindex]'
const blocked='button,input,textarea,select,option,label,a,summary,.sketch,[contenteditable],[role="button"]'
const gap=32
const number=v=>String(v).padStart(2,'0')
export const FlipPage=forwardRef(function FlipPage({tab,tabs,turn,head,tools,shortcuts,reference,filter,children,cover,serial,phase,close},api){
 const paper=useRef(null),flow=useRef(null),slot=useRef(null),touch=useRef(null)
 const swiped=useRef(false),peek=useRef(null)
 const request=useRef(null),cancel=useRef(null)
 const [{index,count},setPage]=useState({index:0,count:1})
 const current=useRef({index:0,count:1})
 const [turned,stack]=useState([])
 const [heldTools,setHeldTools]=useState(null)
 const section=tabs.indexOf(tab),left=useRef(null)
 const canBack=section>0||index>0,canNext=section<tabs.length-1||index<count-1
 const facing=index?{tab,index:index-1}:turned.at(-1)
 const previous=()=>facing?[facing.tab,facing.index]:[tabs[section-1],Infinity]

 function go(target,page=0,grab){
  if(!target||phase!=='open'||touch.current?.started&&!grab)return
  if(tab===target&&current.current.index===page&&!request.current)return
  if(grab?.fold)peek.current=null
  else cancel.current?.()
  if(!grab)drop()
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
  drop()
  cancel.current?.()
  request.current=null
  const hasPages=!!left.current?.firstElementChild
  if(!quiet()&&hasPages){
   const page=paper.current
   const fold=curl(slot.current,{reverse:true,collect:true,before:[left.current.firstElementChild,page],after:[null,page]})
   cancel.current=fold.close
   fold.release()
  }
  stack([])
  return hasPages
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
  // A hovered leaf stays in the reader when caught. Only its underlying
  // print changes when the next section has finished laying out.
  const under=reverse?left.current?.firstElementChild:null
  const fold=grab?.fold??(quiet()?null:curl(slot.current,{
   before:[oldLeft||(reverse?dest:null),source.print],after:[reverse?under:source.print,reverse?dest:null],
   reverse,held:!!grab&&!grab.tap,corner:grab?.corner
  }))
  if(grab?.fold)fold.setUnder(under)
  cancel.current=fold?.close
  if(grab?.position)fold?.peel(grab.position)
  if(grab&&!grab.tap){
   grab.fold=fold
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
  const controller=new AbortController(),options={signal:controller.signal}
  window.addEventListener('resize',interrupt,options)
  window.addEventListener('blur',interrupt,options)
  window.addEventListener('scroll',withdraw,options)
  return ()=>{controller.abort();touch.current=null;cancel.current?.()}
 },[])
 useEffect(()=>{
  function keys(e){
   if(e.key==='Escape'&&(peek.current||touch.current)){
    e.preventDefault()
    interrupt()
    return
   }
   withdraw()
   if(phase!=='open'||touch.current||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||
    e.target.closest('input,select,textarea,[contenteditable]'))return
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  }
  document.addEventListener('keydown',keys,true)
  return ()=>document.removeEventListener('keydown',keys,true)
 })
 // A wider corner can be caught anywhere on the paper. Controls and the
 // sketch pad still receive their own pointer and keyboard events.
 function cornerAt(e,back,rect){
  const grip=e.target.closest('.page-grip')
  if(grip)return grip.matches('.grip-tl,.grip-tr')?'t':'b'
  const inset=back?e.clientX-rect.left:rect.right-e.clientX
  if(inset<0||inset>100)return null
  return e.clientY<rect.top+100?'t':e.clientY>rect.bottom-100?'b':null
 }
 function surface(e){
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.closest('.swing-shut'))return null
  if(e.target.closest(blocked)&&!e.target.closest('.page-grip,.previous-leaf'))return null
  const box=slot.current.getBoundingClientRect(),width=box.width/2
  const compact=matchMedia('(max-width:1010px)').matches
  // The narrow layout hides the left half of the stage. Grab the visible
  // left edge instead of measuring from a full page offscreen.
  const rect={left:compact?box.right-width:box.left,right:box.right,top:box.top,bottom:box.bottom,height:box.height}
  const back=e.currentTarget===left.current?.parentElement||
   compact&&canBack&&e.clientX-rect.left<76&&!e.target.closest('.grip-tr,.grip-br')
  return {back,rect,width,corner:cornerAt(e,back,rect)}
 }
 function preview(e){
  if(phase!=='open'||quiet()||e.pointerType!=='mouse'||e.buttons||touch.current)return
  const side=surface(e)
  if(!side?.corner||!(side.back?canBack:canNext)){withdraw();return}
  const {back,corner,width}=side
  if(peek.current?.back===back&&peek.current.corner===corner)return
  if(!peek.current&&slot.current.firstChild)return
  cancel.current?.()
  const sheet=paper.current,prior=left.current?.firstElementChild
  if(back&&!prior)return
  // Show the neighboring column beneath a lifted corner without changing
  // the live controls, section or page number.
  let under=null
  if((!back&&index+1<count)||(back&&index>1)){
   under=printLeaf(sheet)
   align(under,back?index-2:index+1)
  }else if(back&&index===1)under=turned.at(-1)?.print
  const fold=curl(slot.current,{before:[prior,sheet],after:back?[under,prior]:[sheet,under],reverse:back,held:true,corner})
  const lift=Math.min(50,width/6)
  peek.current={fold,back,corner}
  cancel.current=()=>{peek.current=null;fold.close()}
  fold.peel({pull:lift,lift},true)
 }
 function withdraw(){
  if(!peek.current||touch.current)return
  peek.current.fold.release(false)
  peek.current=null
 }
 function tap(back,corner){
  const lifted=peek.current
  const fold=lifted?.back===back&&lifted.corner===corner?lifted.fold:null
  move(back?-1:1,{tap:true,corner,fold,position:fold?.hold()})
 }
 function corners(back){
  if(phase!=='open'||!(back?canBack:canNext))return null
  const label=back?'Previous page':'Next page'
  return ['t','b'].map(corner=><button key={corner} type="button"
   aria-label={label+' from '+(corner==='t'?'top':'bottom')+' corner'}
   title={label+' · Click or drag'}
   className={'page-grip grip-'+corner+(back?'l':'r')}
   onClick={()=>tap(back,corner)}/>)
 }
 function start(e){
  if(!e.isPrimary){interrupt();return}
  swiped.current=false
  if(phase!=='open'||e.button!==0)return
  const cover=!!e.target.closest('.swing-shut')
  const side=surface(e)
  if(!side&&!cover){withdraw();return}
  const {back,rect,corner}=side||{back:true,rect:slot.current.getBoundingClientRect()}
  const edge=!!corner&&(back?canBack:canNext)
  const fold=edge&&peek.current?.back===back&&peek.current.corner===corner?peek.current.fold:null
  if(!fold)cancel.current?.()
  const holder=e.currentTarget
  // Capture on the board for a text/photo pull. Leave buttons alone until
  // the pointer actually moves, so an ordinary click still works.
  if(e.isTrusted&&!e.target.closest('button'))holder.setPointerCapture(e.pointerId)
  holder.parentElement.classList.add('paper-held')
  touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,holder,
   rect,width:side?.width??rect.width/2,back,cover,edge,fold,held:fold?.hold(),
   corner:corner||(e.clientY<rect.top+rect.height/2?'t':'b')}
 }
 function drop(){
  const point=touch.current
  touch.current=null
  if(!point)return
  const {holder,id}=point
  holder.parentElement?.classList.remove('paper-held')
  if(holder.hasPointerCapture(id))holder.releasePointerCapture(id)
  if(point.started)setHeldTools(null)
 }
 function interrupt(){
  const point=touch.current
  drop()
  point?.undo?.()
  cancel.current?.()
 }
 function drag(e){
  const point=touch.current
  if(!point){if(e.type==='pointermove')preview(e);return}
  if(point.id!==e.pointerId)return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  if(!point.started){
   if(Math.abs(dx)<6&&Math.abs(dy)<7)return
   if(!point.edge&&Math.abs(dy)>Math.abs(dx)){drop();withdraw();return}
   point.reverse=point.edge?point.back:dx>0
   if(!point.reverse&&(point.holder===left.current?.parentElement||!canNext)){drop();withdraw();return}
   if(point.reverse&&!canBack)point.cover=true
   if(e.isTrusted&&e.type==='pointermove')point.holder.setPointerCapture(e.pointerId)
   swiped.current=true
   point.started=true
   if(point.cover)return
   point.position=paperPoint(point,e.clientX,e.clientY)
   // Lay out the destination beneath the fold in this event, even for a
   // flick with no intermediate move. The toolbar waits for release.
   flushSync(()=>{
    setHeldTools({head,controls})
    move(point.reverse?-1:1,point)
   })
   return
  }
  if(point.cover)return
  point.position=paperPoint(point,e.clientX,e.clientY)
  point.fold?.peel(point.position)
 }
 function stop(e){
  const point=touch.current
  if(!point||e.pointerId!==point.id)return
  const up=e.type==='pointerup'
  if(up)drag(e)
  if(!touch.current)return
  drop()
  if(!point.started){
   if(!up)withdraw()
   else if(point.held&&!e.target.closest('button'))tap(point.back,point.corner)
   return
  }
  const dx=(e.clientX-point.x)*(point.reverse?1:-1)
  const finish=up&&(dx>=Math.min(72,Math.max(42,point.width*.14))||dx>=32&&e.timeStamp-point.time<260)
  if(point.cover){
   if(finish&&dx>Math.abs(e.clientY-point.y))close()
   return
  }
  if(finish)window.dispatchEvent(new CustomEvent('lng-sound',{detail:'turn'}))
  else point.undo?.()
  point.fold?.release(finish)
 }
 const gestures={
  onPointerDown:start,onPointerMove:drag,onPointerUp:stop,onPointerCancel:stop,onPointerLeave:withdraw,
  onDragStart:e=>{if(touch.current)e.preventDefault()},
  onLostPointerCapture:e=>{if(e.target===e.currentTarget)stop(e)},
  onClickCapture:e=>{if(swiped.current&&e.detail){e.preventDefault();e.stopPropagation();swiped.current=false}}
 }
 const controls=<nav className="leaf-controls" aria-label="Dossier pages">
  {shortcuts}
  <button disabled={!canBack} onClick={()=>move(-1)}>‹ Previous</button>
  <span className="leaf-number" aria-live="polite">
   <b>{tab}</b>
   {count>1?<label className="page-picker">
    {number(index+1)} / {number(count)} ▾
    <select aria-label={'Choose a page in '+tab} value={index} onChange={e=>go(tab,+e.target.value)}>
     {Array.from({length:count},(_,n)=><option key={n} value={n}>{'Page '+(n+1)+' of '+count}</option>)}
    </select>
   </label>:<span>01 / 01</span>}
  </span>
  <button disabled={!canNext} onClick={()=>move(1)}>Next page ›</button>
  {reference}
 </nav>
 return <>
  <div className="binder-tools" inert={heldTools?'':undefined}>{heldTools?.controls??controls}{heldTools?.head??head}</div>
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
    {corners(false)}
   </div>
   <aside className={'inside-cover'+(facing?' has-pages':'')} aria-label="Inside cover and turned pages" {...gestures}>
    <div className="file-pocket" aria-hidden="true"/>
    {phase==='open'&&<div className="file-print" ref={left} aria-hidden="true" inert=""/>}
    {phase==='open'&&facing&&<button className="previous-leaf" aria-label="Turn back from the rings"
      title={'Return to '+facing.tab+' · '+number(facing.index+1)} onClick={()=>tap(true,peek.current?.corner||'b')}>‹</button>}
    {phase==='open'&&<button type="button" className="swing-shut" title="Click or drag right to close the folder"
     aria-label="Close from the inside cover" onClick={close}><span>Close file　›</span></button>}
    {corners(true)}
   </aside>
   <div className="turn-layer" aria-hidden="true" ref={slot} inert=""/>
   {cover}
  </div>
 </>
})
