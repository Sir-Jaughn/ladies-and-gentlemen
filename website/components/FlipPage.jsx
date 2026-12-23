import React,{forwardRef,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {curl,paperPoint,printLeaf,quiet} from './binder-turn.mjs'
import {bindPages,locate,neighbor,pathTo,spreadOf} from './binder-pages.mjs'

const interactive='a[href],button,summary,input,select,textarea,[tabindex]'
const blocked='button,input,textarea,select,option,label,a,summary,.sketch,[contenteditable],[role="button"]'
const number=v=>String(v).padStart(2,'0')
const narrow=()=>matchMedia('(max-width:1010px)').matches
// A held sheet tracks the pointer in either motion mode. Reduced motion
// still suppresses automatic navigation and shortens the drop after a drag.
const skipTurn=grab=>!grab?.started&&quiet()
const dropDuration=()=>quiet()?330:600

// Keep a single editable form for each section. When two adjacent columns
// share a spread the left window spans both pages across the empty gutter.
function limitFocus(flow){
 const frame=flow.parentElement.getBoundingClientRect()
 const nodes=Array.from(flow.querySelectorAll(interactive)).filter(node=>{
  const closed=node.closest('details:not([open])')
  return !closed||closed.firstElementChild===node
 })
 const hidden=nodes.map(node=>{
  const rect=node.getBoundingClientRect()
  return rect.width>0&&(rect.right<frame.left+1||rect.left>frame.right-1)
 })
 nodes.forEach((node,i)=>{if(node.inert!==hidden[i])node.inert=hidden[i]})
}

export const FlipPage=forwardRef(function FlipPage({tab,tabs,turn,head,tools,shortcuts,reference,filters,children,cover,serial,phase,close},api){
 const paper=useRef(null),slot=useRef(null),touch=useRef(null),swiped=useRef(false)
 const peek=useRef(null),active=useRef(null),previous=useRef(filters)
 const measured=useRef({}),waiting=useRef(null)
 const [counts,setCounts]=useState({}),[compact,setCompact]=useState(narrow)
 const [cursor,setCursor]=useState({tab,index:0}),[target,seek]=useState(null)
 const book=bindPages(tabs,counts),focus=locate(book,cursor),spread=spreadOf(focus)
 const {left,right}=compact?{left:null,right:focus}:book.spreads[spread]
 const shared=!!left&&left.tab===right?.tab
 const canBack=!!neighbor(book,focus,-1,compact),canNext=!!neighbor(book,focus,1,compact)
 const pages=[left,right].filter(p=>p&&!p.end)
 const source=name=>paper.current.querySelector(':scope > [data-section="'+name+'"]')
 function select(face){
  setCursor(face)
  turn(face.tab)
 }
 function print(face){
  const copy=printLeaf(source(face.end?'end':face.tab))
  copy.removeAttribute('data-side')
  copy.removeAttribute('data-span')
  copy.removeAttribute('aria-hidden')
  copy.dataset.page=face.end?'end':face.number
  if(!face.end){
   copy.style.setProperty('--column',face.index)
   copy.querySelector('.sheet-folio').textContent=number(face.number)
  }
  return copy
 }
 // All faces are already laid out. Wait for uncached portraits before
 // taking any of the four prints, including those on the hidden side.
 function ready(step){
  const sections=new Set([step.before,step.after].flatMap(s=>[s.left,s.right]).map(face=>face?.tab).filter(Boolean))
  const pending=[...sections].flatMap(name=>[...source(name).querySelectorAll('img')]).filter(img=>!img.complete)
  if(!pending.length)return true
  if(!waiting.current){
   const job=Promise.allSettled(pending.map(img=>img.decode()))
   waiting.current=job
   job.then(()=>{
    if(waiting.current!==job||!paper.current)return
    waiting.current=null
    measure()
    const point=touch.current
    if(point?.position&&!point.fold)peel(point)
    seek(next=>next&&{...next})
   })
  }
  return false
 }
 function lift(step,options){
  return curl(slot.current,{...step,compact,print,...options})
 }
 function discard(){
  active.current?.close()
  active.current=null
  peek.current=null
 }
 function interrupt(){
  drop()
  discard()
  seek(null)
 }
 function go(name,index=0){
  const section=book.sections[name]
  if(!section||phase!=='open'||touch.current?.started)return
  navigate(locate(book,{tab:name,index}))
 }
 function move(delta,grab){
  const next=neighbor(book,locate(book,target?.face??focus),delta,compact)
  if(next)navigate(next,grab)
 }
 function navigate(face,grab){
  if(phase!=='open')return
  if(!grab&&!target){drop();discard()}
  peek.current=null
  const steps=pathTo(book,focus,face,compact)
  if(!target&&(skipTurn(grab)||!steps.length)){discard();select(face);return}
  const duration=steps.length<=1?dropDuration():Math.max(75,Math.min(240,1000/steps.length))
  seek({face,grab,duration})
 }
 // Keep the selected tab, counter and editable spread together until the
 // paper lands. A distant jump traverses real intervening sheets in order.
 useLayoutEffect(()=>{
  if(!target||phase!=='open'||active.current&&active.current!==target.grab?.fold)return
  const to=locate(book,target.face)
  const [step]=pathTo(book,focus,to,compact)
  if(!step||skipTurn(target.grab)){
   discard()
   if(focus.number!==to.number)select(to)
   seek(null)
   return
  }
  if(!target.grab?.fold&&!ready(step))return
  const {grab,duration}=target
  const fold=grab?.fold??lift(step,{corner:grab?.corner,duration})
  if(!grab?.fold&&grab?.position)fold.peel(grab.position)
  active.current=fold
  window.dispatchEvent(new CustomEvent('lng-sound',{detail:'turn'}))
  fold.release(true,()=>{
   if(active.current!==fold)return
   active.current=null
   flushSync(()=>{
    select(step.focus)
    seek(latest=>latest===target&&step.focus.number===to.number?null:latest)
   })
  })
 })
 function gather(){
  interrupt()
  if(!spread||quiet())return false
  // The whole turned stack goes back together, exposing page 1 and the
  // lining. The outside faces belong to the first and last sheets in it.
  const first=book.pages[0]
  const fold=lift({before:book.spreads[spread],after:book.spreads[0],reverse:true,pan:false},{duration:285})
  active.current=fold
  fold.release(true,()=>{active.current=null})
  select(first)
  return true
 }
 useImperativeHandle(api,()=>({go,gather}))
 useLayoutEffect(()=>{if(phase==='closing')discard()},[phase])

 // Every section stays typeset at the same size as the live paper, including
 // across section boundaries. Reflow changes the binding, never the data.
 function measure(anchor){
  if(!paper.current?.clientWidth)return
  const sizes={}
  for(const el of paper.current.querySelectorAll(':scope > [data-section] .leaf-flow')){
   const page=el.closest('.leaf-paper'),name=page.dataset.section
   const rect=el.getBoundingClientRect(),gap=parseFloat(getComputedStyle(el).columnGap)
   const pitch=rect.width+gap
   if(!pitch)continue
   sizes[name]=Math.max(1,Math.round((el.scrollWidth+gap)/pitch))
   if(page.dataset.side==='parked')continue
   if(anchor&&el.contains(anchor)&&anchor.getClientRects().length){
    const box=anchor.getBoundingClientRect()
    const index=Math.max(0,Math.min(sizes[name]-1,Math.floor((box.left+box.width/2-rect.left)/pitch)))
    select({tab:name,index})
   }
   limitFocus(el)
  }
  if(tabs.some(name=>measured.current[name]!==sizes[name])){
   measured.current=sizes
   setCounts(sizes)
  }
 }
 useLayoutEffect(()=>{
  const el=paper.current
  measure(el.querySelector('details[data-added][open] summary'))
  const resize=new ResizeObserver(()=>measure())
  for(const flow of el.querySelectorAll('.leaf-flow'))resize.observe(flow)
  const changes=new MutationObserver(()=>measure(el.contains(document.activeElement)?document.activeElement:null))
  changes.observe(el,{subtree:true,childList:true,characterData:true})
  const disclose=e=>measure(e.target.querySelector('summary'))
  const reflow=()=>measure()
  const controller=new AbortController(),options={signal:controller.signal}
  el.addEventListener('toggle',disclose,{...options,capture:true})
  el.addEventListener('load',reflow,{...options,capture:true})
  document.fonts?.addEventListener('loadingdone',reflow,options)
  window.addEventListener('resize',()=>{interrupt();setCompact(narrow());measure()},options)
  window.addEventListener('blur',interrupt,options)
  window.addEventListener('scroll',withdraw,options)
  return ()=>{controller.abort();resize.disconnect();changes.disconnect();touch.current=null;waiting.current=null;discard()}
 },[])
 useLayoutEffect(()=>{
  const changed=Object.keys(filters).find(name=>filters[name]!==previous.current[name])
  previous.current=filters
  if(changed&&!target&&phase==='open'){
   discard()
   select({tab:changed,index:0})
  }else if(cursor.index!==focus.index||cursor.end!==focus.end)setCursor(focus)
  measure()
 })
 useEffect(()=>{
  function keys(e){
   if(e.key==='Escape'&&(peek.current||touch.current||target)){
    e.preventDefault()
    interrupt()
    return
   }
   withdraw()
   if(phase!=='open'||touch.current||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||
    e.target.closest?.('input,select,textarea,[contenteditable]'))return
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
  if(e.target.closest(blocked)&&!e.target.closest('.page-grip'))return null
  const box=slot.current.getBoundingClientRect(),width=box.width/2
  const rect={left:compact?box.right-width:box.left,right:box.right,top:box.top,bottom:box.bottom,height:box.height}
  const grip=e.target.closest('.page-grip')
  const back=grip?grip.matches('.grip-tl,.grip-bl'):compact?canBack&&e.clientX-rect.left<76:e.clientX<box.left+width
  return {back,rect,width,corner:cornerAt(e,back,rect)}
 }
 function catchLeaf(back,corner){
  const next=neighbor(book,focus,back?-1:1,compact)
  if(!next)return null
  const [step]=pathTo(book,focus,next,compact)
  if(!ready(step))return null
  discard()
  const fold=lift(step,{held:true,corner,duration:dropDuration()})
  active.current=fold
  return fold
 }
 function preview(e){
  if(phase!=='open'||quiet()||target||e.pointerType!=='mouse'||e.buttons||touch.current)return
  const side=surface(e)
  if(!side?.corner||!(side.back?canBack:canNext)){withdraw();return}
  const {back,corner,width}=side
  if(peek.current?.back===back&&peek.current.corner===corner)return
  if(!peek.current&&slot.current.firstChild)return
  const fold=catchLeaf(back,corner)
  if(!fold)return
  peek.current={fold,back,corner}
  const lift=Math.min(50,width/6)
  fold.peel({pull:lift,lift},true)
 }
 function rollback(fold){
  peek.current=null
  fold?.release(false,()=>{if(active.current===fold)active.current=null})
 }
 function withdraw(){
  if(peek.current&&!touch.current)rollback(peek.current.fold)
 }
 function tap(back,corner){
  if(target)return
  const lifted=peek.current
  const fold=lifted?.back===back&&lifted.corner===corner?lifted.fold:null
  if(!fold)discard()
  else fold.hold()
  move(back?-1:1,{corner,fold})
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
  if(phase!=='open'||target||e.button!==0)return
  const cover=!!e.target.closest('.swing-shut')
  const side=surface(e)
  if(!side&&!cover){withdraw();return}
  const {back,rect,corner}=side||{back:true,rect:slot.current.getBoundingClientRect()}
  const edge=!!corner&&(back?canBack:canNext)
  const fold=edge&&peek.current?.back===back&&peek.current.corner===corner?peek.current.fold:null
  if(!fold)discard()
  const holder=e.currentTarget
  // Capture the original grip immediately, even when the pointer leaves
  // the paper before the first move. A stationary tap still clicks it.
  const capture=e.target.closest('button')??holder
  if(e.isTrusted)capture.setPointerCapture(e.pointerId)
  holder.classList.add('paper-held')
  touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,holder,capture,
   rect,width:side?.width??rect.width/2,back,cover,edge,fold,held:fold?.hold(),
   corner:corner||(e.clientY<rect.top+rect.height/2?'t':'b')}
 }
 function drop(){
  const point=touch.current
  touch.current=null
  if(!point)return
  const {holder,capture,id}=point
  holder.classList.remove('paper-held')
  if(capture.hasPointerCapture(id))capture.releasePointerCapture(id)
 }
 function peel(point){
  point.fold??=catchLeaf(point.reverse,point.corner)
  point.fold?.peel(point.position)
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
   if(!point.reverse&&(point.cover||!canNext)){drop();withdraw();return}
   if(point.reverse&&!canBack)point.cover=true
   swiped.current=true
   point.started=true
   if(point.cover)return
   peek.current=null
  }
  // A quick flick can deliver its whole distance in pointerup. Use that
  // distance to decide the outcome, but animate from the last visible fold.
  if(point.cover||e.type==='pointerup')return
  point.position=paperPoint(point,e.clientX,e.clientY)
  peel(point)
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
   else if(!e.target.closest('button')&&(point.held||point.edge))tap(point.back,point.corner)
   return
  }
  const dx=(e.clientX-point.x)*(point.reverse?1:-1)
  const finish=up&&(dx>=Math.min(72,Math.max(42,point.width*.14))||dx>=32&&e.timeStamp-point.time<260)
  if(point.cover){
   if(finish&&dx>Math.abs(e.clientY-point.y))close()
   return
  }
  if(finish)move(point.reverse?-1:1,point)
  else rollback(point.fold)
 }
 const gestures={
  onPointerDown:start,onPointerMove:drag,onPointerUp:stop,onPointerCancel:stop,onPointerLeave:withdraw,
  onDragStart:e=>{if(touch.current)e.preventDefault()},
  onLostPointerCapture:e=>{if(e.target===touch.current?.capture)stop(e)},
  onClickCapture:e=>{if(swiped.current&&e.detail){e.preventDefault();e.stopPropagation();swiped.current=false}}
 }
 function sheet(name,face,side,frame=false){
  const parked=side==='parked'
  return <div key={frame?'facing-window':name} className="leaf-paper" data-section={frame?undefined:name}
   data-side={side} data-page={face?.number} data-span={!frame&&side==='left'&&shared?2:1}
   style={{'--column':face?.index??0}} inert={parked?'':undefined} aria-hidden={parked||undefined}>
   <div className="paper-heading"><span>L&amp;G　/　{serial}</span><b>{name}</b></div>
   {name==='Skills'&&tools}
   <div className="leaf-window">
    {!frame&&<div className="leaf-flow">{children(name)}</div>}
   </div>
   <div className="paper-foot"><span>Personnel　/　Private</span><span>◆　<span className="sheet-folio">{face?number(face.number):''}</span>　◆</span></div>
  </div>
 }
 const last=book.sheets.at(-1).back
 const range=pages.map(p=>number(p.number)).join('–')
 return <>
  <div className="binder-tools" aria-busy={!!target}>
   <nav className="leaf-controls" aria-label="Dossier pages">
    {shortcuts}
    <button disabled={!canBack} onClick={()=>move(-1)}>‹ Previous</button>
    <span className="leaf-number" aria-live="polite">
     <b>{focus.end?'Filed':focus.tab}</b>
     <label className="page-picker">
      {focus.end?'End of file':range+' / '+number(book.pages.length)} ▾
      <select aria-label="Choose a dossier page" value={focus.number}
       onChange={e=>navigate(book.pages[+e.target.value-1]??last)}>
       {book.pages.map(p=><option key={p.number} value={p.number}>{number(p.number)+' · '+p.tab}</option>)}
       {last.end&&<option value={last.number}>End of file</option>}
      </select>
     </label>
    </span>
    <button disabled={!canNext} onClick={()=>move(1)}>Next page ›</button>
    {reference}
   </nav>
   {head}
  </div>
  <div className="file-board" {...gestures} style={{'--filed':Math.min(5,spread),'--unread':Math.min(5,book.sheets.length-spread)}}>
   <div className="rings" aria-hidden="true"><i/><i/><i/><i/></div>
   <aside className={'inside-cover'+(canBack?' has-pages':'')} aria-label="Inside front cover">
    <div className="file-pocket" aria-hidden="true"/>
    {phase==='open'&&<button type="button" className="swing-shut" title="Click or drag right to close the folder"
     aria-label="Close from the inside cover" onClick={close}><span>Close file　›</span></button>}
    {corners(true)}
   </aside>
   <div className="file-leaf" ref={paper}>
    <div className="rear-lining" aria-label="Inside back cover" aria-hidden={!!right}><div className="file-pocket"/></div>
    {tabs.map(name=>{
     const face=pages.find(p=>p.tab===name)
     return sheet(name,face,!face?'parked':face===left?'left':'right')
    })}
    {shared&&sheet(right.tab,right,'right',true)}
    {last.end&&<div className="leaf-paper filing-mark" data-section="end" data-side={focus.end?compact?'right':'left':'parked'}
      data-page={focus.end?'end':undefined} aria-hidden={!focus.end}>
     <div className="paper-heading"><span>L&amp;G　/　{serial}</span><b>Records</b></div>
     <div className="end-stamp"><strong>End of file</strong><span>{book.pages.length} numbered pages</span></div>
     <div className="paper-foot"><span>Personnel　/　Private</span><span>◆</span></div>
    </div>}
    {corners(false)}
   </div>
   <div className="turn-layer" aria-hidden="true" ref={slot} inert=""/>
   {cover}
  </div>
 </>
})
