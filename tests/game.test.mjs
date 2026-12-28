import {checkFor,defenses,defendHits,hitResult,defenseFor,profile as ammoProfile} from '../foundry-system/defense.mjs'
import {zones,designations,zoneByKey,zoneByTerritory,zonesOf,zoneText} from '../foundry-system/zones.mjs'
import {test} from 'node:test'
import './atlas.test.mjs'
import './crisis.test.mjs'
import './briefings.test.mjs'
import './journal.test.mjs'
import {officeZones,stampTime,clockZone} from '../foundry-system/clocks.mjs'
import {timetables,zoneReport} from '../foundry-system/wire.mjs'
import {unwrap} from '../foundry-system/living.mjs'
import {curriculum,reading} from '../foundry-system/book.mjs'
import {volume,starts,leafGuides} from '../foundry-system/rule-pages.mjs'
import {sunlight,darkness,anomalies,project,crossings,flights} from '../foundry-system/sky.mjs'
import {towns} from '../foundry-system/maps/towns.mjs'
import './salon.test.mjs'
import './binder.test.mjs'
import {relics,relicRule,loaded,ammoPatch,formPatch,formOf} from '../foundry-system/relics.mjs'
import {activeFile,example,practiceSkills,practiceRoll} from '../website/services/desk.mjs'
import {readFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start,catalog,derive,defaults,trauma,injuries,character} from '../foundry-system/ledger.mjs'
import {faces,resolve,powers,powerStatus} from '../foundry-system/rules.mjs'
import {loadout,plan,settle,reloadCount} from '../foundry-system/exchange.mjs'
import {propagate,registerSync} from '../foundry-system/tokens.mjs'
import {replaceInventory} from '../foundry-system/operations.mjs'
import {chapters} from '../foundry-system/book.mjs'
import {allocation,rollScores,budget,issuedItem,itemProblem} from '../website/services/intake.mjs'
import {withNote,readNotes,strokePath} from '../foundry-system/notebook.mjs'
test('point buy, manual scores and dice are distinct choices',()=>{
 assert.equal(budget,465)
 assert.equal(allocation({scores:start}).problem,'')
 const scores={...start,str:73}
 assert.ok(allocation({scores}).problem)
 assert.equal(allocation({scores,method:'manual'}).problem,'')
 assert.ok(allocation({scores:{...scores,str:0},method:'manual'}).problem)
 const result=rollScores(()=>2)
 assert.equal(result.scores.str,30)
 assert.equal(result.scores.edu,50)
 assert.equal(allocation({...result,method:'rolled'}).problem,'')
 result.dice.int[0]=9
 assert.ok(allocation({...result,method:'rolled'}).problem)
})
test('typed notes and pen strokes survive a dossier transfer with the branch intact',()=>{
 const n={id:'abc',title:'Key',body:'Found by the door.',lines:[[1,12,32,37,104],[0,758,221]]}
 const bio=withNote({branch:'JP',location:'Aboard a ship'},n)
 const input={format:'lng-agent',schema:1,name:'Ada',uid:'demo0001',type:'agent',system:{bio},items:[]}
 const copy=character(JSON.parse(JSON.stringify(character(input))))
 assert.deepEqual(readNotes(copy.system.bio),[n])
 assert.equal(copy.system.bio.location,bio.location)
 assert.equal(copy.system.bio.branch,bio.branch)
 assert.equal(strokePath(n.lines[0]),'M12 32 37 104')
 assert.throws(()=>withNote(bio,{...n,lines:[[1,4,800]]}))
 assert.throws(()=>withNote(bio,{...n,lines:[[2,5,'"><script>']]}))
 assert.equal(readNotes(withNote(bio,n,true)).length,0)
})
test('only approved proposals issue gear and the server catalogue matches the client',()=>{
 const form={name:'Stopwatch',skill:'spot',damage:'',healing:'',description:'Record a time.',kind:'gear',id:'clock'}
 assert.equal(itemProblem(form),'')
 assert.ok(itemProblem({...form,damage:'1d999'}))
 for(const status of ['pending','rejected'])assert.equal(issuedItem({...form,status}),null)
 const item=issuedItem({...form,status:'approved'})
 assert.equal(item.system.approvalId,'clock')
 const snapshot=JSON.parse(readFileSync(new URL('../supabase/migrations/20261223060000_item_requests.sql',import.meta.url),'utf8').split('$catalog$')[1])
 assert.deepEqual(snapshot,Object.fromEntries(Object.entries(gear).map(([k,v])=>[v.name,[k,v.type,v.system.desc,v.system.skill||'',v.system.damage||'',v.system.healing||'',v.system.relic||'']])))
})
test('Atlas uses UTC solar lighting, with polar night and a gradual twilight',()=>{
 const at=(utc,lon,lat)=>darkness(sunlight(new Date(utc)).altitude(lon,lat))
 for(const [lon,lat] of [[123.9,10.31],[120.98,14.61]]){
  assert.equal(at('2026-03-20T04:00:00Z',lon,lat),0)
  assert.equal(at('2026-03-20T16:00:00Z',lon,lat),1)
 }
 for(const {lon,lat,x,y} of anomalies){
  assert.equal(at('2026-12-21T00:00:00Z',lon,lat),0)
  assert.ok(at('2026-06-21T12:00:00Z',lon,lat)>.99)
  assert.ok(x>0&&x<1200&&y>510&&y<580)
 }
 assert.ok(darkness(0)>0&&darkness(0)<darkness(-.10)&&darkness(-.10)<1)
 assert.deepEqual(project(-180,84),{x:0,y:0})
 assert.deepEqual(project(180,-90),{x:1200,y:580})
 assert.ok(towns.length>7000&&towns.some(([name,iso])=>name==='Cebu'&&iso==='PH'))
 assert.equal(new Set(anomalies.map(a=>a.id)).size,3)
 for(const [,points] of crossings){
  assert.ok(points.length>=3)
  // The Pacific liner must cross the edge without drawing a line over Eurasia.
  assert.ok(points.every(([lon],i)=>!i||Math.abs(lon-points[i-1][0])<90))
 }
 assert.ok(flights.length>3)
})

test('Practice follows class training, pinned custom skills and the current owner',()=>{
 for(const calling of Object.keys(paths)){
  const c=example(calling)
  const {picks,stats}=practiceSkills(c)
  assert.equal(picks.length,5)
  for(const k of picks)assert.equal(stats[k][1],career(calling).ratings[k])
 }
 const c=example('Medium')
 assert.equal(practiceSkills(c).stats.channel[1],75)
 c.system.extra.customx={name:'Signal reading',value:47}
 c.system.favorites.customx=true
 const snapshot=JSON.stringify(c)
 const {picks,stats}=practiceSkills(c)
 assert.deepEqual(picks,['customx'])
 assert.equal(stats.customx[1],47)
 assert.equal(JSON.stringify(c),snapshot)
 const a={id:'a',owner:'owner'},b={id:'b',owner:'other'}
 assert.deepEqual(activeFile('owner',[b,a]),{own:[a],file:a})
 assert.equal(activeFile('owner',[b]).file,undefined)
})
test('Practice uses the Foundry percentile rules for shared ones, bonus and penalty dice',()=>{
 const roll=(mod,dice)=>practiceRoll(75,2,mod,()=> (dice.shift()-.5)/10)
 assert.deepEqual(roll(1,[9,9,1]),{n:19,label:'Hard success',success:true,target:37,candidates:[99,19]})
 assert.equal(roll(-2,[10,1,10,2]).label,'Fumble')
 assert.equal(roll(0,[1,10]).label,'Critical success')
})
test('the manual, threshold grades and shared units',()=>{
 assert.equal(chapters.length,24)
 assert.deepEqual(faces([10,10,4]),[100,40])
 assert.equal(resolve(65,2,0,[28]).label,'Hard success')
 assert.equal(resolve(65,2,0,[40]).success,false)
 assert.equal(resolve(65,5,-1,[1,100]).label,'Fumble')
 assert.equal(resolve(65,5,1,[1,91]).label,'Critical success')
})
test('legacy fields, skill IDs, images, inventory and schema',()=>{
 const old={format:'lng-agent',schema:1,name:'Test',type:'agent',uid:'fixture01',system:{skills:{fight:74,aid:78},health:{value:2,max:15}},img:'data:image/png;base64,AAAA',token:'worlds/test/face.webp',items:[{name:'Torch',img:'',type:'gear',system:{quantity:2}}]}
 const c=character(old)
 assert.equal(c.system.skills.fight,74)
 assert.equal(c.system.skills.aid,78)
 assert.equal(c.system.health.value,2)
 assert.equal(c.system.skills.ritual,15)
 assert.deepEqual(character(JSON.parse(JSON.stringify(c))),c)
 assert.throws(()=>character({...old,schema:9}))
 assert.equal(Object.keys(powers).length,10)
 assert.ok(Object.keys(catalog).length>90)
})
test('shots, reactions, injuries and sanity',()=>{
 const s=defaults(),w=loadout({system:s,items:[]})[0],p=plan(w,{move:'rapid',band:'far'})
 assert.deepEqual([p.left,p.target,p.mod],[4,22,-1])
 assert.equal(reloadCount({...w,ammo:2,reserve:3}).ammo,5)
 const hit={n:20,success:true,label:'Hard success',damage:8}
 for(const action of ['parry','block','dodge'])assert.equal(settle({plan:{kind:'fight'},hits:[hit]},{action,result:hit}).damage,0)
 assert.match(injuries(s,7,0,derive(s).wound),/Major wound, Bleeding, Unconscious, Dying/)
 assert.equal(trauma(42,5).condition,'Temporary insanity')
 assert.equal(trauma(5,5).condition,'Mental breakdown')
})
test('linked actors in two scenes get one appearance update each, with no positional or combat data',async()=>{
 const list=[],scenes=[1,2].map(id=>({tokens:[true,false].map((actorLink,i)=>({id:id+'-'+i,actorId:'a',actorLink,texture:{src:'old'},x:15,rotation:70,elevation:2,statuses:['Panic']})),updateEmbeddedDocuments:async(type,d)=>list.push(d)}))
 globalThis.game={user:{id:'u',isGM:true},scenes,combats:[]}
 const a={id:'a',isOwner:true,prototypeToken:{texture:{src:'new'}},system:defaults()}
 assert.equal(await propagate(a),2)
 assert.deepEqual(list,[[{_id:'1-0','texture.src':'new'}],[{_id:'2-0','texture.src':'new'}]])
 assert.equal(await propagate({...a,isOwner:false}),0)
 assert.equal(await propagate(a,['texture.src'],a.prototypeToken,true),4)
 assert.equal(await propagate(a,['x','y','elevation','rotation','statuses']),0)
 const hooks={}
 globalThis.Hooks={on:(event,f)=>hooks[event]=f}
 globalThis.foundry={utils:{setProperty:(o,k,v)=>o[k]=v}}
 registerSync()
 const change={img:'file'}
 hooks.preUpdateActor(a,change,{})
 assert.equal(change['prototypeToken.texture.src'],'file')
 a.system.tokenPrefs.separate=true
 const separate={img:'another'}
 hooks.preUpdateActor(a,separate,{})
 assert.deepEqual(separate,{img:'another'})
})
import {index,bookGroups,paths,career,gear,itemFor,trainingPlan,assignSkill,talentFor} from '../foundry-system/library.mjs'
import {branches,profile} from '../foundry-system/branches.mjs'
import {period} from '../foundry-system/maps/period.mjs'
test('all entries are reachable and all linked sources exist',()=>{
 assert.equal(Object.values(bookGroups).flat().length,index.length)
 assert.equal(new Set(index.map(e=>e.group+'/'+e.key)).size,index.length)
 for(const g of Object.values(bookGroups))assert(g.length)
 for(const e of index){
 for(const k of e.skills||[])assert(catalog[k],e.name+' / '+k)
 for(const v of Object.values(e.facts||{}))assert.notEqual(v,undefined,e.name)
 }
 assert.equal(branches.length,228)
 for(const b of branches){assert(profile(b).partner);assert(b.x>=0&&b.x<=1200&&b.y>=0&&b.y<=550)}
 assert(period.length>80)
})
test('The reliquary has five Holy and five Unholy entries in the weapon catalogue',()=>{
 const vault=bookGroups.Weapons.filter(w=>w.relic)
 for(const order of ['Holy','Unholy'])assert.equal(vault.filter(w=>w.facts.Order===order).length,5)
 for(const e of vault){
  const i=itemFor(e.key)
  assert.equal(i.system.relic,e.key)
  assert.equal(i.system.skill,e.skills[0])
  assert(i.system.desc.includes(e.facts.Checks))
  assert.notEqual(i.system,gear[e.key].system)
  assert.equal(i.type,e.key==='testament'?'gear':'weapon')
 }
 assert.equal(itemFor('harkon').system.ammo,7)
 assert.equal(itemFor('horned-bane').system.ammo,1)
 assert.equal(itemFor('testament').system.quantity,1)
 assert(Object.values(paths).every(p=>p[4].every(k=>!Object.hasOwn(relics,k))))
})
test('Relic saves use inclusive thresholds, the chosen form and the correct trigger',()=>{
 const ask=(id,attrs={},mode,action='use',next)=>relicRule({type:'agent',system:{...defaults(),...attrs}},
  {...itemFor(id).system,...(mode?{relicMode:mode}:{})},action,next)
 const keys=(...args)=>ask(...args).checks.map(c=>c.key)
 for(const key of ['saint-blade','horned-bane','talons']){
  assert.deepEqual(keys(key),['san'])
  assert.deepEqual(keys(key,{},undefined,'reload'),[])
 }
 assert.deepEqual(keys('harkon'),[])
 assert.deepEqual(keys('harkon',{},null,'reload'),['con'])
 assert(ask('horned-bane',{},null,'reload').offer)
 assert.deepEqual(keys('anarash'),['str'])
 assert.equal(ask('anarash').optional,'san')
 for(const [id,mode,stat,min] of [['jehudiel',null,'dex',60],['dawn','fixed','str',50],['dawn','chain','dex',50]]){
  assert.deepEqual(keys(id,{[stat]:min-1},mode),[stat])
  assert.deepEqual(keys(id,{[stat]:min},mode),[])
 }
 assert.deepEqual(keys('regulators',{str:69},'mother','switch','son'),['con'])
 assert.deepEqual(keys('regulators',{str:70},'mother','switch','son'),[])
 assert.deepEqual(keys('regulators',{str:69},'son'),[])
 assert.deepEqual(keys('regulators',{str:69},'son','switch','father'),[])
 assert(ask('retribution',{str:79}).blocked)
 assert.deepEqual(keys('retribution',{str:80}),['con'])
 assert.deepEqual(keys('retribution',{str:80},null,'reload'),[])
 for(const [calling,int,edu] of [['Scholar',70,70],['Medium',50,60]]){
  assert.deepEqual(keys('testament',{calling,int,edu}),[])
  assert.deepEqual(keys('testament',{calling,int:int-1,edu}),['con'])
  assert.deepEqual(keys('testament',{calling,int,edu:edu-1}),['con'])
  assert.deepEqual(keys('testament',{calling,int:20,edu:20}),['con'])
 }
})

import {certified,ammoFamilies} from '../foundry-system/armory.mjs'
import {equipmentShelves,keyFor,reserveTransfer} from '../foundry-system/library.mjs'
import {relicMark} from '../foundry-system/relic-marks.mjs'
import {caseFiles,archiveText,caseLabel,filesFor} from '../foundry-system/field-archive.mjs'
test('rituals and field kit have distinct engravings in the same brass frame',()=>{
 const tools=new Set(Object.keys(gear).map(key=>relicMark(key)))
 for(const entry of bookGroups.Rituals){
  const mark=relicMark(entry.key)
  assert.match(mark,/class="relic-mark field"/)
  assert.match(mark,/class="relic-glyph"/)
  assert(!tools.has(mark))
  tools.add(mark)
 }
})
test('all equipment and archive entries have distinct, navigable case files outside character data',()=>{
 const refs=new Map(index.map(e=>[e.group+'/'+e.key,e]))
 const groups=['Weapons','Rituals','Locations','Organizations','Lore','Eldritch gods']
 const subjects=index.filter(e=>e.item||groups.includes(e.group)||e.branch&&e.archive)
 assert.equal(caseFiles.flatMap(file=>file.exhibits).length,subjects.flatMap(filesFor).length)
 assert.equal(new Set(caseFiles.map(caseLabel)).size,caseFiles.length)
 const stories=new Set(),leads=new Set()
 for(const e of subjects){
  assert(e.archive,e.name)
  for(const file of filesFor(e)){
   assert(file.story&&file.lead&&file.place&&file.title)
   assert(!stories.has(file.story)&&!leads.has(file.lead),e.name)
   stories.add(file.story);leads.add(file.lead)
   assert(file.related.length>1)
   for(const r of file.related){
    const target=refs.get(r.group+'/'+r.key)
    assert.equal(target.name,r.name)
    assert(filesFor(target).some(f=>f.number===file.number))
   }
   assert(archiveText(e).includes(file.lead))
   if(e.item)assert(!JSON.stringify(itemFor(e.key)).includes(file.story))
  }
 }
 for(const e of index.filter(e=>!subjects.includes(e)&&!e.investigation))assert.equal(archiveText(e),'')
 assert.notEqual(refs.get('Eldritch gods/dawn').archive,refs.get('Weapons/dawn').archive)
})
test('international dispatches link the right branch, map, equipment and case without replacing earlier reports',()=>{
 const shelf=bookGroups.Cases
 assert.equal(shelf.length,46)
 assert.equal(new Set(shelf.map(e=>e.key)).size,46)
 assert.equal(new Set(shelf.map(e=>relicMark(e.investigation.cover))).size,46)
 const dispatches=shelf.filter(e=>e.investigation.decision)
 assert.equal(dispatches.length,24)
 assert.equal(new Set(dispatches.map(e=>e.investigation.country)).size,24)
 assert.equal(new Set(dispatches.map(e=>e.investigation.region)).size,6)
 for(const e of shelf){
  const f=e.investigation
  assert(!e.item&&gear[f.cover]&&archiveText(e).includes(caseLabel(f)))
  if(!f.decision)continue
  const branch=branches.find(b=>b.code===f.code)
  assert.equal(f.office,branch.house)
  assert.equal(f.place,profile(branch).city+' · '+branch.country)
  assert.equal(f.evidence.length,4)
  assert.equal(f.evidence[0].key,branch.code)
  assert(archiveText(e).includes(f.decision))
  for(const clue of f.evidence.slice(1)){
   const entry=bookGroups[clue.group].find(r=>r.key===clue.key)
   assert(gear[entry.key]&&Number(entry.archive.number)<=22)
   assert(filesFor(entry).some(r=>r.number===e.key&&r.lead===clue.lead))
   assert(archiveText(e).includes(clue.story))
  }
 }
})
test('each catalog item has its own plate and one inventory shelf',()=>{
 const marks=new Set(),shelves=Object.values(equipmentShelves).flat()
 for(const [key,g] of Object.entries(gear)){
  const plate=relicMark(key)
  assert.match(plate,/class="relic-glyph"/,key)
  assert(!marks.has(plate),key)
  marks.add(plate)
  if(key==='unarmed')continue
  assert.equal(shelves.filter(k=>k===key).length,1)
  assert.equal(keyFor({type:g.type,name:g.name}),key)
  assert.equal(keyFor({...itemFor(key),name:'Secret designation'}),key)
 }
 assert.equal(relicMark('__proto__'),'')
 assert.equal(keyFor({name:'Polestar No. 7',type:'gear'}),null)
 assert.equal(equipmentShelves[certified].length,12)
 assert.equal(bookGroups.Weapons.filter(e=>e.facts.Collection===certified).length,12)
 assert(bookGroups.Armor.length>=10&&bookGroups.Artifacts.length>=10)
 assert(bookGroups.Explosives.length>=5&&bookGroups.Throwables.length>=8)
 const vest=itemFor('cuirass')
 assert.equal(derive(defaults(),[vest]).armor,0)
 vest.system.equipped=true
 assert.equal(derive(defaults(),[vest]).armor,10)
})
test('a packet adds reserve only to matching inventory weapons and never to a relic',()=>{
 assert.deepEqual(new Set(bookGroups.Ammunition.map(e=>e.facts.Family)),new Set(ammoFamilies))
 for(const e of bookGroups.Ammunition){
  const packet=itemFor(e.key),data=gear[e.key].supply
  for(const w of bookGroups.Weapons.filter(w=>w.item)){
   const weapon=itemFor(w.key),delta=reserveTransfer(packet,weapon)
   if(!data.matches.includes(w.key)){assert.equal(delta,null);continue}
   assert.equal(delta.reserve,weapon.system.reserve+data.rounds)
   assert.equal(delta.quantity,packet.system.quantity-1)
   assert(w.facts.Ammunition.includes(e.name))
   assert(!weapon.system.relic)
   weapon.system.reserve=9999
   assert.equal(reserveTransfer(packet,weapon),null)
  }
  packet.system.quantity=0
  assert.equal(reserveTransfer(packet,itemFor(data.matches[0])),null)
 }
 assert.equal(reserveTransfer(undefined,undefined),null)
})
test('Combined pistols preserve both magazines through JSON and reject invalid counts or forms',()=>{
 const i=itemFor('regulators'),s=i.system
 s.ammo=5
 Object.assign(s,formPatch(s,'son'))
 assert.equal(formOf(s).label,'The Son')
 assert.equal(loaded(s),5)
 assert.deepEqual(ammoPatch(s,4),{'system.ammo':4,'system.partnerAmmo':6})
 const c={format:'lng-agent',schema:1,name:'Agent Finch',uid:'testrelic',type:'agent',system:defaults(),items:[i]}
 assert.deepEqual(character(JSON.parse(JSON.stringify(c))).items[0],i)
 s.partnerAmmo=8
 assert.throws(()=>character(c),/magazines/)
 s.partnerAmmo=7;s.relicMode='unknown'
 assert.throws(()=>character(c),/relic form/)
})
test('schema 1 preserves every starter kit, score, branch, weight and ammunition',()=>{
 const portraits=bookGroups.Callings.map(e=>e.portrait)
 assert.equal(new Set(portraits).size,Object.keys(paths).length)
 for(const num of portraits){
  for(const kind of ['portrait','token'])assert(statSync(new URL('../foundry-system/assets/'+kind+'-'+num+'.png',import.meta.url)).size>0)
 }
 for(const name of Object.keys(paths)){
 const s=defaults(),kit=career(name)
 s.calling=name;s.bio.branch='PH'
 Object.assign(s.skills,kit.ratings)
 assert.equal(Object.entries(kit.ratings).reduce((r,[k,v])=>r+v-catalog[k].base,0),70)
 const items=[...kit.items,...Object.keys(gear).map(itemFor).filter(Boolean)]
 const c=character({name,uid:'test-0001',type:'agent',system:s,format:'lng-agent',schema:1,items})
 assert.deepEqual(c.items,items);assert.equal(c.system.bio.branch,'PH')
 assert.deepEqual(character(JSON.parse(JSON.stringify(c))),c)
 }
})


test('a change of skill swaps bonuses without mutating the recommendation',()=>{
 const original=paths.Medium[3]
 const swapped=assignSkill(original,0,'occult')
 assert.deepEqual(swapped,['occult','spirits','channel','will','echo'])
 assert.equal(original[0],'channel')
 const plan=trainingPlan(swapped)
 assert.equal(plan.complete,true)
 assert.deepEqual(plan.slots[2].targets,[65,32,13])
 assert.equal(plan.ratings.occult,45)
 assert.equal(trainingPlan(['spot','spot','occult','','missing']).remaining,40)
 assert.equal(trainingPlan([]).complete,false)
 assert.equal(assignSkill(original,2,'constructor'),original)
 assert.throws(()=>character(null),/schema 1/)
})
test('each calling links its own trained skill to an optional talent',()=>{
 const skills={Investigator:'investigate',Enforcer:'dodge',Medium:'spirits',Scholar:'library',Physician:'medicine',Scout:'track'}
 for(const calling of Object.keys(paths)){
  const system=defaults(),key=skills[calling]
  system.calling=calling
  system.skills[key]=77
  const t=talentFor({type:'agent',system})
  assert.equal(t.skill,key)
  assert.equal(t.rating,77)
  assert.equal(t.facts.Class,calling)
  assert.equal(talentFor({type:'npc',system}),null)
 }
})
test('gift readiness follows Channeling, Focus, cooldowns and ability to act',()=>{
 const system=defaults(),agent={type:'agent',system}
 assert(!powerStatus(agent,'tele').ready)
 system.calling='Medium'
 system.skills.channel=75
 system.skills.tele=19
 assert.deepEqual(powerStatus(agent,'tele'),{ready:true,reason:'',after:8,target:75})
 assert.equal(system.focus.value,10)
 system.focus.value=1
 assert.match(powerStatus(agent,'tele').reason,/1 more Focus/)
 system.effects.cooltele={name:'Cooldown'}
 assert.match(powerStatus(agent,'tele').reason,/Cooling/)
 system.health.value=0
 assert(!powerStatus(agent,'echo').ready)
 assert(!powerStatus(agent,'unknown').ready)
})
test('a staged import cleans up only returned items on partial creation or a cancelled update',async()=>{
 for(const mode of ['partial','cancelled','rejected','success','cleanup']){
  let updated=false
  const actor={
   items:[{id:'old'}],
   async createEmbeddedDocuments(kind,items){
    const created=items.slice(0,mode==='partial'?1:2)
    this.items.push(...created,{id:'concurrent'})
    return created
   },
   async update(){
    assert(this.items.some(i=>i.id==='old'))
    if(mode==='rejected')throw Error('Write rejected')
    if(mode==='cancelled')return null
    updated=true
    return this
   },
   async deleteEmbeddedDocuments(kind,ids){
    if(mode==='cleanup')return []
    this.items=this.items.filter(item=>!ids.includes(item.id))
    return ids
   }
  }
  const transfer=()=>replaceInventory(actor,[{id:'a'},{id:'b'}],{})
  if(mode==='success')await transfer()
  else await assert.rejects(transfer,mode==='cleanup'?/previous items/:/did not accept|cancelled|rejected/)
  assert.equal(updated,mode==='success'||mode==='cleanup')
  const expected=mode==='success'?['a','b']:mode==='cleanup'?['old','a','b']:['old']
  assert.deepEqual(actor.items.map(i=>i.id),[...expected,'concurrent'])
 }
})

test('the Foundry sheets and standalone reader can load their theme offline',()=>{
 const root=new URL('../foundry-system/',import.meta.url)
 const read=name=>readFileSync(new URL(name,root),'utf8')
 const manifest=JSON.parse(read('system.json'))
 const reader=[...read('rulebook.html').matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(match=>match[1])
 assert(reader.includes('deco.css')&&manifest.styles.includes('deco.css'))
 for(const name of new Set([...manifest.styles,...reader])){
  for(const [,path] of read(name).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)){
   if(path.startsWith('data:'))continue
   const file=new URL(path,new URL(name,root))
   assert(file.href.startsWith(root.href),path)
   assert(statSync(file).isFile(),path)
  }
 }
})

test('Grand Registry notes survive a schema 1 round trip and use the same ratings',()=>{
 const s=defaults()
 Object.assign(s.bio,{branch:'PH',advancement:'After the lighthouse',talentLog:'Veil',allies:'June',rivals:'Simon',affiliations:'Harbor office'})
 s.calling='Medium';s.trained.channel=true;s.skills.channel=75
 const raw={name:'Vale',uid:'lg-test-7',format:'lng-agent',type:'agent',schema:1,items:[],system:s}
 const file=character(JSON.parse(JSON.stringify(character(raw))))
 assert.deepEqual(file.system.bio,s.bio)
 assert.equal(file.system.trained.channel,true)
 assert.equal(file.system.skills.channel,75)
 for(const group of ['Entities','Monsters','Creatures','Spirits']){
  assert(!index.some(e=>e.group===group))
  assert(!bookGroups[group])
 }
 assert.equal(bookGroups['Eldritch gods'].length,4)
 for(const name of ['catalog.png','offices.png']){
  const png=readFileSync(new URL('../foundry-system/assets/'+name,import.meta.url))
  assert.equal(png.slice(1,4).toString(),'PNG')
  assert(png.readUInt32BE(16)>512&&png.readUInt32BE(20)>512)
 }
})

test('play and edit modes share six sheet sections across all four actor types',async()=>{
 const prev={foundry:globalThis.foundry,game:globalThis.game,CONST:globalThis.CONST,localStorage:globalThis.localStorage}
 try{
  class Base{async _prepareContext(){return {}} render(){}}
  globalThis.foundry={dice:{Roll:class{}},applications:{api:{HandlebarsApplicationMixin:x=>x},sheets:{ActorSheetV2:Base,ItemSheetV2:Base}}}
  globalThis.CONST={TOKEN_DISPLAY_MODES:{}}
  globalThis.game={user:{id:'self',isGM:true},world:{id:'example'}}
  globalThis.localStorage={getItem:()=>null}
  const {Dossier}=await import('../foundry-system/sheets.mjs')
  const {initHUD}=await import('../foundry-system/dashboard.mjs')
  assert.equal(typeof initHUD,'function')
  for(const type of ['agent','monster','entity','npc']){
   const sheet=new Dossier()
   sheet.isEditable=true
   sheet.actor={type,img:'',name:'Vale & Co.',items:[],isOwner:true,system:defaults(),prototypeToken:{}}
   for(const page of ['bio','skills','powers','inventory','journal','token']){
    sheet.page=page
    const {body}=await sheet._prepareContext({})
    assert.match(body,/data-mode="play"/)
    assert.match(body,/data-lng="mode"/)
    assert(!body.includes('>Combat<'))
    assert.equal((body.match(/<meter /g)||[]).length,3)
    if(page==='journal'&&type==='agent')assert.match(body,/system.bio.advancement/)
    if(page==='skills')assert.match(body,/lng-breakdown/)
   }
   await sheet.doAction('mode')
   assert.match((await sheet._prepareContext({})).body,/data-mode="edit"/)
   await sheet.doAction('mode')
   assert(!sheet.editing)
  }
 }finally{Object.assign(globalThis,prev)}
})

test('sanctuaries and critical areas are independent of branch operations',()=>{
 const safe=zonesOf('safe'),critical=zonesOf('critical')
 assert.deepEqual(safe.map(z=>z.name),['Elba','Latvia','Nepal','Alaska','Madagascar','Iceland'])
 assert.deepEqual(critical.map(z=>z.name),['Australia','Antarctica','Central Russia','The Amazon','Bermuda Triangle','Pacific Ocean'])
 assert.equal(new Set(zones.map(z=>z.key)).size,zones.length)
 assert.match(zoneByKey('elba').note,/Fortress Monastery of Veyrus.*Vyer Priests/)
 assert.match(zoneText('safe'),/Fae.*Agents.*free of anomalies/)
 assert.match(zoneText('critical'),/monsters.*eldritch.*Anomalies/)
 for(const code of ['IT','RU','BR','PH','US','DK'])assert.equal(zoneByTerritory(code),undefined)
 assert.equal(zoneByKey('site-51').office,'US')
 for(const id of ['site-51','greenland','russian-marches','sahara','patagonia','gobi'])assert.equal(zoneByKey(id).kind,'unsafe')
 assert.equal(zoneByTerritory('GL').kind,'unsafe')
 for(const code of ['LV','NP','IS','MG','AK'])assert.equal(zoneByTerritory(code).kind,'safe')
 for(const code of ['AU','AQ'])assert.equal(zoneByTerritory(code).kind,'critical')
 for(const z of zones){
  assert(branches.some(b=>b.code===z.office))
  assert(z.x>0&&z.x<1200&&z.y>0&&z.y<580)
  assert(chapters[19].join(' ').toLowerCase().includes(z.name.toLowerCase()))
 }
 for(const [kind,definition] of Object.entries(designations)){
  const entry=bookGroups.Locations.find(e=>e.zoneKind===kind)
  assert.equal(entry.description,definition.description)
  assert(chapters[entry.chapter-1].includes(zoneText(kind)))
 }
})
test('Every armor face, charge cost, world override and depleted hit',async()=>{
 for(const [type,sides,wins] of [['Standard',2,1],['HE',100,65],['AP',100,25],['Buckshot',2,1],['Slug',100,35],['DragonsBreath',100,60]]){
  const c=checkFor(type)
  assert.equal(c.sides,sides)
  for(let i=1;i<=sides;i++){
   const h=hitResult(7,5,c,i),success=i<=wins
   assert.equal(h.half,success)
   assert.equal(h.loss,success?4:7)
   assert.equal(h.cost,success?2:3)
   assert.equal(h.left,5-h.cost)
  }
 }
 assert.equal(checkFor('AP',{AP:0}).threshold,0)
 assert.equal(checkFor('AP',{AP:100}).threshold,100)
 assert.equal(checkFor('AP',{AP:101}).threshold,25)
 assert.equal(checkFor('Standard',{Standard:68}).sides,100)
 assert.equal(hitResult(0,5,checkFor()).cost,0)
 assert.equal(hitResult(8,0,checkFor()).loss,8)
 assert.throws(()=>hitResult(7,1,checkFor(),3))
 let rolls=0
 const rapid=await defendHits([5,7],{left:1,spent:4},checkFor('AP'),async sides=>{assert.equal(sides,100);rolls++;return 25})
 assert.deepEqual([rapid.loss,rapid.spent,rapid.left,rolls],[10,5,0,1])
 assert.deepEqual(['AP','HE','HEAT','HESH','APFSD','Incendiary'].map(ammoProfile),['AP','HE','AP','HE','AP','Standard'])
})
test('Shotgun loads change damage and reject incompatible skills',()=>{
 const gun={name:'Coach gun',kind:'shoot',skill:'shotgun',rating:70,damage:'2d6',ammo:2,attacks:2}
 for(const [type,dice,far] of [['Buckshot','2d6','1d6'],['Slug','1d10+2','1d10+2'],['Dragon’s Breath','1d8','1d8']]){
  const load={ammoType:type}
  assert.equal(plan(gun,load).damage,dice)
  assert.equal(plan(gun,{...load,band:'far'}).damage,far)
  assert.equal(plan(gun,{...load,band:'extreme'}).damage,far)
  assert.match(plan({...gun,skill:'firearms'},load).error,/shotgun/)
 }
})
test('Separate defense pools and selected load survive the dossier bridge',()=>{
 const items=['vest','coat','aegis','watchglass'].map(itemFor)
 for(const i of items)i.system.equipped=true
 const s={...defaults(),armorSpent:3,shieldSpent:2,ammoType:'HE',damageType:'Energy'}
 const file={format:'lng-agent',schema:1,name:'Jacques',uid:'test-0022',type:'agent',items,system:s}
 const c=character(JSON.parse(JSON.stringify(file)))
 const d=defenses(c.system,c.items)
 assert.deepEqual([d.armor.left,d.shield.left],[7,8])
 assert.equal(derive({...c.system,armorSpent:10},c.items).armorRating,2)
 assert.equal(derive(c.system,[]).armorRating,0)
 c.items[0].system.equipped=false
 c.items[2].system.quantity=0
 assert.equal(derive(c.system,c.items).armor,2)
 assert.equal(derive(c.system,c.items).armorRating,1)
 assert.equal(derive(c.system,c.items).shield,3)
 c.items[0].system.equipped=true
 assert.equal(derive(c.system,c.items).armor,7)
 const w=loadout(c)[0],snapshot=plan(w)
 assert.equal(defenseFor(snapshot.damageType),'shield')
 assert.equal(snapshot.ammoType,'HE')
 assert.equal(plan(w,{ammoType:'AP'}).ammoType,'AP')
 assert.equal(plan({...w,relicLoad:'HESH'},{ammoType:'AP'}).ammoType,'HE')
 const packet={plan:snapshot,hits:[{success:true,damage:5,label:'Success',n:41},{success:true,damage:7,label:'Hard success',n:14}]}
 const result=settle(packet,{action:'dodge',result:{success:true,label:'Success'}})
 assert.deepEqual(result.hits,[7])
 assert.equal(result.ammoType,'HE')
 assert.equal(result.damageType,'Energy')
 assert.throws(()=>character({...file,system:{...s,armorSpent:-1}}))
 assert.throws(()=>character({...file,system:{...s,ammoType:'bogus'}}))
})

test('Every reporting office has an IANA clock and date boundaries follow the user',()=>{
 const at=new Date('2026-12-23T17:20:04Z')
 for(const b of branches){
  assert(officeZones[b.code],b.code)
  assert.doesNotThrow(()=>new Intl.DateTimeFormat('en',{timeZone:officeZones[b.code]}))
 }
 assert.match(stampTime(at,officeZones.PH),/Dec 24, 2026.*1:20:04 AM/)
 assert.match(stampTime(at,officeZones.GB),/Dec 23, 2026.*5:20:04 PM/)
 assert.equal(clockZone('Unknown/Place'),clockZone())
})
test('Neither shipping nor aviation can jump across the Pacific seam',()=>{
 const manifests=Object.values(timetables)
 for(const {sea,air,rail} of manifests){
  const paths=[...sea,...rail,...air.map(([id,a,b])=>[id,[a,b]])]
  for(const [id,route] of paths){
   const points=unwrap(route)
   assert(points.every(([lon],i)=>!i||Math.abs(lon-points[i-1][0])<90),id)
  }
 }
 assert.deepEqual(unwrap([[177,12],[-178,13],[-164,14]]),[[177,12],[182,13],[196,14]])
 assert.deepEqual(unwrap([[-177,3],[177,5]]),[[-177,3],[-183,5]])
 assert(!JSON.stringify(timetables.regular).includes('Vesper'))
 for(const z of zones)assert.match(zoneReport(z),/Orders/)
})
test('The manual distinguishes case marks from optional training credits',()=>{
 assert.equal(curriculum.length,22)
 for(const [,n] of curriculum)assert(chapters[n-1])
 const rules=chapters[18].join(' ')
 assert.match(rules,/exceeds the skill, add 1d6 up to 99/)
 assert.match(rules,/Optional training ledger/)
 assert.match(rules,/Spend 4 credits for \+5/)
})
test('Worked examples stay on the existing leaves with every rule in order',()=>{
 assert.equal(volume.length,reading.length)
 assert.equal(volume.flat(2).length,90)
 assert.deepEqual([starts[3],starts[8],starts[19]],[4,10,27])
 for(const [i,chapter] of volume.entries()){
  assert.deepEqual(chapter.flat().filter(Array.isArray).flat(),reading[i].slice(1))
 }
 assert.equal(leafGuides[9][0],'Decide whether to roll')
 assert.equal(volume[8][0][1].lab,8)
 for(const [page,lines] of Object.entries(leafGuides)){
  assert(Number(page)>2&&Number(page)<=90&&lines.length>=2)
 }
})

test('Each Compendium skill has a distinct worked success and failure',()=>{
 const skills=bookGroups.Skills
 assert.equal(skills.length,Object.keys(catalog).length)
 for(const key of ['On success','On failure']){
  const outcomes=skills.map(s=>s.facts[key])
  assert(outcomes.every(x=>x?.trim()))
  assert.equal(new Set(outcomes).size,skills.length)
 }
})
