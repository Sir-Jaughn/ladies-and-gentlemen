import React,{forwardRef,useEffect,useImperativeHandle,useLayoutEffect,useRef,useState} from 'react'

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

// The left side is an inert reading copy. Record only the visible column,
// never hidden fields, the rest of the skill list or duplicate form controls.
function impression(paper,tab,index){
 const frame=paper.querySelector('.leaf-window').getBoundingClientRect()
 const rows=[],flow=paper.querySelector('.leaf-flow')
 const visible=node=>Array.from(node.getClientRects()).some(r=>
  r.width&&r.height&&r.right>frame.left+2&&r.left<frame.right-2&&r.bottom>frame.top&&r.top<frame.bottom)
 for(const node of flow.querySelectorAll('h3,h4,.skill,.pair,.view-value,.calculated>div,label,p,li,summary,.inventory-plate,article>h5')){
  if(!visible(node)||node.parentElement.closest('.skill,.pair,.view-value,.calculated>div,label,.inventory-plate'))continue
  const control=node.querySelector('input:not([type=hidden]),textarea,select')
  let title=node.innerText.trim().split('\n')[0],value=''
  if(node.matches('.skill,.pair'))title=node.querySelector('summary')?.innerText||title
  if(control){
   value=control.tagName==='SELECT'?control.selectedOptions[0]?.textContent:control.type==='checkbox'?(control.checked?'Yes':'No'):control.value
  }else value=node.querySelector('output,strong')?.innerText||''
  if(!title)continue
  if(value&&title.endsWith(value))title=title.slice(0,-value.length).trim()
  rows.push({title:title.slice(0,110),value:value?.slice(0,90),header:node.matches('h3,h4')})
 }
 return {tab,index,rows}
}

// A leaf has two separate faces hinged at the rings. On a backwards turn
// the old print stays underneath until the incoming live column lands.
function curl(slot,leaf,reverse){
 const turn=document.createElement('div'),back=document.createElement('div')
 const {width,height}=leaf.getBoundingClientRect()
 slot.style.top=leaf.offsetTop+'px'
 slot.style.height=height+'px'
 const print=()=>{const page=printLeaf(leaf);page.style.width=width+'px';page.style.height=height+'px';return page}
 const original=print()
 const facing=slot.parentElement.querySelector('.previous-leaf .copied-lines')
 turn.className='paper-turn held'
 turn.dataset.direction=reverse?'previous':'next'
 back.className='leaf-verso'
 const front=document.createElement('div')
 front.className='leaf-recto'
 if(reverse){
  original.classList.add('leaf-under')
  slot.append(original)
  if(facing){
   back.append(facing.cloneNode(true))
   front.append(facing.cloneNode(true))
  }
 }else{
  front.append(original)
  back.append(original.cloneNode(true))
 }
 turn.append(front,back)
 slot.append(turn)
 let animation,closed=false,progress=0
 const pose=p=>'perspective('+Math.max(width*3,1800)+'px) rotateY('+(-180*p)+'deg)'
 const place=p=>{turn.style.transform=pose(p)}
 place(reverse?1:0)
 function close(){
  if(closed)return
  closed=true
  animation?.cancel()
  original.remove()
  turn.remove()
 }
 function peel(distance){
  // Even a short backwards pull needs to expose the incoming face.
  progress=Math.min(.94,(distance/width)**.58)
  place(reverse?1-progress:progress)
 }
 function release(commit){
  if(closed)return
  turn.classList.remove('held')
  // The new tab may have been installed by React only this frame.
  if(reverse&&commit)front.replaceChildren(print())
  const start=reverse?1-progress:progress,end=reverse===commit?0:1
  if(!turn.animate||document.documentElement.dataset.motion==='quiet'){close();return}
  animation=turn.animate([start,(start+end)/2,end].map((p,i)=>({
   transform:pose(p),
   boxShadow:'0 8px '+(i===1?38:5)+'px #32160333'
  })),{duration:commit?Math.max(230,570*(1-progress)):240,easing:'cubic-bezier(.32,.08,.26,1)',fill:'forwards'})
  animation.onfinish=close
 }
 return {reverse,peel,release,close}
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
 const [turned,stack]=useState([])
 const section=tabs.indexOf(tab)
 const order=t=>tabs.indexOf(t)
 const facing=turned.findLast(p=>order(p.tab)<section||p.tab===tab&&p.index<index)
 const preceding=facing?.tab||(index?tab:tabs[section-1])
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
  const source=reverse?null:impression(paper.current,tab,current.current.index)
  stack(list=>{
   const kept=list.filter(p=>order(p.tab)<order(target)||p.tab===target&&p.index<page)
   return reverse?kept:[...kept.filter(p=>p.tab!==tab||p.index!==source.index),source].slice(-60)
  })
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
  const across=!!e.target.closest('.previous-leaf')
  if(!across&&e.target.closest('button,a')&&(e.pointerType==='mouse'||!paper.current.contains(e.target)))return
  touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,across}
 }
 function drag(e){
  const point=touch.current
  if(!point||point.id!==e.pointerId)return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  if(!point.fold){
   if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){touch.current=null;return}
   if(point.across&&dx<0)return
   if(Math.abs(dx)<10||Math.abs(dx)<1.5*Math.abs(dy))return
   const {index,count}=current.current
   if(dx>0?!index&&!section:index===count-1&&section===tabs.length-1)return
   e.currentTarget.setPointerCapture(e.pointerId)
   point.fold=curl(slot.current,paper.current,dx>0)
   cancel.current=point.fold.close
  }
  swiped.current=true
  const selection=window.getSelection()
  if(selection?.anchorNode&&slot.current.parentElement.contains(selection.anchorNode))selection.removeAllRanges()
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
   if(point.across&&dx>0&&facing)go(facing.tab,facing.index,point.fold)
   else if(!point.across||dx>0)move(dx<0?1:-1,point.fold)
  }else point.fold?.release(false)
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
  <aside className="inside-cover" aria-label="Turned pages" {...gestures}>
   <div className="file-pocket" aria-hidden="true"/>
   {preceding&&<button className="previous-leaf" aria-label="Turn back from the rings" onClick={()=>facing?go(facing.tab,facing.index):move(-1)}>
    <span className="leaf-register">Ladies &amp; Gentlemen　/　File copy</span>
    <strong>{preceding}</strong>
    <span className="copied-lines">{facing?.rows.map(({title,value,header},i)=>
     <span key={i} className={header?'copy-heading':''}><span>{title}</span><b>{value}</b></span>)}</span>
    <span className="copy-foot">{facing?number(facing.index+1):index?number(index):'◆'}　·　Turn back　›</span>
   </button>}
  </aside>
  <div className="file-leaf" {...gestures}>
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
