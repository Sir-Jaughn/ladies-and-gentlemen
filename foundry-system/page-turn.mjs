// HankTheTank's flipbook setup (https://youtu.be/HFnzWoGe0so), adapted for
// live ledger spreads. Keep the real form controls and navigation outside
// Turn.js: only the moving paper belongs to the plugin.
// Ship the curl engine with the reader so the first pull works immediately.
import $ from './vendor/turn.mjs'
// Match the sheet interaction in the supplied Turn.js 4.1.0 example.
const cornerSize=100
const duration=600
const handoff=new WeakMap()
const div=()=>document.createElement('div')
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))

function facsimile(book,single){
 const leaves=Array.from(book.querySelectorAll(':scope > .fl-page'),page=>{
  const copy=page.cloneNode(true)
  const fields=page.querySelectorAll('select')
  copy.querySelectorAll('select').forEach((select,i)=>select.selectedIndex=fields[i].selectedIndex)
  for(const el of copy.querySelectorAll('*')){
   for(const attr of el.getAttributeNames()){
    if(attr==='name'||attr==='id'||attr.startsWith('data-'))el.removeAttribute(attr)
   }
  }
  return copy
 })
 return (single?[leaves]:leaves.map(leaf=>[leaf])).map(group=>{
  const sheet=div()
  sheet.className='fl-sheet'
  sheet.append(...group)
  return sheet
 })
}

function flipbook(book,from,to,back,corner){
 const single=matchMedia('(max-width: 800px)').matches
 const {width,height,top,bottom:base}=book.getBoundingClientRect()
 // On a tall spread, a turn from the far end can happen entirely off screen.
 // Preserve a grabbed corner and choose the visible end for other navigation.
 if(!corner)corner=(base-innerHeight>Math.max(0,-top)?'t':'b')+(back?'l':'r')
 const sheetWidth=width/(single?1:2)
 const stage=div()
 stage.className='fl-turn'
 stage.inert=true
 stage.setAttribute('aria-hidden','true')
 const a=facsimile(from,single),b=facsimile(to,single)
 // In a two-page Turn.js book the outer leaves are covers. Add two
 // disposable endpapers so both spreads open flat, even on the title page.
 if(!single)stage.append(div())
 stage.append(...(back?[...b,...a]:[...a,...b]))
 if(!single)stage.append(div())
 book.append(stage)
 const magazine=$(stage)
 const source=single?(back?2:1):(back?4:3)
 const leaf=stage.children[source-1]
 let timeout
 const dispose=()=>{
  clearTimeout(timeout)
  if(!stage.parentElement)return
  $(leaf).animatef(false)
  magazine.remove()
 }
 try{
  magazine.turn({width,height,page:source,display:single?'single':'double',
   acceleration:true,gradients:true,elevation:2,duration})
 }catch(error){
  dispose()
  throw error
 }
 const bottom=corner[0]==='b'
 const peel=({pull,lift},animate=false)=>{
  const dx=sheetWidth*pull
  $(leaf).flip('peel',corner,back?dx:sheetWidth-dx,bottom?height-lift:lift,animate)
 }
 function liftCorner(){
  const lift=Math.min(cornerSize/2,sheetWidth/6)
  peel({pull:lift/sheetWidth,lift},true)
 }
 function takeHold(){
  // Freeze the preview at the exact point the reader caught it.
  const {x,y}=$(leaf).animatef(false).data().f.point
  return {pull:(back?x:sheetWidth-x)/sheetWidth,lift:bottom?height-y:y}
 }
 const finish=(point,revert=false)=>{
  // A drag hands its precise fold to the destination when the URL changes.
  // The new spread is already interactive underneath this temporary layer.
  // The plugin may emit a nested end event while updating its page order.
  // Let it finish that stack before detaching the jQuery data.
  $(leaf).one('end',()=>queueMicrotask(dispose))
  timeout=setTimeout(dispose,duration+400)
  if(revert)$(leaf).flip('hideFoldedPage',true)
  else{
   peel(point??{pull:2/sheetWidth,lift:2})
   $(leaf).flip('turnPage',corner)
  }
 }
 return {peel,liftCorner,takeHold,finish,dispose,get connected(){return stage.isConnected}}
}

// Keep explicit choices across chapter changes even when storage is blocked.
let sessionChoice
export function bindTurns(book,old,preview,{getPref,put}){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const requested=new URLSearchParams(location.search).get('pages')==='animated'
 const stored=sessionChoice??getPref('pageAnimation',null)
 let choice=typeof stored==='boolean'?stored:null
 const toggle=book.closest('.fl-desk').querySelector('[data-animation]')
 let animated,previewTimer
 const controller=new AbortController(),options={signal:controller.signal}
 const binding=book.parentElement
 const links=book.closest('.fl-desk').querySelector('.fl-bottom')
 const previous=links.querySelector('a:first-child'),next=links.querySelector('a:last-child')
 let active,drag,hover,suppressClick=false
 const release=()=>{
  const pointer=drag
  drag=null
  binding.classList.remove('fl-held','fl-pulling')
  if(pointer?.target.hasPointerCapture(pointer.id))pointer.target.releasePointerCapture(pointer.id)
 }
 const stop=()=>{
  clearTimeout(previewTimer)
  hover=null
  release()
  active?.dispose()
  active=null
 }
 const begin=(from,to,back,corner)=>{
  active?.dispose()
  active=flipbook(book,from,to,back,corner)
  return active
 }
 // Hover is a real fold of the neighboring page. It must not change the
 // route, move the document, or replace the live controls under the paper.
 function cornerAt(e,rect){
  const x=e.clientX-rect.left,y=e.clientY-rect.top
  if(x<0||y<0||x>rect.width||y>rect.height)return
  const edge=y<cornerSize?'t':y>rect.height-cornerSize?'b':''
  if(!edge)return
  if(x<cornerSize&&previous)return edge+'l'
  if(x>rect.width-cornerSize&&next)return edge+'r'
 }
 function withdraw(){
  if(!hover)return
  hover=null
  active.finish(null,true)
 }
 function hoverCorner(e){
  if(!animated||e.pointerType!=='mouse'||e.buttons||(!hover&&active?.connected))return
  const corner=!e.shiftKey&&!e.target.closest('a:not(.fl-corner),button,input,select,textarea,label')&&cornerAt(e,book.getBoundingClientRect())
  if(!corner){withdraw();return}
  if(corner===hover)return
  const back=corner[1]==='l'
  const link=back?previous:next
  begin(book,preview(link.hash),back,corner).liftCorner()
  hover=corner
 }
 function updateMotion(){
  stop()
  animated=choice??(requested||!motion.matches)
  binding.classList.toggle('fl-instant',!animated)
  toggle.setAttribute('aria-checked',String(animated))
  toggle.querySelector('span').textContent=animated?'On':'Off'
  toggle.title=animated?'Turn off the page curl in this reader':
   (choice===null&&motion.matches?'Your device requests reduced motion. ':'')+'Turn on animated pages for this reader'
 }
 // An explicit opt-in gets a visible demonstration without turning a page.
 function demonstrate(){
  if(!animated||!next)return
  const sample=begin(book,preview(next.hash),false,'tr')
  hover='tr'
  sample.peel({pull:.38,lift:Math.min(book.clientHeight*.3,165)},true)
  previewTimer=setTimeout(()=>{
   if(active===sample)withdraw()
  },720)
 }
 toggle.addEventListener('click',()=>{
  sessionChoice=choice=!animated
  put('pageAnimation',choice)
  updateMotion()
  demonstrate()
 },options)
 motion.addEventListener('change',()=>{if(choice===null&&!requested)updateMotion()},options)
 window.addEventListener('resize',stop,options)
 window.addEventListener('blur',stop,options)
 binding.addEventListener('pointerleave',withdraw,options)
 window.addEventListener('scroll',withdraw,options)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(drag||hover))stop()
  else withdraw()
 },options)
 updateMotion()
 if(animated&&old&&old.dataset.number!==book.dataset.number){
  const grab=handoff.get(old)
  const point=grab?.hash===location.hash?grab:null
  const back=point?.back??(Number(old.dataset.number)>Number(book.dataset.number))
  begin(old,book,back,point?.corner).finish(point)
 }else if(!old&&requested&&choice===null)demonstrate()
 // Keep the corners as ordinary links for taps and clicks. Pointer gestures
 // belong to the binding so they can also start on the text or the picture.
 for(const back of [false,true]){
  const link=back?previous:next
  if(!link)continue
  for(const edge of ['b','t']){
   const corner=edge+(back?'l':'r')
   const grip=document.createElement('a')
   grip.className='fl-corner fl-'+corner
   grip.href=link.getAttribute('href')
   grip.setAttribute('aria-label',back?'Turn back from this corner':'Turn forward from this corner')
   grip.tabIndex=-1
   grip.draggable=false
   binding.append(grip)
  }
 }
 binding.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){stop();return}
  suppressClick=false
  if(e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
  if(e.target.closest('button,input,select,textarea,option,label,summary,[contenteditable],[role="button"],.fl-turn'))return
  const rect=book.getBoundingClientRect()
  const grip=e.target.closest('.fl-corner')
  const corner=grip||hover?cornerAt(e,rect):null
  const held=corner&&corner===hover?active.takeHold():null
  hover=null
  if(!held)stop()
  const w=rect.width/(matchMedia('(max-width: 800px)').matches?1:2)
  const top=e.clientY-rect.top<rect.height/2
  // Capture on the original target. A tap on an index link still opens it.
  const target=e.target
  target.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,target,x:e.clientX,y:e.clientY,started:e.timeStamp,rect,w,top,corner,held,grip}
  if(e.pointerType!=='touch')binding.classList.add('fl-held')
 },options)
 binding.addEventListener('dragstart',e=>{if(drag)e.preventDefault()},options)
 function follow(e){
  const {x,y,w,rect,top,held}=drag
  const dx=e.clientX-x,dy=e.clientY-y
  if(!drag.point){
   if(Math.abs(dx)<6&&Math.abs(dy)<7)return
   // Let normal vertical scrolling and zooming pass through.
   if(!drag.corner&&Math.abs(dy)>Math.abs(dx)){release();return}
   suppressClick=true
   const back=drag.corner?drag.corner[1]==='l':dx>0,link=back?previous:next
   if(!link){release();return}
   const corner=drag.corner||(top?'t':'b')+(back?'l':'r')
   drag.point={back,corner,hash:link.hash}
   binding.classList.add('fl-pulling')
   if(!held&&animated)begin(book,preview(link.hash),back,corner)
  }
  const point=drag.point
  if(!active)return
  if(drag.corner){
   const inset=held?held.pull*w:point.back?x-rect.left:rect.right-x
   const height=held?held.lift:top?y-rect.top:rect.bottom-y
   point.pull=clamp(inset+(point.back?dx:-dx),1,w*1.98)/w
   point.lift=clamp(height+(top?dy:-dy),1,rect.height-1)
   active.peel(point)
   return
  }
  // Starting mid-sheet must not tear off half a page on the first pixel.
  // Ease in the inset and keep the moving fold visible beside the pointer,
  // even when the top and bottom corners are outside a phone's viewport.
  const distance=Math.max(0,point.back?dx:-dx)
  const inset=clamp(point.back?x-rect.left:rect.right-x,0,w*.64)
  const pull=clamp(distance+Math.min(inset,distance*1.25),1,w*1.98)
  const reach=Math.max(1,top?y-rect.top:rect.bottom-y)
  point.pull=pull/w
  point.lift=clamp(Math.min(reach+(top?dy:-dy),pull*pull/(2*reach)),1,Math.min(w*.62,rect.height*.5))
  active.peel(point)
 }
 binding.addEventListener('pointermove',e=>{
  if(!drag)hoverCorner(e)
  else if(drag.id===e.pointerId)follow(e)
 },options)
 binding.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  // A quick flick can deliver its only significant movement on pointerup.
  follow(e)
  if(!drag)return
  const {point,x,w,started,held,corner,grip}=drag
  release()
  if(!point){
   // Keep taps on the corner anchors native. A click anywhere else
   // in a lifted corner should finish the same turn.
   if(corner&&(held||grip)){
    const back=corner[1]==='l',link=back?previous:next
    handoff.set(book,{pull:1/w,lift:1,...held,corner,back,hash:link.hash})
    if(!grip)link.click()
   }
   return
  }
  const dx=(e.clientX-x)*(point.back?1:-1)
  // A short deliberate pull is sufficient on large screens too.
  if(dx>=clamp(w*.14,42,72)||(dx>=32&&e.timeStamp-started<260)){
   if(active)handoff.set(book,point)
   const link=point.back?previous:next
   link.click()
  }else active?.finish(null,true)
 },options)
 const cancel=e=>{if(drag?.id===e.pointerId)stop()}
 binding.addEventListener('pointercancel',cancel,options)
 binding.addEventListener('lostpointercapture',cancel,options)
 binding.addEventListener('click',e=>{
  if(!suppressClick||!e.detail)return
  e.preventDefault()
  e.stopImmediatePropagation()
  suppressClick=false
 },{...options,capture:true})
 return ()=>{controller.abort();stop()}
}
