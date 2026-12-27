import React,{useLayoutEffect,useRef,useState} from 'react'
import {clamp,fonts,number} from '../services/journal.mjs'

const base=import.meta.env.BASE_URL+'art/'
export function Crest({name}){
 if(name==='Agency')return <img className="j-crest" src={base+'monogram.svg'} alt="L&G"/>
 return <svg className="j-crest" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="48"/><circle cx="60" cy="60" r="45" strokeDasharray="1 3"/>
  <path d="M2 60h18m80 0h18M60 2v18m0 80v18"/>
  {name==='Compass'?<g transform="rotate(18 60 60)"><path d="M60 13 68 52 107 60 68 68 60 107 52 68 13 60 52 52Z M60 13v94M13 60h94M32 32l56 56M32 88l56-56"/><circle cx="60" cy="60" r="9" fill="currentColor"/></g>:
   name==='Eye'?<><path d="M21 60Q60 20 99 60Q60 100 21 60ZM36 38 60 22 84 38M36 82 60 98 84 82"/><circle cx="60" cy="60" r="15"/><circle cx="60" cy="60" r="7" fill="currentColor"/></>:
    [1,-1].map(d=><g key={d} transform={'translate(60 0) scale('+d+' 1)'}><path d="M0 86Q-7 56 0 47Q7 56 0 86ZM0 50Q2 35 12 31M2 56Q29 32 39 45Q39 62 22 63Q38 82 13 88Q5 85 2 65M3 64Q12 60 23 63M3 60 39 45M4 67 15 86"/><circle cx="18" cy="75" r="4"/></g>)}
 </svg>
}
export function Binding({binding,title,agent}){
 return <div className="j-cover" data-fabric={binding.fabric} style={{'--cloth':binding.color}}>
  <div className="j-gild"><span>Ladies &amp; Gentlemen</span>
   <Crest name={binding.crest}/>
   <strong>{title||'Field journal'}</strong>
   <i>{agent||'Personal volume'}</i>
   <span>Blackwood &nbsp; ◆ &nbsp; 1932</span>
  </div>
 </div>
}

function paint(ctx,s,start=0){
 const {points:p,pen,color,width}=s
 ctx.save()
 ctx.strokeStyle=ctx.fillStyle=color
 ctx.lineCap=ctx.lineJoin='round'
 if(pen==='Eraser')ctx.globalCompositeOperation='destination-out'
 if(pen==='Highlighter'){ctx.globalAlpha=.28;ctx.lineCap='square'}
 const size=i=>{
  const pressure=p[i+2]/100
  if(pen==='Eraser')return Math.max(16,width*3)
  if(pen==='Highlighter')return width*4+10
  if(pen==='Brush')return width*(.45+pressure*3.5)
  if(pen==='Pencil')return width*(.25+pressure*.6)
  return width*(.36+pressure)
 }
 if(!start&&p.length===3){
  ctx.beginPath();ctx.arc(p[0],p[1],size(0)/2,0,2*Math.PI);ctx.fill()
 }
 if(pen==='Highlighter'){
  ctx.beginPath();ctx.lineWidth=size(0);ctx.moveTo(p[0],p[1])
  for(let i=3;i<p.length;i+=3)ctx.lineTo(p[i],p[i+1])
  ctx.stroke()
 }else for(let i=Math.max(3,start);i<p.length;i+=3){
  const stroke=(dx,dy)=>{
   ctx.beginPath();ctx.moveTo(p[i-3]+dx,p[i-2]+dy);ctx.lineTo(p[i]+dx,p[i+1]+dy);ctx.stroke()
  }
  ctx.lineWidth=size(i)
  if(pen==='Pencil'){
   // Reproducible broken graphite edges survive zoom and a reload.
   ctx.globalAlpha=.44;stroke(0,0)
   const d=ctx.lineWidth*.55
   ctx.globalAlpha=.21;ctx.lineWidth*=.45
   stroke(Math.sin(i)*d,Math.cos(i)*d);stroke(-d,d*.6)
  }else{
   if(pen==='Fountain pen')ctx.lineWidth*=.7+.6*Math.abs(Math.sin(Math.atan2(p[i+1]-p[i-2],p[i]-p[i-3])+.3))
   stroke(0,0)
  }
 }
 ctx.restore()
}
function Ink({strokes,brush,onStroke}){
 const ref=useRef(null),drag=useRef(null)
 const redraw=()=>{
  const ctx=ref.current.getContext('2d')
  ctx.clearRect(0,0,1000,1340)
  for(const s of strokes)paint(ctx,s)
 }
 useLayoutEffect(()=>{drag.current=null;redraw()},[strokes])
 function trace(e){
  const line=drag.current
  if(!line||line.id!==e.pointerId)return
  const rect=ref.current.getBoundingClientRect(),p=line.stroke.points,at=p.length
  const events=e.nativeEvent.getCoalescedEvents?.()
  for(const ev of events?.length?events:[e]){
   const x=clamp(Math.round((ev.clientX-rect.left)*1000/rect.width),0,1000)
   const y=clamp(Math.round((ev.clientY-rect.top)*1340/rect.height),0,1340)
   if(p.length&&Math.hypot(x-p.at(-3),y-p.at(-2))<1.6)continue
   p.push(x,y,ev.pointerType==='pen'?Math.round(100*(ev.pressure||.35)):55)
  }
  if(p.length===at)return
  const ctx=ref.current.getContext('2d')
  if(line.under){ctx.clearRect(0,0,1000,1340);ctx.drawImage(line.under,0,0)}
  paint(ctx,line.stroke,at)
 }
 function begin(e){
  if(!onStroke||e.button!==0||!e.isPrimary||drag.current)return
  e.currentTarget.setPointerCapture(e.pointerId)
  const stroke={...brush,points:[]}
  const line=drag.current={id:e.pointerId,stroke}
  if(stroke.pen==='Highlighter'){
   line.under=ref.current.cloneNode()
   line.under.getContext('2d').drawImage(ref.current,0,0)
  }
  trace(e)
 }
 function stop(e){
  const line=drag.current
  if(line?.id!==e.pointerId)return
  if(e.type==='pointerup')trace(e)
  drag.current=null
  if(e.type==='pointercancel'||!onStroke?.(line.stroke))redraw()
 }
 return <canvas ref={ref} width="1000" height="1340" className="j-sketch" aria-label={onStroke?'Sketch on page':'Ink drawing'}
  onPointerDown={begin} onPointerMove={trace} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}/>
}

function Attachment({item:i,selected,pick,place}){
 const held=useRef(null)
 function begin(e){
  if(!pick||e.button!==0||!e.isPrimary)return
  pick()
  e.currentTarget.setPointerCapture(e.pointerId)
  held.current={x:e.clientX,y:e.clientY,id:e.pointerId,rect:e.currentTarget.parentElement.getBoundingClientRect()}
 }
 function move(e){
  const d=held.current
  if(!d||d.id!==e.pointerId)return
  const x=clamp(i.x+100*(e.clientX-d.x)/d.rect.width,7,93)
  const y=clamp(i.y+100*(e.clientY-d.y)/d.rect.height,7,93)
  Object.assign(e.currentTarget.style,{left:x+'%',top:y+'%'})
  d.destination={x,y}
 }
 function finish(e){
  const d=held.current
  if(!d||d.id!==e.pointerId)return
  held.current=null
  if(d.destination&&e.type!=='pointercancel')place(d.destination)
  else Object.assign(e.currentTarget.style,{left:i.x+'%',top:i.y+'%'})
 }
 return <div className={'j-piece '+i.kind+(selected?' picked':'')} data-item={i.kind==='stamp'?i.name:undefined}
  role={pick?'button':undefined} tabIndex={pick?0:undefined} aria-label={i.name||'Photograph'}
  style={{left:i.x+'%',top:i.y+'%',width:i.width+'%',transform:'translate(-50%,-50%) rotate('+i.angle+'deg)',fontSize:(i.width/12)+'cqw'}}
  onPointerDown={begin} onPointerMove={move} onPointerUp={finish} onLostPointerCapture={finish} onPointerCancel={finish}
  onKeyDown={e=>{
   if(!pick)return
   if(['Enter',' '].includes(e.key)){e.preventDefault();pick()}
   const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
   if(dir){e.preventDefault();pick();place({x:clamp(i.x+dir[0],7,93),y:clamp(i.y+dir[1],7,93)})}
  }}>
  {i.kind==='photo'?<img src={i.src} draggable="false" alt="Attached photograph"/>:
   i.kind==='caption'?<span>{i.name}</span>:
   i.name==='Blackwood'?<img src={base+'frontispiece.webp'} alt="Blackwood manor"/>:
   i.name==='L&G seal'?<b>L&amp;G</b>:
   ['Compass','Moth','Eye'].includes(i.name)?<Crest name={i.name}/>:<span>{i.name}</span>}
 </div>
}

// Measure inside the actual page container so the handwriting, paper width
// and line height match. Never edit the live value while probing for a fit.
function lastLine(field){
 const probe=field.cloneNode(false)
 probe.style.cssText='position:absolute;inset:0;visibility:hidden;overflow:hidden'
 field.parentNode.append(probe)
 const text=field.value
 let lo=0,hi=text.length
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2)
  probe.value=text.slice(0,mid)
  if(probe.scrollHeight>probe.clientHeight+1)hi=mid-1
  else lo=mid
 }
 probe.remove()
 if(lo===text.length)return lo
 if(/[\ud800-\udbff]/.test(text[lo-1]))lo--
 const boundary=text.slice(0,lo).search(/\S+$/)
 return boundary>lo*.7?boundary:lo
}

export function Leaf({page:p,n,binding,tool,brush,active,select,change,selected,pick,report,carry}){
 const area=useRef(null)
 const [full,fullPage]=useState(false)
 const write=tool==='Write',arrange=tool==='Attach'
 useLayoutEffect(()=>{
  if(!area.current)return
  const check=()=>{const node=area.current;if(node)fullPage(node.scrollHeight>node.clientHeight+3)}
  const observer=new ResizeObserver(check)
  observer.observe(area.current)
  document.fonts.ready.then(check)
  check()
  return ()=>observer.disconnect()
 },[p.text,p.font,p.size,binding.font])
 return <div className="j-paper" data-n={n} data-side={n%2?'right':'left'} data-tool={tool} data-active={active||undefined}
   onPointerDownCapture={select} onFocusCapture={select} style={{'--stock':binding.stock}}>
  <div className="j-writing" data-rule={binding.rule} style={{'--line':(p.size*1.4/5)+'cqw','--typeface':fonts[p.font||binding.font],'--font-size':(p.size/5)+'cqw','--text-ink':p.color}}>
   <textarea ref={area} aria-label={'Write on page '+n} readOnly={!write} tabIndex={write?0:-1} spellCheck="false"
    placeholder={write&&active&&!hasMarks(p)?'Begin writing…':''} value={p.text} maxLength={12000}
    onChange={e=>change({text:e.target.value},'typing')}/>
  </div>
  {p.items.map((item,index)=><Attachment key={index} item={item} selected={arrange&&active&&selected===index}
   pick={arrange?()=>pick(index):null} place={delta=>change({items:p.items.map((it,j)=>j===index?{...it,...delta}:it)})}/>)}
  <Ink strokes={p.strokes} brush={brush} onStroke={tool==='Draw'?line=>{
   if(p.strokes.length>=2000){report('This page has 2,000 strokes. Add a sheet to keep sketching.');return false}
   change({strokes:[...p.strokes,line]});return true
  }:null}/>
  <div className="j-number"><span>◆</span> {number(n)} <span>◆</span></div>
  {full&&(write?<button className="j-continue" onClick={()=>carry(lastLine(area.current))}>Continue on a blank page ›</button>:
   <div className="j-full">More text below · scroll in Write</div>)}
 </div>
}
function hasMarks(p){return p.strokes.length||p.items.length}
