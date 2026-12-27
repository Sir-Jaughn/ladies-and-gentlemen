import {project,sunlight,darkness,anomalies,relays} from './sky.mjs'
import {timetables,dispatches} from './wire.mjs'
import {clockZone,stampTime} from './clocks.mjs'
import {fold} from './branches.mjs'
import {esc} from './rules.mjs'

const plane='M14 0Q13 -2 7 -2H4L-4 -12H-7L-4 -2L-10 -1.4L-13 -5H-15L-14 0L-15 5H-13L-10 1.4L-4 2L-7 12H-4L4 2H7Q13 2 14 0Z'
const ship='M-14 -1L-12 5L9 5L15 -2L6 -1V-5H1V-9H-3V-5H-8V-1Z M-16 8L-10 7L-4 8L2 7L8 8L12 7'
const aerial='M-4 10L0 -4L4 10M-3 6H3M-4 -8Q-9 -4 -4 0M4 -8Q9 -4 4 0M-8 -11Q-16 -4 -8 3M8 -11Q16 -4 8 3'
const train='M-13 3V-6H-4V-1H3V-7H8V-1H11L14 4H-13ZM-10 7H-6M4 7H8'
const tools=[
 ['light','Daylight','M0 -8A8 8 0 1 1 0 8A8 8 0 0 1 0 -8M0 -12V-15M0 12V15M12 0H15M-12 0H-15M9 9L11 11M-9 9L-11 11M-9 -9L-11 -11M9 -9L11 -11'],
 ['cities','Cities','M-12 10V-3H-5V10M-5 -3V-10H4V10M4 0H11V10M-14 10H14M-1 -14V-10M-1 -6V-3M-1 1V4'],
 ['sea','Sea lanes',ship],['air','Air routes',plane],['radio','Radio',aerial],['rail','Rail',train]
]
export const chartBar=`<div class="chart-bar" role="group" aria-label="Atlas overlays">
 <time class="chart-clock" title="Your local date and time"></time>
 ${tools.map(([id,name,d])=>`<button type="button" data-band="${id}" aria-pressed="true"><svg aria-hidden="true" viewBox="-17 -17 34 34"><path d="${d}"/></svg>${name}</button>`).join('')}
 </div>`

// Unwrap every leg relative to its predecessor. Copies at either seam
// share the path geometry, distance and bearing of the original vessel.
export function unwrap(points){
 let last=points[0][0]
 return points.map(([lon,lat])=>{
  last=lon+360*Math.round((last-lon)/360)
  return [last,lat]
 })
}
function transport(group,network){
 const {sea,air,rail,radio}=timetables[network]
 const xy=pair=>{const {x,y}=project(...pair);return x+' '+y}
 let tracks=[]
 for(const [type,rows] of [['sea',sea],['rail',rail]])for(const [name,points] of rows){
  const line=unwrap(points)
  tracks.push([type,name,'M'+line.map(xy).join('L'),line.some(p=>p[0]>180)?-1200:line.some(p=>p[0]<-180)?1200:0])
 }
 for(const [name,start,end] of air){
  const [a,b]=unwrap([start,end])
  const from=project(...a),to=project(...b)
  const h=Math.min(80,Math.hypot(from.x-to.x,from.y-to.y)*.48)
  tracks.push(['air',name,'M'+xy(a)+' Q'+(from.x+to.x)/2+' '+(Math.min(from.y,to.y)-h)+' '+xy(b),b[0]>180?-1200:b[0]<-180?1200:0])
 }
 group.innerHTML=tracks.map(([type,name,d,wrap])=>{
  const flying=type==='air',engine=type==='rail'
  const path=`<path class="track ${type}" d="${d}"><title>${esc(name)}</title></path>`
  return `<g data-channel="${type}" data-route="${esc(name)}" data-wrap="${wrap}">${path}${wrap?'<g transform="translate('+wrap+' 0)">'+path+'</g>':''}
   <g class="vehicle ${type}"><path d="${flying?plane:engine?train:ship}"/>${flying||engine?'':'<path class="wake" d="M-16 1L-29 -1M-17 4L-24 5"/>'}</g></g>`
 }).join('')+radio.map(coords=>`<g data-channel="radio" transform="translate(${xy(coords)})"><g class="pulse">
  <circle/><circle/><path d="${aerial}"/></g></g>`).join('')
 const movers=Array.from(group.querySelectorAll('.vehicle'),(node,i)=>{
  const line=node.parentNode.firstElementChild,len=line.getTotalLength()
  const flying=node.classList.contains('air')
  const period=(flying?12000:21000)+len*(flying?49:104)
  const wrap=Number(node.parentNode.dataset.wrap)
  const twin=wrap?node.cloneNode(true):null
  if(twin)node.after(twin)
  return {node,line,len,flying,period,twin,wrap,offset:(i*.383+.27)%1}
 })
 const pulses=Array.from(group.querySelectorAll('.pulse'))
 const rings=Array.from(group.parentNode.querySelectorAll('.echo-ring'))
 return (time,scale)=>{
  for(const {node,line,len,flying,period,twin,wrap,offset} of movers){
   if(node.parentNode.style.display==='none')continue
   const dist=len*((time/period+offset)%1),p=line.getPointAtLength(dist)
   const a=line.getPointAtLength(Math.max(0,dist-.6)),b=line.getPointAtLength(Math.min(len,dist+.6))
   const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
   const pose=x=>'translate('+x+' '+p.y+') scale('+scale+') '+(flying?'rotate('+angle+')':'scale('+(b.x>a.x?1:-1)+' 1)')
   node.setAttribute('transform',pose(p.x))
   if(twin)twin.setAttribute('transform',pose(p.x+wrap))
  }
  function pulse(circle,phase){
   const t=phase%1
   circle.setAttribute('r',9+t*26)
   circle.setAttribute('opacity',.9*(1-t))
  }
  pulses.forEach((node,i)=>{
   node.setAttribute('transform','scale('+scale+')')
   pulse(node.children[0],time/3400+i*.18)
   pulse(node.children[1],time/3400+i*.18+.5)
  })
  rings.forEach((node,i)=>pulse(node,time/2350+i*.32))
 }
}

// Compute the terminator once per UTC minute, independently of the traffic loop.
function twilight(sun){
 const sheet=document.createElement('canvas')
 const w=sheet.width=600,h=sheet.height=290
 const ctx=sheet.getContext('2d'),image=ctx.createImageData(w,h)
 const hours=Array.from({length:w},(_,i)=>sun.hour((i+.5)*.6-180))
 for(let j=0;j<h;j++){
  const {a,b}=sun.parallel(84-(j+.5)*.6)
  for(let i=0;i<w;i++){
   const t=darkness(a+b*hours[i]),k=4*(j*w+i)
   // The edge of the shadow catches the last copper light.
   const dusk=4*t*(1-t)
   image.data[k]=6+145*dusk*dusk
   image.data[k+1]=17+60*dusk
   image.data[k+2]=38+28*dusk
   image.data[k+3]=216*t
  }
 }
 ctx.putImageData(image,0,0)
 return sheet
}

function glow(){
 const lamp=document.createElement('canvas')
 lamp.width=lamp.height=48
 const ctx=lamp.getContext('2d'),g=ctx.createRadialGradient(24,24,0,24,24,24)
 for(const [at,c] of [[0,'#fffde8'],[.16,'#fff4bb'],[.29,'#ffc565bc'],[.55,'#fa9a323d'],[1,'#ff952000']])g.addColorStop(at,c)
 ctx.fillStyle=g
 ctx.fillRect(0,0,48,48)
 return lamp
}

const capitals=new Set(['London','New York','Cairo','Tokyo','Mexico City','Sydney','Rio de Janeiro','Cape Town','Moscow','Delhi','Los Angeles','Singapore','Nairobi','Buenos Aires','Lima','Vancouver','Beijing','Istanbul','Dakar'])
function gazetteer(rows){
 return rows.map(([name,iso,lon,lat,rank],i)=>({
  name,iso,lon,lat,rank,i,...project(lon,lat),priority:capitals.has(name),key:fold(name)
 })).sort((a,b)=>Number(b.priority)-Number(a.priority))
}

function drawTowns(ctx,towns,view,lit){
 const {zoom,cx,cy,selected,focus,lamp,small}=view
 const X=x=>(x-cx)*zoom+600,Y=y=>(y-cy)*zoom+290
 const occupied=[],labels=[]
 const size=small?32:zoom>=4?16:15
 const reserve=(x,y,w,h)=>occupied.push([x,y,x+w,y+h])
 if(selected){
  const x=X(selected.x),y=Y(selected.y)
  reserve(x-35,y-54,74,90)
  reserve(x>970?x-210:x-30,y-48,230,45)
 }
 const max=small?(zoom>3?10:4):zoom<1.7?13:zoom<3?21:35
 ctx.font='bold '+size+'px Georgia, serif'
 const townHasRelay=t=>relays.some(([lon,lat])=>Math.abs(t.lon-lon)+Math.abs(t.lat-lat)<1)
 function label(t,x,y,force){
  const w=ctx.measureText(t.name).width
  const gap=force||townHasRelay(t)?(small?31:17):(small?18:10)
  const dx=x+w+gap+4<1200?x+gap:x-w-gap,dy=y>size+10?y-gap*.7:y+size+5
  if(x<0||y<0||x>1200||y>580)return
  if(!force&&(labels.length>=max||occupied.some(([l,top,r,b])=>dx<r&&dx+w>l&&dy>top&&dy-size<b)))return
  reserve(dx-22,dy-size-12,w+44,size+30)
  labels.push([t.name,dx,dy,force])
 }
 if(focus)label(focus,X(focus.x),Y(focus.y),true)
 for(const town of towns){
  const x=X(town.x),y=Y(town.y)
  if(x<-5||y<-5||x>1205||y>585)continue
  const level=lit?town.night:0,rank=town.rank
  const r=(.7+rank*.22)*Math.min(2.25,Math.pow(zoom,.4))
  if(level>.02){
   ctx.globalAlpha=level*(.48+.52*rank/14)
   ctx.drawImage(lamp,x-r,y-r,r*2,r*2)
  }else if(zoom>=3||town.priority){
   ctx.fillStyle='#402f26aa'
   ctx.fillRect(x-r*.22,y-r*.22,r*.44,r*.44)
  }
  ctx.globalAlpha=1
  if(town===focus||labels.length>=max||x<8||x>1192||y<8||y>570)continue
  if(zoom<1.7?!town.priority:rank<Math.max(0,15-zoom*1.1))continue
  label(town,x,y,false)
 }
 if(focus&&!focus.id){
  ctx.beginPath()
  ctx.arc(X(focus.x),Y(focus.y),6,0,2*Math.PI)
  ctx.fillStyle='#ffe08f';ctx.fill()
  ctx.lineWidth=2;ctx.strokeStyle='#431b17';ctx.stroke()
 }
 // Keep lettering above the moving vessels, station rings and political wash.
 return labels.map(([name,x,y,force])=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" stroke-width="'+(size*.24)+'" fill="'+(force?'#ffe6a9':'#fdf8e7')+'">'+esc(name)+'</text>').join('')
}

export const echoPins=anomalies.map(({x,y,id,name})=>`<g transform="translate(${x} ${y})">
 <g class="unknown" data-echo="${id}"><title>${id} · ${esc(name)} · Unknown</title>
 <circle r="19" fill="transparent"/><circle class="echo-ring" stroke="#ba2946" stroke-width="2" fill="none"/>
 <path d="M0 -14L14 0L0 14L-14 0Z" fill="#751f32" stroke="#ffcc98" stroke-width="1.8"/>
 <text text-anchor="middle" y="6" fill="#fff7e2" font-size="18" font-weight="bold">?</text></g></g>`).join('')

export function livingChart(el,ready,timeZone,desk){
 const get=s=>el.querySelector(s),canvas=get('.chart-ground'),clock=get('.chart-clock')
 const ctx=canvas.getContext('2d'),terrain=new Image(),lamp=glow()
 const zone=clockZone(timeZone)
 const build=desk?.traffic||transport
 let network='agents',animate=build(get('.routes'),network)
 const enabled=new Set(tools.map(([id])=>id))
 let towns=[],shadow,sun,minute,position,scale=1,frame=0,visible=true,disposed=false
 let elapsed=0,last=0
 function phaseName(town){
  const h=sun.altitude(town.lon,town.lat)
  return h>0?'Daylight':h>-.17?'Twilight':'Night'
 }
 const redraw=()=>{
  if(!position||disposed)return
  const {zoom,cx,cy}=position
  ctx.setTransform(canvas.width/1200,0,0,canvas.height/580,0,0)
  ctx.clearRect(0,0,1200,580)
  const left=600-cx*zoom,top=290-cy*zoom
  if(terrain.naturalWidth)ctx.drawImage(terrain,left,top-20*zoom,1200*zoom,600*zoom)
  if(enabled.has('light'))ctx.drawImage(shadow,left,top,1200*zoom,580*zoom)
  get('.place-labels').innerHTML=enabled.has('cities')||position.focus?
   drawTowns(ctx,enabled.has('cities')?towns:[],position,enabled.has('light')):''
  const phase=get('[data-phase]')
  if(phase&&position.focus)phase.textContent=phaseName(position.focus)
 }
 function updateTime(){
  const now=new Date(),iso=now.toISOString()
  clock.textContent=stampTime(now,zone)
  clock.dataset.zone=zone
  for(const local of el.querySelectorAll('[data-local]'))local.textContent=stampTime(now,local.dataset.local)
  const wire=get('.wire-copy'),message=dispatches[network][Math.floor(now.getTime()/20000)%dispatches[network].length]
  if(desk)desk.transmit(now)
  else if(wire&&wire.textContent!==message){
   if(wire.textContent)window.dispatchEvent(new CustomEvent('lng-sound',{detail:'radio'}))
   wire.textContent=message
  }
  clock.dateTime=iso
  if(minute===iso.slice(0,16))return
  minute=iso.slice(0,16)
  sun=sunlight(now)
  shadow=twilight(sun)
  if(towns.length){
   for(const town of towns)town.night=darkness(sun.altitude(town.lon,town.lat))
   canvas.dataset.lit=towns.filter(t=>t.night>.5).length
  }
  redraw()
 }
 function tick(time){
  if(!last)last=time
  if(time-last>=1000/30){
   elapsed+=Math.min(150,time-last)
   last=time
   animate(elapsed,scale)
  }
  frame=requestAnimationFrame(tick)
 }
 function play(){
  cancelAnimationFrame(frame)
  last=0
  if(!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()})
 observer.observe(canvas)
 document.addEventListener('visibilitychange',play)
 const bands=el.querySelectorAll('[data-band]')
 for(const button of bands)button.onclick=()=>{
  const id=button.dataset.band,show=!enabled.has(id)
  if(show)enabled.add(id)
  else enabled.delete(id)
  button.setAttribute('aria-pressed',String(show))
  for(const group of el.querySelectorAll('[data-channel="'+id+'"]'))group.style.display=show?'':'none'
  get('.oceans').style.display=position.zoom>1||!enabled.has('cities')?'none':''
  redraw()
  animate(elapsed,scale)
 }
 terrain.onload=()=>{canvas.dataset.relief='ready';redraw()}
 terrain.src='maps/relief.webp'
 updateTime()
 const interval=setInterval(updateTime,1000)
 import('./maps/towns.mjs').then(({towns:rows})=>{
  if(disposed)return
  towns=gazetteer(rows)
  minute=null
  updateTime()
  ready()
 }).catch(error=>console.warn('Atlas gazetteer unavailable',error))
 return {
  network(id){
   if(id!==network){
    network=id
    animate=build(get('.routes'),id)
    for(const group of el.querySelectorAll('[data-channel]'))group.style.display=enabled.has(group.dataset.channel)?'':'none'
    if(!desk)get('.wire-copy').textContent=''
    updateTime()
   }
  },
  view(zoom,cx,cy,selected,focus){
   const small=canvas.clientWidth<560
   scale=(small?1.52:1)/zoom
   position={zoom,cx,cy,selected,focus,lamp,small}
   get('.oceans').style.display=zoom>1||!enabled.has('cities')?'none':''
   for(const pin of el.querySelectorAll('.unknown'))pin.setAttribute('transform','scale('+scale+')')
   redraw()
   animate(elapsed,scale)
  },
  find(query){
   if(query.length<3)return []
   const found=towns.filter(t=>t.key.startsWith(query))
   return found.sort((a,b)=>(a.key.length-b.key.length)||b.rank-a.rank).slice(0,4)
  },
  phase:phaseName,
  dispose(){
   disposed=true
   clearInterval(interval)
   observer.disconnect()
   document.removeEventListener('visibilitychange',play)
   cancelAnimationFrame(frame)
   terrain.onload=null
  }
 }
}
