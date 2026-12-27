import areas from './areas.json'
import {byCode,branches} from '../../../foundry-system/branches.mjs'
import {findStations} from './stations.mjs'
import {enable,levels} from './telegraph.mjs'

const name=code=>byCode[code]?.country||areas[code]?.name
const places=Array.from(new Set([...Object.keys(areas),...branches.map(b=>b.code).filter(c=>/^[A-Z]{2}$/.test(c))]))
 .sort((a,b)=>name(a).localeCompare(name(b)))

export function receiver({root,drawer,zoomTo},desk){
 const map=document.createElementNS('http://www.w3.org/2000/svg','g')
 map.setAttribute('class','radio-areas')
 map.setAttribute('transform','scale(.1)')
 map.innerHTML=Object.entries(areas).map(([code,{path}])=>
  '<path data-country="'+code+'" fill-rule="evenodd" vector-effect="non-scaling-stroke" d="'+path+'"/>').join('')
 root.querySelector('.politics').after(map)
 const panel=document.createElement('section')
 panel.className='receiver'
 panel.innerHTML='<div class="dial-title"><i></i><strong>National radio</strong><small>Live · Today</small></div>'+
  '<p>Select a country on the map for local news and talk. Live broadcasts use modern borders.</p>'+
  '<select aria-label="Radio country"><option value="">Choose a country…</option></select>'+
  '<select hidden aria-label="Radio station"></select><p class="receiver-status" role="status"></p>'+
  '<div class="receiver-actions"><button type="button" hidden></button><a hidden target="_blank" rel="noopener noreferrer">Station site ↗</a></div>'+
  '<small>Station listings by <a href="https://www.radio-browser.info/" rel="noopener noreferrer" target="_blank">Radio Browser</a>. Audio comes from the broadcaster.</small>'
 root.querySelector('.regular-index').before(panel)
 const [country,station]=panel.querySelectorAll('select'),status=panel.querySelector('[role=status]'),play=panel.querySelector('button'),home=panel.querySelector('.receiver-actions a')
 for(const code of places)country.add(new Option(name(code),code))
 let list=[],controller,audio,timer,code='',state='idle',index=0
 const supported=document.createElement('audio')
 function show(stateName,message){
  state=stateName
  panel.dataset.state=state
  status.textContent=message
  play.hidden=state==='idle'
  play.textContent=state==='playing'||state==='connecting'||state==='loading'?'Stop':!list.length?'Retry':levels().mute?'Enable sound & listen':'Listen live'
  station.hidden=!list.length
  home.hidden=!list[index]?.homepage
  if(!home.hidden)home.href=list[index].homepage
  desk()
 }
 function quiet(){
  clearTimeout(timer)
  const stream=audio
  audio=null
  if(stream){
   stream.onplaying=stream.onerror=stream.onended=stream.onwaiting=null
   stream.pause()
   stream.removeAttribute('src')
   stream.load()
   window.dispatchEvent(new CustomEvent('lng-reception',{detail:false}))
  }
 }
 function stop(){
  controller?.abort()
  quiet()
  if(code)show('paused',list.length?'Radio stopped.':'Station search stopped.')
 }
 function connect(i,tries=0){
  quiet()
  if(!list[i]||!levels().volume||levels().mute||document.hidden){show('ready','Station ready. Press the button below to listen.');return}
  station.selectedIndex=index=i
  const entry=list[i],stream=audio=new Audio()
  stream.volume=levels().volume
  stream.preload='none'
  show('connecting','Tuning to '+entry.name+'…')
  function fail(error){
   if(audio!==stream)return
   quiet()
   if(error?.name==='NotAllowedError')return show('ready','Press Listen live to allow playback in this browser.')
   if(tries<2&&i+1<list.length)return connect(i+1,tries+1)
   show('error','No signal. Try another station or the broadcaster’s own site.')
  }
  stream.onplaying=()=>{
   if(audio!==stream)return
   clearTimeout(timer)
   show('playing','On air · '+entry.name)
   window.dispatchEvent(new CustomEvent('lng-reception',{detail:true}))
  }
  stream.onerror=stream.onended=fail
  stream.onwaiting=()=>{clearTimeout(timer);timer=setTimeout(fail,12000)}
  timer=setTimeout(fail,11000)
  stream.src=entry.stream
  stream.play().catch(fail)
 }
 async function tune(next){
  controller?.abort()
  quiet()
  code=country.value=next
  root.querySelectorAll('[data-country].listening').forEach(n=>n.classList.remove('listening'))
  map.querySelector('[data-country="'+code+'"]')?.classList.add('listening')
  list=[]
  station.replaceChildren()
  drawer(true)
  panel.parentElement.scrollTop=0
  if(!code){show('idle','');return}
  const layer=root.querySelector('[data-band=radio]')
  if(layer.getAttribute('aria-pressed')==='false')layer.click()
  const request=controller=new AbortController()
  show('loading','Checking local stations…')
  try{
   const rows=await findStations(code,request.signal,mime=>supported.canPlayType(mime))
   if(request.signal.aborted)return
   list=rows
   index=0
   for(const [i,item] of list.entries())station.add(new Option(item.name+(item.language?' · '+item.language:''),i))
   if(!list.length){show('empty','No compatible live news or talk station found here. Try another country.');return}
   connect(0)
  }catch{if(!request.signal.aborted)show('error','The station directory is offline. Try again in a moment.')}
 }
 country.onchange=()=>{
  const place=byCode[country.value]
  if(place)zoomTo(3,place.x,place.y)
  tune(country.value)
 }
 station.onchange=()=>{index=station.selectedIndex;connect(index)}
 play.onclick=()=>{
  if(audio||state==='loading')return stop()
  if(!enable())return
  if(!list.length)tune(code)
  else connect(index)
 }
 function volume(){
  const mix=levels()
  if(audio){
   if(mix.mute||!mix.volume)stop()
   else audio.volume=mix.volume
  }else if(code&&list.length)show(state,status.textContent)
 }
 const visibility=()=>{if(document.hidden&&(audio||state==='loading'))stop()}
 const pause=()=>{if(audio||state==='loading')stop()}
 const layer=root.querySelector('[data-band=radio]')
 const toggle=()=>{if(layer.getAttribute('aria-pressed')==='false')pause()}
 layer.addEventListener('click',toggle)
 window.addEventListener('lng-morse',pause)
 window.addEventListener('lng-receiver-change',volume)
 document.addEventListener('visibilitychange',visibility)
 return {
  panel,
  tune,
  hit(target){
   const country=target.dataset.country
   if(country)return {hint:name(country)+' · Tune local radio',pick:()=>tune(country)}
  },
  reading(){return audio||state==='loading'?name(code)+' · '+status.textContent:''},
  stop,
  dispose(){
   layer.removeEventListener('click',toggle)
   window.removeEventListener('lng-morse',pause)
   window.removeEventListener('lng-receiver-change',volume)
   document.removeEventListener('visibilitychange',visibility)
   controller?.abort()
   quiet()
  }
 }
}
