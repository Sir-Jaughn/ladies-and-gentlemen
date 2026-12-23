// The same sheets, folds and corner geometry run in the portal and at the table.
// Each Foundry control has one live owner. Only inert prints go into the fold.
import {bindPages,locate,neighbor,pathTo,spreadOf} from './binder-pages.mjs'
import {esc} from './rules.mjs'

const folio=n=>String(n).padStart(2,'0')
const guide={bio:['Play guide','roleplay'],skills:['Skill checks','checks'],inventory:['Combat guide','combat'],powers:['Spell guide','spells'],journal:['Leveling','leveling'],token:['Token effects','salon']}
function record(a){
 const s=a.system,code=s.bio?.branch||'L&G'
 return {code:esc(code),file:esc(code+' · '+(s.recordID||a.id||'').slice(0,8).toUpperCase()),title:esc(a.name),
  role:esc([s.calling,s.bio?.specialty,s.group].filter(Boolean).join(' · ')),image:esc(a.img)}
}

export function fileHeading(a){
 const {code,file,title,role,image}=record(a)
 return `<div class="lng-record"><img src="${image}" alt=""><div><small>Confidential · Personnel record</small><strong>${title}</strong><small>${file}</small>${role}</div><b>${code}</b></div>`
}

export function binderMarkup(a,tabs){
 const {code,file,title,role,image}=record(a)
 const pockets=['l','r'].map(side=>['t','b'].map(corner=>`<button type="button" class="lng-corner ${corner} ${side}" data-edge="${side}" data-corner="${corner}" aria-label="${side==='l'?'Previous':'Next'} page from ${corner==='t'?'top':'bottom'} corner"></button>`).join('')).join('')
 return `<div class="lng-scroll lng-reader" data-section="bio" data-phase="closed">
  <div class="lng-book" tabindex="0" role="group" aria-label="Personnel file">
   <div class="lng-board front"></div><div class="lng-board rear"></div>
   <div class="lng-stack"></div>
   <div class="lng-rings" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   <div class="lng-turn" inert aria-hidden="true"></div>
   <button type="button" data-binding="close" aria-label="Close file">Close file ‹</button>
   ${pockets}
   <button type="button" data-binding="open" aria-label="Open file for ${title}">
    <span class="lng-jacket">
     <span class="lng-filetag">File ${file}</span>
     <small>Ladies &amp; Gentlemen</small>
     <img src="${image}" alt="" draggable="false">
     <strong>${title}</strong><span>${role}</span>
     <b>Personnel &nbsp; / &nbsp; Private</b>
     <span class="lng-imprint"><i>${code}</i>Open file &nbsp; ›</span>
    </span><span class="lng-inner"></span>
   </button>
   <div class="lng-gather" inert>${Object.entries(tabs).map(([key,[label,content]])=>
    `<div data-chapter="${key}" data-title="${label}">${content(a)}</div>`).join('')}</div>
   <template><section class="lng-folio">
    <div class="lng-running"><span>L&amp;G &nbsp; / &nbsp; ${file}</span><b></b></div>
    <div class="lng-ink"></div><div class="lng-running"><span>Personnel / Private</span><b></b></div>
   </section></template>
  </div>
 </div>`
}

export const pager=`<div class="lng-pager">
 <button data-binding="prev" type="button" aria-label="Previous page">‹ Prev</button>
 <select data-folio aria-label="Dossier page"></select>
 <button data-binding="next" type="button" aria-label="Next page">Next ›</button>
</div>`

// Keep labels, controls and their handlers intact when a window is resized.
// A long form becomes rows of two fields, so it can break between rows.
function blocks(source){
 const result=[]
 for(const child of [...source.children]){
  if(child.matches('.lng-two')&&child.children.length>2){
   while(child.firstElementChild){
    const row=child.cloneNode(false)
    row.append(...[...child.children].slice(0,2))
    result.push(row)
   }
   child.remove()
  }else result.push(child)
 }
 source.replaceChildren(...result)
 return result
}

export function bindDossier(root,state,select,{curl,paperPoint,printLeaf,quiet}){
 const get=s=>root.querySelector(s)
 const reader=get('.lng-reader'),board=get('.lng-book'),stack=get('.lng-stack'),slot=get('.lng-turn')
 const prev=get('[data-binding=prev]'),next=get('[data-binding=next]'),picker=get('[data-folio]')
 const cover=get('[data-binding=open]'),close=get('[data-binding=close]'),corners=[...root.querySelectorAll('[data-edge]')]
 const chapters=[...board.querySelectorAll('[data-chapter]')].map(el=>({el,key:el.dataset.chapter,label:el.dataset.title,rows:blocks(el)}))
 const tabs=chapters.map(c=>c.key),labels=Object.fromEntries(chapters.map(c=>[c.key,c.label]))
 const controller=new AbortController(),{signal}=controller
 const on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{signal,capture})
 const pages=new Map(),template=board.querySelector('template').content.firstElementChild
 let book,focus,compact,fold,drag,peek,busy=false,frame,coverTimer,resizeTimer,opening=false
 const adjacent=d=>neighbor(book,focus,d,compact)
 const visible=()=>reader.dataset.phase==='open'
 const page=face=>pages.get(face.number)
 const update=face=>{
  focus=face
  state.focus={tab:face.tab,index:face.index,end:face.end}
  select(face.tab)
  reader.dataset.section=face.tab
  const spread=book.spreads[spreadOf(face)]
  for(const leaf of pages.values()){
   const side=compact?(leaf===page(face)?'right':null):
    spread.left&&leaf===page(spread.left)?'left':spread.right&&leaf===page(spread.right)?'right':null
   leaf.hidden=!side
   if(side)leaf.dataset.side=side
   else delete leaf.dataset.side
  }
  for(const button of root.querySelectorAll('.lng-tabs [data-lng=tab]')){
   const active=button.dataset.arg===face.tab
   button.classList.toggle('active',active)
   button.setAttribute('aria-pressed',String(active))
  }
  const help=get('[data-lng=guide]'),[label,key]=guide[face.tab]
  help.dataset.arg=key
  help.title=help.querySelector('span').textContent=label
  picker.value=String(face.number)
  controls()
 }

 function controls(){
  const locked=busy||!visible()
  prev.disabled=locked||!adjacent(-1)
  next.disabled=locked||!adjacent(1)
  picker.disabled=locked
  close.disabled=locked
  cover.disabled=reader.dataset.phase!=='closed'
  stack.inert=locked
  reader.setAttribute('aria-busy',String(busy))
  for(const button of corners){
   button.disabled=button.dataset.edge==='l'?prev.disabled:next.disabled
   button.hidden=button.disabled
  }
 }

 function mount(face,rows){
  const el=template.cloneNode(true)
  el.dataset.folioNumber=face.number
  el.firstElementChild.lastElementChild.textContent=face.end?'Registry':labels[face.tab]
  el.lastElementChild.lastElementChild.textContent=face.end?'◆':'◆ '+folio(face.number)+' ◆'
  const ink=el.querySelector('.lng-ink')
  if(face.end){
   ink.innerHTML='<div class="lng-end"><strong>L&amp;G</strong>End of file</div>'
  }else ink.append(...rows)
  pages.set(face.number,el)
  stack.append(el)
  const option=new Option(face.end?'End of file':folio(face.number)+' / '+folio(book.pages.length)+' · '+labels[face.tab],face.number)
  picker.add(option)
 }

 function measure(anchor){
  if(signal.aborted||!board.clientWidth)return
  cancel()
  const active=root.contains(document.activeElement)?document.activeElement:null
  const saved=active?.matches('input[type=search],textarea')?[active.selectionStart,active.selectionEnd]:null
  const target=anchor||active
  compact=board.clientWidth<660
  board.classList.toggle('single',compact)
  // Measure against an actual paper rectangle. The offscreen rack uses
  // the exact same width, padding, typography and row gap as the print.
  const gauge=template.cloneNode(true)
  gauge.dataset.side='right'
  stack.replaceChildren(gauge)
  const ink=gauge.querySelector('.lng-ink')
  const width=ink.clientWidth,height=ink.clientHeight,gap=parseFloat(getComputedStyle(ink).rowGap)
  const buckets={},counts={}
  for(const {el,rows} of chapters){
   el.style.width=width+'px'
   el.classList.add('lng-ink')
   el.replaceChildren(...rows)
  }
  let anchorFace
  for(const {key,rows} of chapters){
   const list=buckets[key]=[[]]
   const metrics=rows.filter(r=>!r.hidden).map(r=>{
    const css=getComputedStyle(r)
    return [r,r.offsetHeight+parseFloat(css.marginTop)+parseFloat(css.marginBottom)]
   })
   let used=0
   for(const [i,[row,size]] of metrics.entries()){
    const extra=row.matches('h3,.lng-find')&&metrics[i+1]?gap+metrics[i+1][1]:0
    if(used&&used+size+extra>height){list.push([]);used=0}
    list.at(-1).push(row)
    if(target&&row.contains(target))anchorFace={tab:key,index:list.length-1}
    used+=size+gap
   }
   counts[key]=list.length
  }
  book=bindPages(tabs,counts)
  stack.replaceChildren()
  pages.clear()
  picker.replaceChildren()
  for(const sheet of book.sheets){
   for(const face of [sheet.front,sheet.back])mount(face,buckets[face.tab][face.index])
  }
  update(locate(book,anchorFace||state.focus))
  if(active?.isConnected&&!active.closest('[hidden],[inert]')){
   active.focus({preventScroll:true})
   if(saved)active.setSelectionRange(...saved)
  }
 }

 function print(face){
  const copy=printLeaf(page(face))
  copy.hidden=false
  delete copy.dataset.side
  // A second change handler or invalid duplicate form field must never
  // interfere with an ActorSheetV2 submit while this print is in flight.
  for(const t of copy.querySelectorAll('input,textarea,select,button')){
   t.setAttribute('form','lng-inert-print')
   t.removeAttribute('data-action')
  }
  return copy
 }
 function missing(step){
  return [step.before,step.after].flatMap(s=>[s.left,s.right]).filter(Boolean)
   .flatMap(face=>[...page(face).querySelectorAll('img')]).filter(img=>!img.complete)
 }
 function discard(){
  fold?.close()
  fold=peek=null
 }
 function drop(){
  const point=drag
  drag=null
  board.classList.remove('grabbing')
  if(point?.node.hasPointerCapture(point.id))point.node.releasePointerCapture(point.id)
 }
 function cancel(){
  cancelAnimationFrame(frame)
  drop()
  discard()
  busy=false
  if(book)controls()
 }
 function slide(to,corner='b',then){
  if(!to||busy||!visible())return
  const steps=pathTo(book,focus,to,compact)
  if(!steps.length||quiet()&&!fold){discard();update(to);then?.();return}
  const duration=steps.length===1?560:Math.max(65,Math.min(250,1050/steps.length))
  busy=true
  controls()
  function advance(){
   const step=steps[0]
   if(!step){busy=false;controls();then?.();return}
   if(!fold&&missing(step).length){frame=requestAnimationFrame(advance);return}
   fold??=curl(slot,{...step,compact,corner,print,duration})
   fold.release(true,()=>{
    fold=null
    steps.shift()
    update(step.focus)
    advance()
   })
  }
  advance()
 }
 function swing(open,then){
  if(busy||opening)return
  const portraits=open?[...page(book.pages[0]).querySelectorAll('img')].filter(img=>!img.complete):[]
  if(portraits.length){
   opening=true
   cover.disabled=true
   Promise.allSettled(portraits.map(img=>img.decode())).then(()=>{
    if(signal.aborted)return
    opening=false
    swing(open,then)
   })
   return
  }
  discard()
  clearTimeout(coverTimer)
  reader.dataset.phase=open?'opening':'closing'
  state.open=open
  controls()
  const finish=()=>{
   reader.dataset.phase=open?'open':'closed'
   controls()
   then?.()
  }
  if(quiet())finish()
  else coverTimer=setTimeout(finish,620)
 }
 function go(tab){
  if(!book||busy||drag||!tabs.includes(tab))return
  const to=book.sections[tab][0]
  discard()
  if(visible())slide(to)
  else if(reader.dataset.phase==='closed')swing(true,()=>slide(to))
 }
 function shut(){
  if(!visible()||busy)return
  discard()
  slide(book.pages[0],'t',()=>swing(false))
 }
 function step(delta,corner){
  if(!book||busy||!visible())return
  if(!peek||peek.reverse!==(delta<0)||peek.corner!==corner)discard()
  peek=null
  slide(adjacent(delta),corner)
 }
 function turn(reverse,corner){
  const to=adjacent(reverse?-1:1)
  if(!to)return
  const [step]=pathTo(book,focus,to,compact)
  if(missing(step).length)return
  fold=curl(slot,{...step,compact,print,corner,held:true,duration:quiet()?165:520})
  return fold
 }
 function surface(e){
  if(!visible()||busy||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  const grip=e.target.closest('[data-edge]')
  if(!grip&&(!e.target.closest('.lng-folio')||e.target.closest('input,label,button,select,textarea,summary,a,[draggable=true],[contenteditable]')))return
  const rect=board.getBoundingClientRect(),width=rect.width/(compact?1:2)
  const back=grip?grip.dataset.edge==='l':e.clientX-rect.left<(compact?72:width)
  const upper=e.clientY<rect.top+rect.height/2
  const edge=!!grip||((back?e.clientX-rect.left:rect.right-e.clientX)<76&&
   (upper?e.clientY-rect.top:rect.bottom-e.clientY)<76)
  return {rect,width,back,edge,corner:grip?.dataset.corner||(upper?'t':'b')}
 }
 function preview(e){
  if(busy||e.pointerType==='touch'||e.buttons||quiet())return
  const area=surface(e)
  if(!area?.edge||!adjacent(area.back?-1:1)){if(peek)discard();return}
  if(peek?.reverse===area.back&&peek.corner===area.corner)return
  discard()
  if(turn(area.back,area.corner)){
   peek={reverse:area.back,corner:area.corner}
   fold.peel({pull:36,lift:32},true)
  }
 }
 function down(e){
  if(drag||e.button!==0||e.isPrimary===false&&e.isTrusted)return
  const area=surface(e)
  if(!area)return
  if(peek&&(peek.reverse!==area.back||peek.corner!==area.corner))discard()
  const node=e.target.closest('[data-edge]')||board
  if(e.isTrusted)node.setPointerCapture(e.pointerId)
  drag={...area,node,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,held:peek?fold.hold():null}
  peek=null
 }
 function move(e){
  if(!drag){if(e.type==='pointermove')preview(e);return}
  if(e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.started){
   if(Math.abs(dx)<6&&Math.abs(dy)<7)return
   if(!drag.edge&&Math.abs(dx)<Math.abs(dy)){cancel();return}
   drag.reverse=drag.edge?drag.back:dx>0
   if(!adjacent(drag.reverse?-1:1)){cancel();return}
   drag.started=true
   board.classList.add('grabbing')
  }
  if(e.type==='pointerup')return
  if(!fold)turn(drag.reverse,drag.corner)
  fold?.peel(paperPoint(drag,e.clientX,e.clientY))
 }
 function stop(e){
  if(!drag||e.pointerId!==drag.id)return
  const up=e.type==='pointerup',point=drag
  if(up)move(e)
  if(!drag)return
  drop()
  const dx=(e.clientX-point.x)*(point.reverse?1:-1)
  const commit=dx>=Math.min(72,Math.max(42,point.width*.14))||dx>=32&&e.timeStamp-point.time<260
  if(up&&(point.started?commit:point.edge)){
   const reverse=point.started?point.reverse:point.back
   slide(adjacent(reverse?-1:1),point.corner)
  }else if(fold){
   busy=true
   controls()
   fold.release(false,()=>{fold=null;busy=false;controls()})
  }
 }

 reader.dataset.phase=state.open?'open':'closed'
 measure()
 on(cover,'click',()=>swing(true))
 on(close,'click',shut)
 on(prev,'click',()=>step(-1))
 on(next,'click',()=>step(1))
 on(picker,'change',e=>{
  e.stopPropagation()
  const face=book.pages[picker.value-1]||book.sheets.at(-1).back
  picker.value=String(focus.number)
  discard()
  slide(face)
 })
 // Pointer activations finish on release. Also support keyboard and AT clicks.
 for(const button of corners)on(button,'click',e=>{
  if(!e.detail)step(button.dataset.edge==='l'?-1:1,button.dataset.corner)
 })
 on(board,'pointerdown',down)
 on(board,'pointermove',move)
 on(board,'pointerleave',()=>{if(!drag&&peek)discard()})
 for(const event of ['pointerup','pointercancel','lostpointercapture'])on(board,event,stop)
 on(board,'keydown',e=>{
  if(e.target.closest('input,textarea,select,[contenteditable]')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  e.stopPropagation()
  step(e.key==='ArrowLeft'?-1:1)
 })
 on(stack,'toggle',e=>measure(e.target),true)
 on(window,'blur',()=>{if(peek||drag)cancel()})
 let last=board.clientWidth+'-'+board.clientHeight
 const observer=new ResizeObserver(()=>{
  const size=board.clientWidth+'-'+board.clientHeight
  if(!board.clientWidth||size===last)return
  last=size
  clearTimeout(resizeTimer)
  resizeTimer=setTimeout(()=>measure(),70)
 })
 observer.observe(board)
 return {go,reflow:measure,destroy(){
  controller.abort()
  observer.disconnect()
  clearTimeout(coverTimer)
  clearTimeout(resizeTimer)
  cancel()
 }}
}
