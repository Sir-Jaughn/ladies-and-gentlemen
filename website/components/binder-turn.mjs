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

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value))

// Use the same two coordinates as the field manual. Pull is measured from
// the outside edge, lift from the selected corner, in CSS pixels.
export function paperPoint(start,x,y){
 const {rect,width,reverse,corner,held,edge}=start
 const dx=(x-start.x)*(reverse?1:-1),dy=(y-start.y)*(corner==='b'?-1:1)
 const inset=reverse?start.x-rect.left:rect.right-start.x
 const reach=corner==='b'?rect.bottom-start.y:start.y-rect.top
 if(edge){
  return {
   pull:clamp((held?.pull??inset)+dx,1,width*1.98),
   lift:clamp((held?.lift??reach)+dy,1,rect.height-1)
  }
 }
 // Ease in the inset for a grab on the text, so the first few pixels of
 // movement don't instantly expose half the next page.
 const distance=Math.max(0,dx)
 const pull=clamp(distance+Math.min(clamp(inset,0,width*.64),distance*1.25),1,width*1.98)
 const lift=Math.min(reach+dy,pull*pull/(2*Math.max(1,reach)))
 return {pull,lift:clamp(lift,1,Math.min(width*.62,rect.height*.5))}
}

export function curl(slot,{before,after,reverse,held=false,collect=false,corner='b'}){
 const stage=panel('paper-turn'+(held?' held':''))
 stage.dataset.direction=reverse?'previous':'next'
 const {width,height}=slot.getBoundingClientRect(),half=width/2
 const single=!collect&&matchMedia('(max-width:1010px)').matches
 const pair=([left,right])=>(single?[right]:[left,right]).map((page,i)=>{
  const face=panel(single||i?'leaf-recto':'leaf-verso')
  if(page)face.append(printLeaf(page))
  return face
 })
 // Leave the live destination underneath the turning leaf. Its reverse
 // carries the printed record that will settle on the other side.
 if(!single)stage.append(panel(''))
 stage.append(...pair(reverse?after:before),...pair(reverse?before:after))
 if(!single)stage.append(panel(''))
 else stage.classList.add('single')
 const book=$(stage),source=single?(reverse?2:1):(reverse?4:3),leaf=$(stage.children[source-1])
 const under=stage.children[single?(reverse?0:1):(reverse?1:4)]
 const edge=corner+(reverse?'l':'r')
 const duration=collect?295:560
 let timer,frame,disposed=false,pending=false
 const close=()=>{
  if(disposed)return
  disposed=true
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  leaf.animatef(false)
  slot.classList.remove('crossing')
  book.remove()
 }
 function setUnder(paper){
  under.replaceChildren(...(!single&&paper?[printLeaf(paper)]:[]))
 }
 function crossing(pull){
  slot.classList.toggle('crossing',pull>half*.82&&pull<half*1.97)
 }
 function peel({pull,lift},animate=false){
  if(disposed||pending)return
  crossing(pull)
  leaf.flip('peel',edge,reverse?pull:half-pull,corner==='b'?height-lift:lift,animate)
 }
 function point(){
  const p=leaf.data().f?.point
  return p?{pull:reverse?p.x:half-p.x,lift:corner==='b'?height-p.y:p.y}:{pull:1,lift:1}
 }
 function hold(){
  leaf.animatef(false)
  return point()
 }
 function release(commit=true){
  if(disposed||pending)return
  pending=true
  stage.classList.remove('held')
  // Let the reader engine complete its own curved path from the exact
  // point of release. Keep the rings behind the paper only as it crosses.
  const follow=()=>{
   if(disposed)return
   crossing(point().pull)
   frame=requestAnimationFrame(follow)
  }
  const start=()=>{
   if(disposed)return
   leaf.one('end',()=>queueMicrotask(close))
   timer=setTimeout(close,duration+400)
   if(commit)leaf.flip('turnPage',edge)
   else{
    stage.classList.add('returning')
    leaf.flip('hideFoldedPage',true)
   }
   follow()
  }
  const images=[...slot.parentElement.querySelectorAll(':scope > .file-leaf img')].filter(i=>!i.complete)
  if(!images.length||held||collect)start()
  else{
   let waiting=true
   const ready=()=>{
    if(!waiting||disposed)return
    waiting=false
    clearTimeout(timer)
    start()
   }
   timer=setTimeout(ready,160)
   Promise.allSettled(images.map(i=>i.decode())).then(ready)
  }
 }
 slot.append(stage)
 try{
  book.turn({width:single?half:width,height,page:source,display:single?'single':'double',
   gradients:true,acceleration:true,elevation:2,duration})
  if(single)book.data().pageObjs[0].append(printLeaf(before[1]))
 }catch(error){close();throw error}
 return {peel,hold,release,close,setUnder}
}
