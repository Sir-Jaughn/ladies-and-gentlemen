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

export function bindTurns(book,old,preview){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const controller=new AbortController(),options={signal:controller.signal}
 const binding=book.parentElement
 const links=book.closest('.fl-desk').querySelector('.fl-bottom')
 let $,active,drag
 const stop=()=>{
  active?.dispose()
  active=drag=null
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
   const previous=old
   old=null
   if(!previous||previous.dataset.number===book.dataset.number)return
   const grab=handoff.get(previous)
   const point=grab?.hash===location.hash?grab:null
   const back=point?.back??(Number(previous.dataset.number)>Number(book.dataset.number))
   begin(previous,book,back,point?.corner??(back?'bl':'br')).finish(point)
  })
 }
 motion.addEventListener('change',()=>{old=null;enable()},options)
 window.addEventListener('resize',stop,options)
 window.addEventListener('blur',stop,options)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)stop()},options)
 enable()
 for(const back of [false,true]){
  const link=links.querySelector(back?'a:first-child':'a:last-child')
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
   let moved=false
   grip.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
    moved=false
    if(motion.matches||!$)return
    stop()
    grip.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,started:e.timeStamp}
   })
   grip.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=(e.clientX-drag.x)*(back?1:-1)
    if(!moved&&Math.abs(dx)<5)return
    if(!moved){
     moved=true
     begin(book,preview(link.hash),back,corner)
    }
    const rect=book.getBoundingClientRect(),w=active.sheetWidth
    const pull=clamp((back?e.clientX-rect.left:rect.right-e.clientX)/w,0.005,1.98)
    const lift=clamp(edge==='b'?rect.bottom-e.clientY:e.clientY-rect.top,1,Math.min(w*0.65,rect.height*0.5))
    drag.point={pull,lift,back,corner,hash:link.hash}
    active.peel(drag.point)
   })
   grip.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const {point,x,started}=drag
    drag=null
    if(!point)return
    const dx=(e.clientX-x)*(back?1:-1)
    if(dx>active.sheetWidth*.32||(dx>38&&e.timeStamp-started<250)){
     handoff.set(book,point)
     link.click()
    }else active.finish(null,true)
   })
   grip.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)stop()})
   grip.addEventListener('click',e=>{if(moved&&e.detail)e.preventDefault()})
  }
 }
 return ()=>{controller.abort();stop()}
}
