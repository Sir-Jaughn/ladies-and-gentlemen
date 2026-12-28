import test from 'node:test'
import assert from 'node:assert/strict'
import {briefings,publicBriefing,matchBriefings} from '../website/services/briefings.mjs'
import {index} from '../foundry-system/library.mjs'
import {byCode} from '../foundry-system/branches.mjs'
import {zones} from '../foundry-system/zones.mjs'

test('Each optional case has a distinct address, real skill links and a player-safe briefing',()=>{
 assert.equal(new Set(briefings.map(file=>file.key)).size,briefings.length)
 assert.equal(new Set(briefings.map(file=>file.title)).size,briefings.length)
 for(const file of briefings){
  assert.match(file.key,/^[a-z-]+$/)
  if(file.branch)assert(byCode[file.branch],file.key)
  if(file.zone)assert(zones.some(z=>z.key===file.zone&&z.office===file.branch),file.key)
  assert.equal(file.leads.length,2)
  const copy=publicBriefing(file)
  assert(copy.includes(file.opening))
  for(const [skill,hint] of file.leads){
   assert(index.some(e=>e.group==='Skills'&&e.key===skill),skill)
   assert(copy.includes(hint))
  }
  assert(file.truth&&file.choice&&!copy.includes(file.truth)&&!copy.includes(file.choice))
  assert.deepEqual(matchBriefings(file.title),[file])
 }
})
test('Night Atlas scene names, locations and clues lead to playable case files',()=>{
 const plates=briefings.filter(f=>f.scene).map(f=>f.plate)
 assert.equal(plates.length,8)
 assert.equal(new Set(plates).size,8)
 for(const name of plates)assert.match(name,/^[a-z]+$/)
 for(const file of briefings.filter(f=>f.scene))assert(matchBriefings(file.scene).includes(file))
 assert.deepEqual(matchBriefings('KAMO kyoto').map(f=>f.key),['kyoto'])
 assert.deepEqual(matchBriefings('orchids Philippines').map(f=>f.key),['cebu'])
 assert.deepEqual(matchBriefings('signal six').map(f=>f.key),['nevada'])
 assert.equal(matchBriefings('unlisted-exhibit').length,0)
})
