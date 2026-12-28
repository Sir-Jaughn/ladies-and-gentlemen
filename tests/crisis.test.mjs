import test from 'node:test'
import assert from 'node:assert/strict'
import {alarms,expires,hazards,newAlert,onAir,perimeter,standDown,status} from '../website/services/atlas/crises.mjs'
import {position,valid,readDispatches} from '../website/services/atlas/signals.mjs'
import {soundAlarm} from '../website/services/atlas/alarms.mjs'

const time=Date.parse('2026-12-28T03:00:00Z')
const red={...newAlert(true),lat:0,lon:0}
const watch={...newAlert(),severity:'watch',alarm:'none',band:'agents',lat:10,lon:123}
const record=(data,id='test')=>({id,visibility:'public',kind:'settings',title:'@atlas/crisis/'+data.title,body:JSON.stringify(data),updated_at:new Date(time).toISOString()})

test('Every hazard supports a worldwide or a local alert. Malformed and spoofed records stay out.',()=>{
 for(const [hazard,[title,text]] of Object.entries(hazards)){
  for(const entry of [watch,red])assert(valid({...entry,hazard,title,text}))
 }
 for(const change of [{site:'public'},{severity:'constructor'},{radius:-10},{alarm:'file'},{duration:-1},{band:'agents'},{lat:20},{hazard:'unknown'},{severity:'clear'}]){
  assert(!valid({...red,...change}))
 }
 const r=record(red)
 assert.deepEqual(readDispatches([{...r,hidden:true},{...r,title:'@atlas/news'},{...r,visibility:'personal'},{...r,campaign:'other'},{...r,updated_at:null}]),[])
 const [admin]=readDispatches([{...r,hidden:true}],true)
 assert.equal(status(admin,time),'Hidden')
 assert.equal(onAir([admin],time).length,0)
 const [entry]=readDispatches([record({...red,id:'intruder',hidden:true,updated_at:'2032-01-01',extra:1})])
 assert.equal(entry.id,'test')
 assert.equal(entry.updated_at,r.updated_at)
 assert.equal(entry.extra,undefined)
 assert.equal(position(entry),'Worldwide')
})
test('Urgency, expiry and all-clear use the stored publication revision',()=>{
 const normal={id:'bulletin',kind:'announcement',updated_at:new Date(time).toISOString()}
 const rows=readDispatches([record(watch,'watch'),record(red,'red'),record({...watch,severity:'warning',duration:0},'warning')])
 const list=[normal,...rows]
 assert.deepEqual(onAir(list,time).map(d=>d.id),['red','warning','watch','bulletin'])
 assert.deepEqual(onAir(list,time+3600000).map(d=>d.id),['warning','bulletin'])
 assert.equal(status(rows[0],time+3599999),'Live')
 assert.equal(status(rows[0],time+3600000),'Expired')
 const clear=standDown(rows[1])
 assert(valid(clear))
 assert.equal(clear.alarm,'none')
 assert.equal(clear.site,true)
 assert.equal(status(clear,time),'All clear')
 assert.equal(expires(clear),time+900000)
 assert.equal(onAir([clear],time+900000).length,0)
 assert.notEqual(clear.text,red.text)
})
test('Local warnings wrap across the date line and worldwide alerts leave no phantom marker',()=>{
 const p={x:1199,y:120}
 assert.equal(perimeter(watch,p).length,2)
 assert.equal(perimeter(watch,{x:700,y:120}).length,1)
 assert.deepEqual(perimeter(red,p),[])
 assert.deepEqual(perimeter(standDown(watch),p),[])
})
test('Alarms fade out in under four seconds and stop on cancellation',()=>{
 for(const tone of Object.keys(alarms)){
  let end,off=false
  const amplitudes=[]
  const ctx={currentTime:0,createGain:()=>({connect(){},disconnect(){off=true},gain:{setValueAtTime(){},linearRampToValueAtTime:v=>amplitudes.push(v)}}),
   createOscillator:()=>({frequency:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){},start(){},stop:t=>{end=t}})}
  const cancel=soundAlarm(ctx,{},tone,.4,()=>{})
  if(tone==='none')assert.equal(end,undefined)
  else{
   assert(end>0&&end<4)
   assert.equal(amplitudes.at(-1),0)
   assert(Math.max(...amplitudes)<.12)
  }
  cancel()
  assert(off)
 }
})
