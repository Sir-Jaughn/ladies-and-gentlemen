import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createFleet} from '../website/services/atlas/itineraries.mjs'
import {readDispatches,morse,pulses,valid} from '../website/services/atlas/signals.mjs'
import {keySignal} from '../website/services/atlas/telegraph.mjs'
import {localStations,findStations} from '../website/services/atlas/stations.mjs'

test('Every vessel and flight continues from its destination and has multiple onward ports',()=>{
 let seed=744
 const next=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const lanes=new Set()
 for(const channel of ['agents','regular']){
  const units=createFleet(channel,next)
  assert.equal(units.length,channel==='agents'?13:23)
  for(const u of units){
   const calls=new Set()
   for(let step=0;step<150;step++){
    const {path,from,to,duration,layover,wrap}=u.leg
    calls.add(to)
    if(u.type==='sea')lanes.add([from,to].sort().join('/'))
    const t=u.start+duration
    const moving=u.advance(t-duration*.3)
    assert.ok(moving.fraction>0&&moving.fraction<1&&Number.isFinite(moving.angle))
    assert.ok(path.every((p,i)=>p.y>0&&p.y<580&&(!i||Math.abs(p.x-path[i-1].x)<300)),from+' → '+to)
    assert.equal(!!wrap,path.some(p=>p.x<0||p.x>1200))
    u.advance(t+layover/2)
    assert.ok(u.position.stopped)
    const stop=u.position
    u.advance(t+layover+.01)
    assert.equal(u.leg.from,to)
    assert.ok(Math.abs(stop.x-u.position.x)<.01&&Math.abs(stop.y-u.position.y)<.01,from+' → '+to)
   }
   if(u.type!=='rail')assert.ok(calls.size>=3,u.name)
  }
 }
 assert.equal(lanes.size,51)
})
test('Modern station shapes include countries with different period outlines',()=>{
 const all=JSON.parse(readFileSync(new URL('../website/services/atlas/areas.json',import.meta.url)))
 for(const id of ['PH','NO','US','GB','IN','PK','SG','KR','UA','DE','FR','JP','BR','AU'])assert.match(all[id].path,/^M[0-9 ,MZhv-]+Z$/)
 assert(Object.keys(all).length>220)
})
test('The wireless reads only published public Atlas settings with valid positions',()=>{
 const entry={kind:'message',band:'both',lat:10,lon:124,title:'Dispatch',text:'SOS 12'}
 const row={id:'a',visibility:'public',kind:'settings',title:'@atlas/Dispatch',body:JSON.stringify(entry)}
 const drafts=[{...row,hidden:true},{...row,campaign:'team'},{...row,visibility:'team'},{...row,kind:'archive'},{...row,title:'Normal'},{...row,body:'{'},{...row,body:JSON.stringify({...entry,lon:999})}]
 assert.deepEqual(readDispatches(drafts),[])
 assert.equal(readDispatches(drafts,true).length,1)
 assert.equal(readDispatches([row])[0].text,'SOS 12')
 for(const d of [{kind:'constructor'},{text:''},{lon:null},{lat:85},{band:'private'},{text:'x'.repeat(361)}])assert(!valid({...entry,...d}))
})
test('Morse uses actual message text and separate 1, 3 and 7 unit gaps, with cancellable tones',()=>{
 assert.equal(morse('Sós 12'),'... --- ... / .---- ..---')
 assert.deepEqual(pulses('.. - / .'),[[0,1],[2,1],[6,3],[16,1]])
 const tones=[],ends=[]
 const ctx={currentTime:0,createGain:()=>({connect(){},disconnect(){},gain:{setValueAtTime(){},linearRampToValueAtTime:v=>tones.push(v)}}),
  createOscillator:()=>({frequency:{},connect(){},disconnect(){},start(){},stop:t=>ends.push(t)})}
 const cancel=keySignal(ctx,{},morse('SOS'),.25,()=>{})
 assert.equal(tones.filter(n=>n>0).length,9)
 assert.equal(ends.length,1)
 cancel()
 assert.equal(ends.length,2)
})
test('The tuner discards foreign, stale, mixed-format, local and incompatible streams',()=>{
 const station={name:'News desk',tags:'news,talk',codec:'MP3',lastcheckok:1,countrycode:'PH',url_resolved:'https://station.example.org/live'}
 const results=localStations([{...station,tags:'pop,news,talk'},{...station,countrycode:'US'},{...station,lastcheckok:0},{...station,hls:1},
  ...['http://station.example.org','https://127.0.0.1','https://host.local','https://user:pass@station.example.org','javascript:alert(0)'].map(url=>({...station,url_resolved:url})),
  {...station,name:'Radio Music'},station,station],'PH')
 assert.deepEqual(results.map(x=>x.name),['News desk'])
 assert.equal(localStations([station],'PH',()=>false).length,0)
})
test('Radio Browser mirror failover only requests directory metadata',async t=>{
 const calls=[]
 t.mock.method(globalThis,'fetch',async url=>{
  calls.push(url)
  if(calls.length===1)return Response.json([])
  if(calls.length<=3)throw Error('Mirror unavailable')
  return Response.json([{name:'National News',tags:'news,talk',codec:'MP3',lastcheckok:1,countrycode:'PH',url_resolved:'https://station.example.org/live'}])
 })
 const rows=await findStations('PH',new AbortController().signal,()=>true)
 assert.equal(rows.length,1)
 assert.equal(calls.length,5)
 assert.ok(calls.every(s=>new URL(s).hostname.endsWith('.api.radio-browser.info')))
})
