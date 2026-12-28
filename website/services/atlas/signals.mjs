import {crisis,globalAlert,levels,hazards,validCrisis,properties,radii} from './crises.mjs'
export const kinds={anomaly:'Anomaly',issue:'Issue',announcement:'Announcement',message:'Message'}
export const bands={agents:'Agents Channel',regular:'Regular Channel',both:'Both channels'}
export const colors={anomaly:'#e9b1ff',issue:'#ff997d',announcement:'#ffd27e',message:'#84e2db'}
export const marks={
 crisis:'M0 -12L12 9H-12Z M0 -5V2M0 5V7',
 anomaly:'M0 -11L10 0 0 11 -10 0Z M-3 0H3M0 -3V3',
 issue:'M0 -11L11 9H-11Z M0 -4V2M0 5V6',
 announcement:'M-10 -3H-5L7 -9V7L-5 2H-10Z M-6 3L-3 9H0L-2 4M10 -3V2',
 message:'M-11 -7H11V7H-11Z M-10 -6L0 2 10 -6'
}
export const reserved=r=>r.kind==='settings'&&r.visibility==='public'&&!r.campaign&&typeof r.title==='string'&&r.title.startsWith('@atlas/')
export function valid(d){
 return !!d&&typeof d.kind==='string'&&(crisis(d)?validCrisis(d):Object.hasOwn(kinds,d.kind))&&typeof d.band==='string'&&Object.hasOwn(bands,d.band)&&
  typeof d.title==='string'&&d.title.trim().length>0&&d.title.length<=78&&
  typeof d.text==='string'&&d.text.trim().length>0&&d.text.length<=360&&
  Number.isFinite(d.lat)&&d.lat>=-90&&d.lat<=84&&Number.isFinite(d.lon)&&Math.abs(d.lon)<=180
}
export function readDispatches(records,includeHidden=false){
 return records.flatMap(r=>{
  if(!reserved(r)||(!includeHidden&&r.hidden))return []
  try{
   const d=JSON.parse(r.body)
   if(valid(d)&&(!crisis(d)||(r.title.startsWith('@atlas/crisis/')&&Number.isFinite(Date.parse(r.updated_at)))))return [{...(crisis(d)?properties(d):{}),kind:d.kind,band:d.band,title:d.title,text:d.text,lon:d.lon,lat:d.lat,id:r.id,hidden:!!r.hidden,updated_at:r.updated_at}]
  }catch{}
  return []
 })
}
export const color=d=>crisis(d)?levels[d.severity].color:colors[d.kind]
export const label=d=>crisis(d)?levels[d.severity].label+' · '+hazards[d.hazard][0]:kinds[d.kind]
export const position=d=>globalAlert(d)?'Worldwide':(crisis(d)?radii[d.radius]+' · ':'')+Math.abs(d.lat).toFixed(2)+'° '+(d.lat<0?'S':'N')+' · '+Math.abs(d.lon).toFixed(2)+'° '+(d.lon<0?'W':'E')

const letters='.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.'.split(' ')
const codes={...Object.fromEntries(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',(c,i)=>[c,letters[i]])),
 '.':'.-.-.-',',':'--..--','?':'..--..',"'":'.----.','!':'-.-.--','/':'-..-.','(':'-.--.',')':'-.--.-',
 '&':'.-...',':':'---...','=':'-...-','+':'.-.-.','-':'-....-','"':'.-..-.','@':'.--.-.'}
export function morse(text){
 const value=text.normalize('NFD').replace(/\p{M}/gu,'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').toUpperCase().trim()
 return value.split(/\s+/).map(word=>Array.from(word,c=>codes[c]||codes['?']).join(' ')).join(' / ')
}
// Timing in dit units. The gap between letters includes the last element gap.
export function pulses(code){
 const events=[]
 let t=0
 for(const word of code.split(' / ')){
  for(const letter of word.split(' ')){
   for(const dot of letter){
    const duration=dot==='.'?1:3
    events.push([t,duration])
    t+=duration+1
   }
   t+=2
  }
  t+=4
 }
 return events
}
