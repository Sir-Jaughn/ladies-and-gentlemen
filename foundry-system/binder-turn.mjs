// Reuse the field manual's local Turn.js engine. Its fold is calculated from
// the paper corner, while the live form stays flat under the moving leaf.
import $ from './vendor/turn.mjs'

export const quiet=()=>document.documentElement.dataset.motionMode!=='full'&&
 (document.documentElement.dataset.motion==='quiet'||matchMedia('(prefers-reduced-motion: reduce)').matches)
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

// Use the manual's double-view geometry even when the screen only frames
// one side. Slots 2 and 5 are stationary. Slots 3 and 4 are the paired
// faces of a single sheet. Turn.js moves slot 4 into slot 3's curved
// clipping plane (or slot 3 into slot 4's), never a reflection of the ink.
export function curl(slot,{before,after,reverse,pan,compact,print,held=false,corner='b',duration=600}){
 // Let the engine own all transforms inside the book. The phone camera
 // travels independently across it without altering its folding plane.
 const stage=panel('paper-turn'+(held?' held':''))
 const viewport=panel('paper-camera'),track=panel('paper-track')
 viewport.append(track)
 track.append(stage)
 stage.dataset.direction=reverse?'previous':'next'
 const {width,height}=slot.getBoundingClientRect(),half=width/2
 function pair({left,right}){
  return [left,right].map((page,i)=>{
   const face=panel(i?'leaf-recto':'leaf-verso')
   if(page){
    face.dataset.page=page.end?'end':page.number
    face.append(print(page))
   }else face.dataset.lining=i?'back':'front'
   return face
  })
 }
 if(pan){
  stage.classList.add('pan')
  stage.append(...pair(before))
 }else{
  const [earlier,later]=reverse?[after,before]:[before,after]
  stage.append(panel(''),...pair(earlier),...pair(later),panel(''))
  stage.dataset.front=earlier.right.number
  stage.dataset.back=later.left.end?'end':later.left.number
 }
 const source=reverse?4:3,book=$(stage),leaf=pan?null:$(stage.children[source-1])
 const edge=corner+(reverse?'l':'r')
 let timer,frame,disposed=false,pending=false,position={pull:0,lift:0}
 function close(){
  if(disposed)return
  disposed=true
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  leaf?.animatef(false)
  slot.classList.remove('crossing')
  book.remove()
  viewport.remove()
 }
 function offset(progress){
  return 'translateX('+((pan!==reverse?1-progress:progress)*50)+'%)'
 }
 function crossing(pull){
  slot.classList.toggle('crossing',!pan&&pull>half*.82&&pull<half*1.97)
  if(compact)track.style.transform=offset(clamp(pull/(pan?half:width),0,1))
 }
 function peel({pull,lift},animate=false){
  if(disposed||pending)return
  position={pull,lift}
  crossing(pull)
  leaf?.flip('peel',edge,reverse?pull:half-pull,corner==='b'?height-lift:lift,animate)
 }
 function point(){
  if(pan)return position
  const p=leaf.data().f?.point
  return p?{pull:reverse?p.x:half-p.x,lift:corner==='b'?height-p.y:p.y}:{pull:1,lift:1}
 }
 function hold(){
  leaf?.animatef(false)
  return point()
 }
 function release(commit=true,done){
  if(disposed||pending)return
  pending=true
  stage.classList.remove('held')
  if(!commit)stage.classList.add('returning')
  const finish=()=>{
   if(disposed)return
   close()
   done?.()
  }
  if(pan){
   const start=performance.now(),time=Math.min(285,duration)
   const from=clamp(position.pull,0,half),to=commit?half:0
   function slide(now){
    if(disposed)return
    const t=clamp((now-start)/time,0,1)
    crossing(from+(to-from)*t*t*(3-2*t))
    if(t<1)frame=requestAnimationFrame(slide)
    else finish()
   }
   frame=requestAnimationFrame(slide)
   timer=setTimeout(finish,time+400)
   return
  }
  const follow=()=>{
   if(disposed)return
   crossing(point().pull)
   frame=requestAnimationFrame(follow)
  }
  if(!commit&&!leaf.data().f?.point){finish();return}
  leaf.one('end',()=>queueMicrotask(finish))
  timer=setTimeout(finish,duration+400)
  if(commit)leaf.flip('turnPage',edge)
  else leaf.flip('hideFoldedPage',true)
  follow()
 }
 crossing(0)
 slot.append(viewport)
 try{
  if(!pan)book.turn({width,height,page:source,display:'double',
   gradients:true,acceleration:true,elevation:2,duration})
 }catch(error){close();throw error}
 return {peel,hold,release,close}
}
