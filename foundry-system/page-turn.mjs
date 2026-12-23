// HankTheTank's flipbook setup (https://youtu.be/HFnzWoGe0so), adapted for
// live ledger spreads. Keep the real form controls and navigation outside
// Turn.js: only the moving paper belongs to the plugin.
let engine
const loadEngine=()=>engine??=import('./vendor/turn.mjs').then(m=>m.default).catch(error=>{
 console.warn('Ledger will use instant turns.',error)
 return null
})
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

function flipbook($,book,from,to,back,corner){
 const single=matchMedia('(max-width: 800px)').matches
 const {width,height}=book.getBoundingClientRect()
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
 const duration=single?710:850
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
 const peel=({pull,lift})=>{
  const dx=sheetWidth*pull
  $(leaf).flip('peel',corner,back?dx:sheetWidth-dx,corner[0]==='b'?height-lift:lift)
 }
 const finish=(point,revert=false)=>{
  // A drag hands its precise fold to the destination when the URL changes.
  // The new spread is already interactive underneath this temporary layer.
  // The plugin may emit a nested end event while updating its page order.
  // Let it finish that stack before detaching the jQuery data.
  $(leaf).one('end',()=>queueMicrotask(dispose))
  timeout=setTimeout(dispose,duration+400)
  if(revert)$(leaf).flip('hideFoldedPage',true)
  else if(point){
   peel(point)
   $(leaf).flip('turnPage',corner)
  }else magazine.turn(back?'previous':'next')
 }
 return {peel,finish,dispose,sheetWidth}
}

// The gesture is independent of the animation. A swipe still turns a page
// while the optional bundle loads, when offline, or with reduced motion.
export function bindTurns(book,old,preview){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const controller=new AbortController(),options={signal:controller.signal}
 const binding=book.parentElement
 const links=book.closest('.fl-desk').querySelector('.fl-bottom')
 const previous=links.querySelector('a:first-child'),next=links.querySelector('a:last-child')
 let $,active,drag,suppressClick=false
 const release=()=>{
  const pointer=drag
  drag=null
  binding.classList.remove('fl-held','fl-pulling')
  if(pointer?.target.hasPointerCapture(pointer.id))pointer.target.releasePointerCapture(pointer.id)
 }
 const stop=()=>{
  release()
  active?.dispose()
  active=null
 }
 const begin=(from,to,back,corner)=>{
  active?.dispose()
  active=flipbook($,book,from,to,back,corner)
  return active
 }
 function enable(){
  stop()
  if(motion.matches){old=null;return}
  loadEngine().then(jq=>{
   if(!jq||controller.signal.aborted||motion.matches||!book.isConnected)return
   $=jq
   const source=old
   old=null
   if(drag||!source||source.dataset.number===book.dataset.number)return
   const grab=handoff.get(source)
   const point=grab?.hash===location.hash?grab:null
   const back=point?.back??(Number(source.dataset.number)>Number(book.dataset.number))
   begin(source,book,back,point?.corner??(back?'bl':'br')).finish(point)
  })
 }
 motion.addEventListener('change',()=>{old=null;enable()},options)
 window.addEventListener('resize',stop,options)
 window.addEventListener('blur',stop,options)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)stop()},options)
 enable()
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
  stop()
  const rect=book.getBoundingClientRect()
  const w=rect.width/(matchMedia('(max-width: 800px)').matches?1:2)
  const top=e.clientY-rect.top<rect.height/2
  // Capture on the original target. A tap on an index link still opens it.
  const target=e.target
  target.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,target,x:e.clientX,y:e.clientY,started:e.timeStamp,rect,w,top,corner:!!target.closest('.fl-corner')}
  if(e.pointerType!=='touch')binding.classList.add('fl-held')
 },options)
 binding.addEventListener('dragstart',e=>{if(drag)e.preventDefault()},options)
 binding.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const {x,y,w,rect,top}=drag
  const dx=e.clientX-x,dy=e.clientY-y
  if(!drag.point){
   if(Math.abs(dx)<6&&(drag.corner||Math.abs(dy)<7))return
   // Let normal vertical scrolling and zooming pass through.
   if(!drag.corner&&Math.abs(dy)>Math.abs(dx)){release();return}
   suppressClick=true
   const back=dx>0,link=back?previous:next
   if(!link){release();return}
   const corner=(top?'t':'b')+(back?'l':'r')
   drag.point={back,corner,hash:link.hash}
   binding.classList.add('fl-pulling')
   if($&&!motion.matches)begin(book,preview(link.hash),back,corner)
  }
  const point=drag.point
  if(!active)return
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
 },options)
 binding.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  const {point,x,w,started}=drag
  release()
  if(!point)return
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
