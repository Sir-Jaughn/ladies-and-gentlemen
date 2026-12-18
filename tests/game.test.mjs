import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog,derive,defaults,trauma,injuries,character} from '../foundry-system/ledger.mjs'
import {faces,resolve,powers} from '../foundry-system/rules.mjs'
import {loadout,plan,settle,reloadCount} from '../foundry-system/exchange.mjs'
import {propagate,registerSync} from '../foundry-system/tokens.mjs'
import {chapters} from '../foundry-system/book.mjs'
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
 assert.equal(Object.keys(powers).length,6)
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
import {index,bookGroups,paths,career,gear,itemFor} from '../foundry-system/library.mjs'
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
test('schema 1 preserves every starter kit, score, branch, weight and ammunition',()=>{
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

