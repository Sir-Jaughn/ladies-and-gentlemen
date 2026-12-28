import {crisis,globalAlert,onAir,perimeter,revision} from './crises.mjs'
import {project} from '../../../foundry-system/sky.mjs'
import {civicPosts,dispatches} from '../../../foundry-system/wire.mjs'
import {esc} from '../../../foundry-system/rules.mjs'
import {drawTraffic} from './traffic.mjs'
import {readDispatches,label,marks,color,position,morse} from './signals.mjs'
import {keyButton,stopKey} from './telegraph.mjs'
import {receiver} from './receiver.mjs'
import '../../styles/wireless.css'

const watch=[
 'Cebu · At low tide the ferry bell rang inland. Watch the customs cellar.',
 'Riga · A courier left two copies of the same passport. The photographs are facing one another.',
 'Bombay · The wireless operator on the night shift can hear his own relief arriving tomorrow.',
 'Manila · Pier 3 has gone dark. The pilot is guiding the hospital launch in by hand.',
 'Cairo · The museum requests a second witness before the blue case is opened.',
 'Tokyo · A blank telegram came through still wet with seawater. Hold the line for a reply.',
 'Reykjavík · The survey has found fresh boot marks beyond the last guide rope.',
 'Lisbon · All lamps in the customs hall failed at once. A ship’s name is visible on the glass.',
 'Singapore · The sealed mail has cleared inspection. Send a clerk to the landing steps.',
 'Lima · Signal received from the abandoned mine. Stand by for the second shift.',
 'Elba · Seven visitors ashore. The porter has counted eight shadows at the gate.',
 'Dakar · The lighthouse keeper reports an answering flash from the dunes.',
 'Dispatch office · Send the missing passenger list to Cebu by hand. Keep one copy in the safe.',
 'Cebu · The soundings match a street plan. No more diving until the survey officer arrives.'
]
const reports=[...dispatches.agents,...watch]
const civicCountries={'Pearl Harbor':'US',Manila:'PH','Port Said':'EG',Singapore:'SG',London:'GB','New York':'US',Tokyo:'JP','Cape Town':'ZA'}
function incoming(fleet,n){
 if(n%3!==2)return reports[(n-Math.floor(n/3))%reports.length]
 const u=fleet[(Math.floor(n/3)*5)%fleet.length],{from,to}=u.leg
 return u.name+' · '+(u.position?.stopped?'Standing by at '+to+'.':'Out of '+from+', bound for '+to+'.')+' '+
  (u.type==='air'?'Air desk has the flight log.':'Next report at the harbour lights.')
}
export function createDesk(records,admin){
 const fleets={}
 let root,drawer,zoomTo,narrow,paper,band='agents',radio,wire,bulletin,logbook,pins,chosen,latest,detail,removeKey
 let rows=onAir(readDispatches(records)),visible=[],lastTick=-1,lastPin=0,disposed=false,bandTime=0
 const $=s=>root.querySelector(s)
 const transmitted=new Set()
 function locate({x,y}){
  zoomTo(3.7,x,y)
  if(narrow())drawer(false)
 }
 function activate(panel){
  drawer(true)
  paper.scrollTop+=panel.getBoundingClientRect().top-paper.getBoundingClientRect().top-10
 }
 function readout(){
  if(!wire)return
  wire.textContent=(band==='regular'&&radio?.reading())||latest||''
 }
 function logLine(text,now){
  const time=now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'})
  const history=logbook.querySelector('ol')
  const line=document.createElement('li')
  line.innerHTML='<time>'+esc(time)+'</time>'+esc(text)+'<details><summary>Morse</summary><code>'+morse(text)+'</code><button></button></details>'
  const toggle=line.querySelector('details')
  let remove
  toggle.ontoggle=()=>{
   remove?.()
   if(toggle.open&&toggle.isConnected)remove=keyButton(line.querySelector('button'),text)
  }
  line.release=()=>remove?.()
  history.prepend(line)
  if(history.children.length>8){history.lastChild.release();history.lastChild.remove()}
 }
 function clearHistory(){
  const history=logbook.querySelector('ol')
  for(const node of history.children)node.release()
  history.replaceChildren()
 }
 function announce(text,now,sound){
  latest=text
  readout()
  if(band==='agents')logLine(text,now)
  if(sound&&!document.hidden&&!radio.reading())window.dispatchEvent(new CustomEvent('lng-sound',{detail:'radio'}))
 }
 function transmit(now){
  if(!root||document.hidden)return
  const t=now.getTime(),agents=band==='agents'
  if(t-lastTick<(agents?9000:20000)||$('.wire-line').hidden||root.classList.contains('without-incidents'))return
  const priority=visible.find(d=>!transmitted.has(d.id+d.updated_at))
  const pin=priority||(visible.length&&bandTime%4===3?visible[lastPin++%visible.length]:null)
  const message=pin?(crisis(pin)?label(pin)+' · ':'')+pin.title+' · '+pin.text:agents?incoming(fleets.agents,bandTime):dispatches.regular[bandTime%dispatches.regular.length]
  if(pin)transmitted.add(pin.id+pin.updated_at)
  announce(message,now,(!pin||!crisis(pin))&&(lastTick>0||!!priority))
  lastTick=t
  bandTime++
 }
 function closeDetail(){
  removeKey?.();removeKey=null;chosen=null;detail.replaceChildren();detail.hidden=true
  pins.querySelector('.selected')?.classList.remove('selected')
 }
 function inspect(d,center){
  closeDetail()
  chosen=d
  detail.hidden=false
  detail.style.setProperty('--signal',color(d))
  detail.innerHTML='<button class="clear-wire" aria-label="Close transmission">×</button><small>'+label(d)+' · '+position(d)+'</small>'+
   '<h3>'+esc(d.title)+'</h3><p>'+esc(d.text)+'</p><details><summary>International Morse</summary><code>'+morse(d.text)+'</code></details>'+
   '<div><button data-key>Play Morse</button><button data-show>On map</button></div>'
  detail.querySelector('.clear-wire').onclick=closeDetail
  removeKey=keyButton(detail.querySelector('[data-key]'),d.text)
  const {x,y}=project(d.lon,d.lat)
  detail.querySelector('[data-show]').hidden=globalAlert(d)
  detail.querySelector('[data-show]').onclick=()=>{zoomTo(5,x,y);drawer(false)}
  pins.querySelector('[data-publication="'+visible.indexOf(d)+'"]')?.classList.add('selected')
  if(center&&!globalAlert(d))zoomTo(4,x,y)
  activate(detail)
 }
 function render(){
  visible=rows.filter(d=>d.band===band||d.band==='both')
  bulletin.hidden=!visible.length
  bulletin.querySelector('summary').textContent='Field transmissions · '+visible.length
  const zones=visible.map(d=>perimeter(d,project(d.lon,d.lat)).map(({cx,cy,rx,ry})=>
   '<ellipse class="hazard-zone" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+color(d)+'" fill-opacity=".2" stroke="'+color(d)+'" stroke-dasharray="6 3" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/>'
  ).join('')).join('')
  pins.innerHTML=zones+visible.map((d,i)=>{
   if(globalAlert(d))return ''
   const {x,y}=project(d.lon,d.lat)
   return '<g transform="translate('+x+' '+y+')" color="'+color(d)+'"><g class="marker" data-publication="'+i+'">'+
    '<title>'+esc(label(d)+' · '+d.title)+'</title><circle class="signal-wave" r="17" fill="none" stroke="currentColor"/>'+
    '<circle r="14" stroke="currentColor" fill="#151a20" stroke-width="1.6"/><path d="'+marks[d.kind]+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></g></g>'
  }).join('')
  bulletin.querySelector('div').innerHTML=visible.map((d,i)=>'<button data-entry="'+i+'" style="--signal:'+color(d)+'"><small>'+label(d)+'</small>'+esc(d.title)+'</button>').join('')
  const scale=1/Number($('.planet').dataset.zoom||1)
  pins.querySelectorAll('.marker').forEach(node=>node.setAttribute('transform','scale('+scale+')'))
  if(chosen){
   const index=visible.findIndex(d=>d.id===chosen.id&&d.updated_at===chosen.updated_at)
   if(index<0)closeDetail()
   else pins.querySelector('[data-publication="'+index+'"]')?.classList.add('selected')
  }
 }
 function sync(next){
  if(disposed||JSON.stringify(rows)===JSON.stringify(next))return
  const current=new Set(next.map(revision))
  const removed=rows.some(d=>!current.has(revision(d)))
  rows=next
  if(removed){clearHistory();latest='';readout()}
  render()
  if(visible.length)bulletin.open=true
  lastTick=0
  transmit(new Date())
 }
 function view(){
  window.dispatchEvent(new CustomEvent('lng-atlas-view',{detail:disposed?null:{
   root,band,sync,inspect:d=>{
    const current=visible.find(n=>revision(n)===revision(d))
    if(!current)return
    if(root.classList.contains('without-incidents'))root.querySelector('[data-overlay="incidents"]')?.click()
    inspect(current,true)
   }
  }}))
 }
 return {
  transmit,
  traffic:(group,network)=>drawTraffic(group,network,fleets,locate),
  attach(context){
   ;({root,drawer,zoomTo,narrow}=context)
   paper=$('.atlas-paper')
   wire=$('.wire-copy')
   const line=$('.wire-line')
   line.setAttribute('role','button')
   line.setAttribute('tabindex','0')
   line.onclick=()=>{
    if(band==='agents')logbook.open=true
    activate(band==='regular'?radio.panel:logbook)
   }
   line.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();line.click()}}
   paper.insertAdjacentHTML('afterbegin','<section class="transmission" hidden></section>'+
    '<details class="field-signals" open><summary></summary><div></div></details>'+
    '<details class="radio-log"><summary>Wireless log · Agents</summary><ol></ol></details>')
   logbook=$('.radio-log');bulletin=$('.field-signals');detail=$('.transmission')
   const manifest=$('.manifest')
   logbook.before(manifest)
   manifest.querySelector('summary').innerHTML='<svg viewBox="-18 -16 36 32" aria-hidden="true"><path d="'+$('[data-band=sea] path').getAttribute('d')+'"/></svg> Transport register'
   if(admin)paper.insertAdjacentHTML('afterbegin','<a class="map-admin" href="#admin/atlas">Manage Atlas ↗</a>')
   pins=document.createElementNS('http://www.w3.org/2000/svg','g')
   pins.setAttribute('class','field-pins')
   $('.sphere').append(pins)
   bulletin.onclick=e=>{
    const b=e.target.closest('[data-entry]')
    if(b)inspect(visible[b.dataset.entry],true)
   }
   radio=receiver(context,readout)
   $('.credit').append(' Live national radio uses present-day Natural Earth outlines and third-party broadcasters.')
   view()
  },
  tune(id){
   band=id
   if(id==='agents')radio.stop()
   stopKey()
   closeDetail()
   logbook.hidden=id==='regular'
   radio.panel.hidden=id!=='regular'
   if(id==='regular'){
    detail.after(radio.panel)
    if(!narrow())drawer(true)
   }
   $('.wire-line strong').textContent=id==='agents'?'Agents':'Radio'
   $('.wire-line').title=id==='agents'?'Open wireless log':'Open live radio'
   lastTick=0
   bandTime=Math.floor(Date.now()/(id==='agents'?9000:20000))
   render()
   view()
   transmit(new Date())
  },
  station(index){
   const code=civicCountries[civicPosts[index][0]]
   if(code)radio.tune(code)
  },
  hit(target){
   const signal=target.closest('[data-publication]')
   if(signal){
    const d=visible[signal.dataset.publication]
    if(d)return {hint:label(d)+' · '+d.title,pick:()=>inspect(d,false)}
   }
   if(band==='regular')return radio.hit(target)
  },
  dispose(){
   disposed=true
   view()
   clearHistory()
   closeDetail()
   stopKey()
   radio.dispose()
  }
 }
}
