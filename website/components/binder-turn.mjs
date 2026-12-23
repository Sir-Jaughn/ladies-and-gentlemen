// Reuse the field manual's local Turn.js engine. Its fold is calculated from
// the paper corner, while the live React form stays flat under the moving leaf.
import $ from '../../foundry-system/vendor/turn.mjs'

export const quiet=()=>document.documentElement.dataset.motion==='quiet'||matchMedia('(prefers-reduced-motion: reduce)').matches
const panel=className=>Object.assign(document.createElement('div'),{className})

// Read-only prints never participate in form submission, focus, or ID lookup.
// Re-key the seal's SVG references so a copy still works off the original tab.
let printId=0
export function printLeaf(leaf){
 const copy=leaf.cloneNode(true),prefix='fileprint'+(++printId)+'-'
 const selects=leaf.querySelectorAll('select')
 copy.querySelectorAll('select').forEach((s,i)=>s.selectedIndex=selects[i].selectedIndex)
 for(const node of copy.querySelectorAll('[aria-label],[id],[name],[for],[list],[autofocus],datalist,svg textPath')){
  if(node.localName==='datalist'){node.remove();continue}
  if(node.matches('svg path[id]')){node.id=prefix+node.id;continue}
  const link=node.getAttribute('href')
  if(link?.startsWith('#')&&node.closest('svg'))node.setAttribute('href','#'+prefix+link.slice(1))
  for(const k of ['aria-label','id','name','for','list','autofocus'])node.removeAttribute(k)
 }
 copy.inert=true
 return copy
}

export function curl(slot,{before,after,reverse,held=false,collect=false,corner='b'}){
 const stage=panel('paper-turn'+(held?' held':''))
 stage.dataset.direction=reverse?'previous':'next'
 const {width,height}=slot.getBoundingClientRect(),half=width/2
 const pair=([left,right])=>[left,right].map((page,i)=>{
  const face=panel(i?'leaf-recto':'leaf-verso')
  if(page)face.append(printLeaf(page))
  return face
 })
 // The two middle leaves share the spine. The first and last are unused
 // endpapers. Transparent wells show the actual lining or the live next page.
 stage.append(panel(''),...pair(reverse?after:before),...pair(reverse?before:after),panel(''))
 const book=$(stage),source=reverse?4:3,leaf=$(stage.children[source-1])
 const back=stage.children[reverse?2:3].firstElementChild
 // The return face carries the same filed information. During the first
 // half of the fold only the faint impression in the paper should show.
 back?.classList.add('turn-back')
 const edge=corner+(reverse?'l':'r')
 const duration=collect?295:held?525:790
 let timer,frame,disposed=false,pending=false,position=0
 const close=()=>{
  if(disposed)return
  disposed=true
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  leaf.animatef(false)
  slot.classList.remove('crossing')
  book.remove()
 }
 function peel(distance,animate=false){
  if(disposed)return
  position=Math.min(half*2-1,Math.max(1,distance))
  // Lift the outer corner first. As the crease travels towards the rings,
  // lower it to keep the far corner inside the board's head and foot.
  const ink=Math.max(0,Math.min(1,(position/half-.76)/.37))
  if(back)back.style.setProperty('--tint',1-ink*ink*(3-2*ink))
  const bend=Math.min(1,position/Math.min(height*.63,half*.68))
  const lift=Math.min(position*.68,height*.17,half*.21)*(1-bend*bend*(3-2*bend))+
   Math.min(position*.14,Math.min(29,half*.042))*(1-position/(2*half))
  slot.classList.toggle('crossing',position>half*.84&&position<half*1.97)
  leaf.flip('peel',edge,reverse?position:half-position,corner==='b'?height-lift:lift,animate)
 }
 function release(commit=true){
  if(disposed||pending)return
  pending=true
  stage.classList.remove('held')
  const start=()=>{
   if(disposed)return
   const origin=position||1,target=commit?2*half-1:1
   const time=performance.now(),travel=commit?duration:235
   const step=now=>{
    if(disposed)return
    const p=Math.max(0,Math.min(1,(now-time)/travel))
    const eased=p*p*(3-2*p)
    peel(origin+(target-origin)*eased)
    if(p===1)close()
    else frame=requestAnimationFrame(step)
   }
   timer=setTimeout(close,travel+200)
   step(time)
  }
  // Wait for the incoming artwork and the browser's first layout of the
  // destination. A rapid second command disposes this particular fold only.
  const images=[...slot.parentElement.querySelectorAll(':scope > .file-leaf img,:scope > section img')].filter(i=>!i.complete)
  if(!images.length||held||collect)start()
  else Promise.allSettled(images.map(i=>i.decode())).then(()=>{if(!disposed)frame=requestAnimationFrame(start)})
 }
 slot.append(stage)
 try{
  book.turn({width,height,page:source,display:'double',gradients:true,acceleration:true,elevation:2,duration})
 }catch(error){close();throw error}
 return {peel,release,close}
}
