import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createRequire, registerHooks} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const app = process.argv[2];
const load = file => import(pathToFileURL(join(app, file)).href);
const require = createRequire(join(app, 'package.json'));
const peggy = require('peggy');
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@common/')) return next(pathToFileURL(join(app,'common',specifier.slice(8))).href,context);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith('.pegjs')) return {format:'module',shortCircuit:true,
      source:'const module = {exports:{}};\n'+peggy.generate(readFileSync(fileURLToPath(url),'utf8'),{format:'commonjs',output:'source'})+
        '\nexport default module.exports;'};
    return next(url, context);
  }
});
await load('common/server.mjs');
const dice = await load('client/dice/_module.mjs');
const root = process.argv[3] ?? fileURLToPath(new URL('../foundry-system',import.meta.url));
const systemImport = file => import(pathToFileURL(join(root,file)).href);
const manifest = JSON.parse(readFileSync(join(root,'system.json'),'utf8'));
const rollFaces = [];
const notifications = [];
const message = [];
let method = 'classic';
let input;
let lastDialog;

globalThis.localStorage={getItem:()=>null}
class ChatMessage {
  static applyMode(data,mode) {data.blind=mode==='blind';data.whisper=mode==='public'?[]:[game.user.id]}
  constructor(data) { Object.assign(this,data); }
  applyMode(mode) { this.mode = mode; }
  static create(msg) { message.push(msg); return msg; }
  static getSpeaker({actor}) { return {actor:actor?.id,alias:actor?.name ?? 'Player'}; }
}
class BaseSheet {
  async _prepareContext() { return {}; }
  _processFormData(event,form,data) { return foundry.utils.expandObject(data.object); }
  async _onDropItem(event,item) { return item; }
}
class Picker {
  static implementation = this;
  constructor(options) { this.options = options; }
  async browse() { this.options.callback('portraits/test-character.webp'); }
}
globalThis.game = {user:{id:'Abcdef0123456789',isGM:true,targets:new Set(),can:()=>true},release:{generation:14,version:'14.370'},
  settings:{get:(scope,key)=>key==='diceConfiguration'?{}:key==='messageMode'?'public':scope==='core'?{base:{}}:method}};
globalThis.ui = {notifications:{warn:text=>notifications.push(text)}};
globalThis.ChatMessage = ChatMessage;
globalThis._loc = value=>value;
const {Actor, Item, Macro} = {Actor:foundry.documents.BaseActor,Item:foundry.documents.BaseItem,Macro:foundry.documents.BaseMacro};
globalThis.CONFIG = {debug:{},sounds:{dice:'dice'},Actor:{documentClass:Actor,dataModels:{}},Item:{documentClass:Item,dataModels:{}},
  Macro:{documentClass:Macro}, ChatMessage:{documentClass:ChatMessage}, Token:{},
  Dice:{rolls:[dice.Roll],parser:dice.RollParser,termTypes:dice.terms,terms:{d:dice.terms.Die},functions:{},
    randomUniform:()=>{throw new Error('Unexpected random draw');},fulfillment:{defaultMethod:'fixed',dice:{},
      methods:{fixed:{interactive:false,handler:()=>{
        assert.ok(rollFaces.length,'Unexpected extra die');
        return rollFaces.shift();
      }}}}}};
foundry.dice = dice;
globalThis.getDocumentClass = type=>CONFIG[type]?.documentClass ?? foundry.documents['Base'+type];
foundry.utils = {...foundry.utils,getDocumentClass};
foundry.applications = {
  api:{HandlebarsApplicationMixin:base=>base,DialogV2:{input:async config=>(lastDialog=config,input)}},
  apps:{FilePicker:Picker},sheets:{ActorSheetV2:BaseSheet,ItemSheetV2:BaseSheet},
  dice:{RollResolver:class { async awaitFulfillment() {} async addTerm() {} close() {} }},
  handlebars:{renderTemplate:async()=>''}
};

const system = new foundry.packages.BaseSystem(manifest);
const salonManifest=JSON.parse(readFileSync(new URL('../salon/module.json',import.meta.url),'utf8'))
const addon=new foundry.packages.BaseModule(salonManifest,{strict:true})
assert.equal(addon.id,'lng-salon')
assert.equal(addon.version,salonManifest.version)
const {effects,image}=await import('../salon/effects.mjs')
for(const [,icon] of Object.values(effects))assert(existsSync(join(app,'public',image(icon))),image(icon))
console.log("Loaded v14 module manifest",addon.id,addon.version)
game.system=system
game.model={...manifest.documentTypes,JournalEntryPage:{text:{}},Combatant:{base:{}}}
globalThis.Hooks={once:(k,cb)=>{if(k==="init")globalThis.begin=cb},on:()=>{}}
const sheets={}
foundry.applications.apps.DocumentSheetConfig={registerSheet:(cls,id,s,o)=>sheets[o.types[0]]=s}
foundry.documents={...foundry.documents,Actor,Item,ChatMessage}
game.keybindings={register:()=>{}}
CONFIG.Combat={initiative:{}}
await systemImport('system.mjs')
begin()
console.log("Loaded:",system.title,system.version, Object.keys(sheets))
const {writeFileSync}=await import('node:fs')
const rules=await systemImport('rules.mjs')
const {roll,LngPercentile}=await systemImport('actions.mjs')
const {makeScene}=await systemImport('case.mjs')
if(process.argv[4]){
 const {readFileSync}=await import('node:fs')
 const {character}=await systemImport('ledger.mjs')
 const c=character(JSON.parse(readFileSync(process.argv[4],'utf8')))
 const actor=new Actor({type:c.type,name:c.name,img:c.img,system:{...c.system,recordID:c.uid},prototypeToken:{texture:{src:c.token}},items:c.items.map(i=>({...i,img:i.img||undefined}))},{strict:true})
 assert(!actor.invalid);assert.equal(actor.system.bio.branch,c.system.bio.branch)
 assert.equal(actor.system.skills.channel,c.system.skills.channel)
 assert.equal(actor.items.size,c.items.length)
 for(const [id,pin] of Object.entries(c.system.favorites))assert.equal(actor.system.favorites[id],pin)
 for(const [id,rating] of Object.entries(c.system.skills))assert.equal(actor.system.skills[id],rating)
 const testSheet=new sheets.agent();testSheet.actor=actor;testSheet.page='inventory'
 const html=(await testSheet._prepareContext({})).body
 for(const item of c.items)assert(html.includes(item.name))
 const {archive}=await systemImport('operations.mjs')
 const round=character(JSON.parse(JSON.stringify(archive(actor))))
 for(const k of ['uid','name','type']) assert.equal(round[k],c[k])
 for(const k of ['skills','health','focus','sanity','armorSpent','shieldSpent','ammoType','damageType'])assert.deepEqual(round.system[k],c.system[k])
 assert.equal(round.items.length,c.items.length)
 for(const item of c.items){
  const other=round.items.find(i=>i.name===item.name)
  for(const k of ['damage','ammo','relicMode','partnerAmmo','reserve','catalogKey','quantity','protection','defenseType','ammoType','damageType'])if(item.system[k]!=null)assert.equal(other.system[k],item.system[k])
 }
 if(process.argv[5])writeFileSync(process.argv[5],JSON.stringify(round))
 console.log('Exported dossier passed native actor, token, inventory and return-file checks.')
}
let all={}
for(const type of Object.keys(manifest.documentTypes.Actor)){
 const a=new Actor({name:type==='agent'?'Vivian Bell':type,type,img:'assets/portrait-2.png',system:type==='agent'?{calling:'Medium',skills:{channel:75}}:{}},{strict:true})
 assert(!a.invalid)
 const sheet=new sheets[type]()
 sheet.actor=a
 for(let tab of ['bio','skills','powers','inventory','journal','token']){
 sheet.page=tab;let html=(await sheet._prepareContext({})).body
 assert.equal((html.match(/class="lng-tabs">([\s\S]+?)<\/div>/)?.[1].match(/data-lng="tab"/g)||[]).length,6);assert(!html.includes('>Combat<'));assert(html&&!html.includes('undefined'));all[type+tab]=html
 assert.equal((html.match(/class="lng-track /g)||[]).length,3)
 assert.equal((html.match(/<meter aria-label=/g)||[]).length,3)
 assert(html.includes('data-section="bio" data-phase="closed"') && html.includes('class="lng-credentials"'))
 assert(html.includes('data-chapter="'+tab+'"')&&html.includes('data-binding="open"'))
 }
 console.log('Validated',type,a.system.health.value,a.system.dex)
}
assert(Object.keys(all).length>=24)
for(let type of ['gear','weapon','power']){
 const item=new Item({name:'Test',type},{strict:true})
 assert(!item.invalid)
 const sheet=new sheets.weapon();sheet.item=item
 assert((await sheet._prepareContext({})).body.includes('Test'))
}
console.log('Item templates OK')
const combos=new Set()
for(let u=1;u<=10;u++)for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){
 const values=rules.faces([u,a,b]);combos.add(values[0])
 assert.equal(rules.resolve(65,1,-1,values).n,Math.max(...values))
 assert.equal(rules.resolve(65,1,1,values).n,Math.min(...values))
}
assert.equal(combos.size,100)
const player={name:"Vivian",uuid:"A1",id:"abc",type:"agent",isOwner:true,system:new Actor({name:'Vivian',type:'agent',system:{calling:'Medium'}},{strict:true}).system,update:async function(o){for(const [k,v] of Object.entries(o))foundry.utils.setProperty(this,k,v)}}
const {calls,talentFor}=await systemImport('library.mjs')
const {talentCue}=await systemImport('animation.mjs')
const {frameKey}=await systemImport('frames.mjs')
const cues=[],caster={actor:player},mark={id:'mark'}
game.modules=new Map([['lng-salon',{active:true,api:{playAction:(...args)=>cues.push(args)}}]])
globalThis.canvas={ready:true,tokens:{controlled:[caster],placeables:[caster]}}
game.user.targets.add(mark)
for(const calling of calls){
 const system=new Actor({name:'Agent',type:'agent',system:{calling}},{strict:true}).system
 const agent={...player,system,items:[]},t=talentFor(agent)
 caster.actor=agent
 assert.equal(frameKey(agent),calling)
 const sheet=new sheets.agent()
 sheet.actor=agent
 sheet.page='powers'
 const html=(await sheet._prepareContext({})).body
 assert(html.includes('data-lng="talent"')&&html.includes(t.name))
 assert.equal(html.includes('data-lng="power"'),calling==='Medium')
 input={diff:2,mod:0}
 rollFaces.push(1)
 const before=system.focus.value
 const check=await roll(agent,null,{talent:true})
 assert(check.success)
 assert.equal(effects[talentCue(calling)][0],t.name)
 assert.deepEqual(cues.shift(),[talentCue(calling),caster,mark])
 assert.equal(check.target,Math.floor(t.rating/2))
 assert(lastDialog.window.title.includes(t.name))
 assert(message.at(-1).content.includes(t.name))
 assert.equal(system.focus.value,before)
}
console.log('Six class sheets, named talent checks and Focus costs passed.')
rollFaces.push(1,10,8)
let r=await roll(player,'spot',{mod:1,quick:true})
assert.equal(r.n,1);assert.equal(message.at(-1).rolls[0].total,1)
assert.equal(dice.Roll.fromJSON(JSON.stringify(message.at(-1).rolls[0])).total,1)
rollFaces.push(10,5,10)
r=await roll(player,'spot',{mod:-1,quick:true})
assert.equal(r.n,100);assert.equal(message.at(-1).rolls[0].total,100)
rollFaces.push(32)
input={diff:1,mod:0}
caster.actor=player
r=await roll(player,'channel',{power:'tele'})
assert(r.success);assert.equal(player.system.focus.value,8)
assert.deepEqual(cues.shift(),['tele',caster,mark])
game.user.targets.clear()
delete globalThis.canvas
rollFaces.push(1,6);await roll(player,'',{attack:true,quick:false});assert.equal(dice.Roll.fromJSON(message.at(-1).rolls[1]).total,6)
rollFaces.push(70);assert.equal((await new dice.Roll(CONFIG.Combat.initiative.formula,player.system).evaluate()).total,55.07)
console.log("Dice, skill resolution, Medium, attacks, initiative passed")
foundry.documents.Scene=foundry.documents.BaseScene
const scene=new foundry.documents.BaseScene(makeScene("Inn","foyer","foyer"),{strict:true})
assert(!scene.invalid);console.log("Scene schema validated",scene.name)
const {installCase}=await systemImport('case.mjs')
const docs=foundry.documents
foundry.applications.api.DialogV2.confirm=async()=>true
game.actors=[];game.scenes=[];game.journal=[]
ui.notifications.info=console.log
function flags(data){return {getFlag:(id,k)=>data.flags[id][k],setFlag:(id,k,v)=>data.flags[id][k]=v}}
docs.Actor=class{
 static async create(data){
 data._id=foundry.utils.randomID()
 const a=new Actor(data,{strict:true})
 assert(!a.invalid)
 const doc={id:a.id,...flags(data),getTokenDocument:async (xy,{parent})=>{
 const source={...data.prototypeToken,...xy,actorId:a.id}
 return new docs.BaseToken(source,{parent:parent.doc,strict:true})
 }}
 game.actors.push(doc);return doc
 }
}
docs.Scene=class{
 static metadata=docs.BaseScene.metadata
 static async create(d){
 const doc=new docs.BaseScene(d,{strict:true})
 const s={doc,...flags(d),tokens:[],createEmbeddedDocuments:async(t,xs)=>{s.tokens.push(...xs)}}
 game.scenes.push(s);return s
 }
}
docs.JournalEntry=class{
 static async create(d){const j=new docs.BaseJournalEntry(d,{strict:true});assert(!j.invalid);game.journal.push(flags(d))}
}
await installCase();await installCase()
assert.deepEqual([game.actors.length,game.journal.length,game.scenes.length,...game.scenes.map(s=>s.tokens.length)],[7,1,2,6,5])
console.log("Two case imports produced 7 actors, 1 journal, 2 scenes and 11 tokens as expected.")
const example=new CONFIG.Actor.documentClass({type:'agent',name:'Test actor'},{strict:true})
await example._preCreate({type:'agent',name:'Test actor'},{},game.user)
assert.equal(example.prototypeToken.actorLink,true)
assert.equal(example.prototypeToken.bar1.attribute,'health')
assert.match(example.prototypeToken.texture.src,/token-0.png/)
console.log("Linked Agent token defaults OK")


// Use Foundry's v14 dice and data models, with a small in-memory document transport.
const engine=await systemImport('exchange.mjs')
const combat=await systemImport('combat.mjs')
const {ID}=rules
const id=()=>foundry.utils.randomID()
const gm={id:id(),isGM:true},owner={id:id(),isGM:false},other={id:id(),isGM:false}
let user=gm
function swap(u){user=u;game.user={...user,targets:game.user.targets}}
function transportFlags(o){
 o.flags??={}
 o.getFlag=(s,k)=>o.flags[s]?.[k]
 o.setFlag=async (s,k,v)=>{o.flags[s]??={};o.flags[s][k]=v;return o}
 return o
}
game.messages=Object.assign([],{get:k=>game.messages.find(m=>m.id===k)})
game.world={id:id()}
game.combat={started:true,round:1,id:id()}
game.model.ChatMessage={base:{}}
CONFIG.sounds.dice="sounds/dice.wav";CONFIG.ChatMessage.documentClass=docs.BaseChatMessage;CONFIG.ChatMessage.dataModels={};CONFIG.ChatMessage.modes={public:{},gm:{},blind:{},self:{}}
ui.notifications.error=console.log
const sceneId=id()
function simActor(name,type,fields,actorOwner){
 const doc=new Actor({_id:id(),type,name,system:fields},{strict:true})
 const a=transportFlags({id:doc.id,uuid:'Actor.'+doc.id,name,type,system:doc.system,items:[],
 testUserPermission:u=>u?.isGM||u?.id===actorOwner.id,
 async update(patch){for(let [k,v] of Object.entries(patch))foundry.utils.setProperty(this,k,v);return this}})
 Object.defineProperty(a,'isOwner',{get:()=>a.testUserPermission(game.user)})
 a.items.get=k=>a.items.find(w=>w.id===k)
 return a
}
const ev=simActor("Evelyn","agent",{skills:{firearms:75,fight:65}},owner)
const wolf=simActor("Night Hound","monster",{skills:{fight:70,dodge:50}},gm)
game.actors=[ev,wolf];game.actors.get=k=>game.actors.find(a=>a.id===k)
function token(a,x){const key=id();return {id:key,actor:a,name:a.name,center:{x,y:0},document:{id:key,parent:{id:sceneId},actorId:a.id,actor:a}}}
const t1=token(ev,0),t2=token(wolf,300)
const board={id:sceneId,grid:{units:'ft'},tokens:{get:k=>[t1,t2].find(t=>t.id===k)?.document}}
globalThis.canvas={ready:true,scene:board,tokens:{controlled:[t1],placeables:[t1,t2]},grid:{measurePath:([a,b])=>({distance:Math.abs(a.x-b.x)/20})}}
game.scenes={get:key=>key===sceneId?board:null}
ChatMessage.getSpeaker=({actor,token})=>({actor:actor.id,token:token?.id,scene:sceneId,alias:actor.name})
ChatMessage.create=async d=>{
 const base=new docs.BaseChatMessage(d,{strict:true});assert(!base.invalid)
 for(const data of d.rolls)assert(Number.isFinite(dice.Roll.fromJSON(data).total))
 const msg=transportFlags({...d,id:id(),author:user,isContentVisible:true})
 game.messages.push(msg)
 return msg
}
const gun=engine.loadout(ev)[0]
assert.deepEqual([30,30.1,60,61,120,121].map(ft=>engine.bandFor(gun,ft)),['near','far','far','extreme','extreme','out'])
assert.equal(engine.plan(gun,{move:'rapid',cover:2,mod:-1}).mod,-2)
assert.equal(engine.plan(gun,{move:'aimed',cover:1}).mod,0)
assert.equal(engine.plan(gun,{band:'far'}).target,37)
assert.equal(engine.plan(gun,{band:'extreme'}).target,15)
assert.equal(combat.rangeFeet(t1,t2,canvas.grid,'m'),49.21)
assert.equal(combat.rangeFeet(t1,t2,canvas.grid,'tiles'),null)
assert.equal(engine.plan({...gun,ammo:1},{move:'rapid'}).count,undefined)
assert.equal(engine.plan({...gun,ammo:0},{move:'single'}).count,undefined)
assert.equal(engine.plan(gun,{move:'grapple'}).name,undefined)
assert.equal(engine.loadout(ev).at(-1).name,'Unarmed')
function setTarget(t=t2){game.user.targets=new Set([t])}
swap(owner)
const first=ev.system.ammo
await combat.attack(ev,{kind:'shoot',quick:true})
assert.equal(ev.system.ammo,first)
setTarget()
input=null;await combat.attack(ev,{kind:'shoot',quick:false});assert.equal(ev.system.ammo,first)
t2.center.x=3000
await combat.attack(ev,{kind:'shoot',quick:true});assert.equal(ev.system.ammo,first)
t2.center.x=300
await combat.attack(ev,{kind:'fight',quick:true});assert.equal(ev.system.ammo,first)
rollFaces.push(91)
const beforeMiss=cues.length
const miss=await combat.attack(ev,{kind:'shoot',quick:true})
assert.equal(cues.length,beforeMiss)
assert.equal(miss.hits[0].success,false);assert.equal(ev.system.ammo,5)
input={move:'rapid',band:'auto',cover:'0',mod:'0'}
rollFaces.push(5,1,2,4,5,5,6,7)
const pair=await combat.attack(ev,{kind:'shoot',quick:false})
assert.equal(cues.length,beforeMiss+1)
assert.deepEqual(cues.at(-1),['pair',t1,t2])
assert.deepEqual(pair.hits.map(h=>h.n),[25,65]);assert.equal(ev.system.ammo,3)
let m=game.messages.at(-1)
assert.equal(m.rolls.length,4)
const hp=wolf.system.health.value
await combat.defend(m,'dodge');assert.equal(game.messages.at(-1),m)
await combat.finishAttack(m);assert.equal(wolf.system.health.value,hp)
swap(gm)
rollFaces.push(45)
const reply=await combat.defend(m,'dodge')
assert.equal(reply.result.n,45);assert.equal(engine.settle(pair,reply).damage,4)
await combat.defend(m,'dodge')
input={reduce:1}
const damage=await combat.finishAttack(m)
assert.equal(damage.loss,3);assert.equal(wolf.system.health.value,hp-3)
await combat.finishAttack(m);assert.equal(wolf.system.health.value,hp-3)
game.combat.round++
t2.center.x=100
rollFaces.push(54,2)
const blow=await combat.attack(ev,{kind:'fight',quick:true})
m=game.messages.at(-1)
rollFaces.push(15,6)
const counter=await combat.defend(m,'counter')
assert.equal(engine.settle(blow,counter).recipient,'source')
input={}
await combat.finishAttack(m)
assert.equal(ev.system.health.value,6)
game.combat.round++
input={move:'grapple',band:'auto'}
rollFaces.push(23)
await combat.attack(ev,{kind:'fight',quick:false})
m=game.messages.at(-1)
await combat.finishAttack(m);assert.equal(wolf.system.condition,'Grappled')
assert.equal(wolf.system.health.value,hp-3)
game.combat.round++
input={move:'heavy',band:'auto'}
rollFaces.push(5,3,4,3)
const heavy=await combat.attack(ev,{kind:'fight',quick:false})
assert.equal(heavy.hits[0].damage,6)
let tar=game.messages.at(-1)
rollFaces.push(42)
const tie=await combat.defend(tar,'counter')
assert.equal(engine.settle(heavy,tie).recipient,'target')
assert.equal(engine.settle(heavy,{...tie,action:'dodge'}).damage,0)
game.combat.round++
await combat.reload(ev,'main')
assert.equal(ev.system.ammo,6);assert.equal(ev.system.reserve,15)
const sidearm=new Item({_id:id(),name:'Test pistol',type:'weapon',system:{ammo:1,capacity:8,reserve:3}},{strict:true})
const spare={id:sidearm.id,name:sidearm.name,type:'weapon',system:sidearm.system,async update(d){for(let [k,v] of Object.entries(d))foundry.utils.setProperty(this,k,v)}}
ev.items.push(spare)
combat.equip(ev,'shoot',spare.id)
assert.equal(combat.readyWeapon(ev,'shoot').name,spare.name)
input={move:'rapid',band:'auto'}
await combat.attack(ev,{kind:'shoot',quick:false})
assert.equal(spare.system.ammo,1)
rollFaces.push(1,5)
const crit=await combat.attack(ev,{kind:'shoot',quick:true})
assert.equal(spare.system.ammo,0);assert.equal(ev.system.ammo,6)
assert.equal(crit.hits[0].label,'Critical success')
await combat.defend(game.messages.at(-1),'dodge')
assert.equal(game.messages.at(-1).getFlag(ID,'exchange'),crit)
await combat.reload(ev,spare.id)
assert.equal(spare.system.ammo,3);assert.equal(spare.system.reserve,0)
const postOld=ChatMessage.create
ChatMessage.create=async()=>{throw Error('Simulated failure')}
rollFaces.push(95)
await assert.rejects(()=>combat.attack(ev,{kind:'shoot',quick:true}),/Simulated failure/)
assert.equal(spare.system.ammo,3)
ChatMessage.create=postOld
game.user.targets.add(t1)
await combat.attack(ev,{kind:'shoot',quick:true})
assert.equal(spare.system.ammo,3)
assert.equal(rollFaces.length,0)
console.log('Quick & Tactical OK: native message schemas, range bands, bursts, misses, Dodge, counter ties, damage reduction, receipts, grapples, independent ammo, reloads, failed posts and permissions.')




swap(gm)
game.combat.round++
docs.BaseChatMessage.prototype.applyMode=function(mode){return this};docs.BaseChatMessage.create=async m=>m;wolf.system.condition='Wounded, Grappled'
rollFaces.push(90,20)
await combat.clearCondition(wolf,'break')
assert.equal(wolf.system.condition,'Wounded, Grappled')
await combat.clearCondition(wolf,'break')
assert.equal(wolf.system.condition,'Wounded')
setTarget()
rollFaces.push(3,2,1)
input={move:'disarm',band:'auto',mod:0}
await combat.attack(ev,{kind:'fight',quick:false})
await combat.finishAttack(game.messages.at(-1))
assert.equal(wolf.system.condition,'Wounded, Disarmed')
await combat.attack(wolf,{kind:'fight',quick:true})
assert.match(notifications.at(-1),/Disarmed/)
await combat.clearCondition(wolf,'recover')
assert.equal(wolf.system.condition,'Wounded')
input={move:'aimed',band:'auto',cover:'1',mod:'0'}
rollFaces.push(75,3)
const aimed=await combat.attack(ev,{kind:'shoot',quick:false})
assert.equal(aimed.plan.mod,0)
assert.equal(aimed.hits[0].damage,3)
const incoming=game.messages.at(-1)
await Promise.all([combat.finishAttack(incoming),combat.finishAttack(incoming)])
assert.equal(wolf.system.health.value,hp-6)
assert.equal(rollFaces.length,0)
console.log('Escape, Disarm, Recover, aim, cover and concurrent GM clicks passed.')

// Real v14 Item and Roll models. No world, server or persisted characters.
const {itemFor}=await systemImport('library.mjs')
const {relics}=await systemImport('relics.mjs')
const {usePackItem}=await systemImport('actions.mjs')
const custodian=simActor('Vault custodian','agent',{str:50,dex:51,con:63,int:55,edu:60,calling:'Medium'},owner)
game.actors.push(custodian)
const vt=token(custodian,t2.center.x-80)
canvas.tokens.controlled=[vt];canvas.tokens.placeables.push(vt)
setTarget()
swap(owner)
const vault={}
for(const key of Object.keys(relics)){
 const {name,type,system}=itemFor(key)
 const doc=new Item({_id:id(),name,type,system},{strict:true})
 assert.equal(doc.system.relic,key)
 assert.equal(doc.system.relicMode,system.relicMode||'')
 const item={id:doc.id,name,type,system:doc.system,async update(d){for(const [k,v] of Object.entries(d))foundry.utils.setProperty(this,k,v)}}
 vault[key]=item;custodian.items.push(item)
}
const fire=async(key,...results)=>{
 rollFaces.push(...results)
 const p=await combat.attack(custodian,{id:vault[key].id,quick:true})
 assert.equal(rollFaces.length,0,key+' should roll precisely the required checks')
 return p
}
const change=async(key,formKey,load)=>{
 input={formKey,load}
 return combat.changeForm(custodian,vault[key].id)
}
const refill=key=>combat.reload(custodian,vault[key].id)
const state=key=>vault[key].system
await change('saint-blade','great')
assert.equal(state('saint-blade').damage,'2d6+2')
assert.equal((await fire('saint-blade',92,82)).relicChecks[0].success,false)
assert.equal((await fire('talons',33,88)).relicChecks[0].name,'Sanity')
input={spirit:true}
assert.equal(await fire('anarash',98),undefined)
assert.equal((await fire('anarash',5,55,89)).relicChecks.length,2)
assert.equal((await fire('jehudiel',51,87)).relicChecks[0].name,'Dexterity')
await change('dawn','chain')
assert.equal(state('dawn').reach,15)
assert.equal((await fire('dawn',98)).relicChecks.length,0)
await fire('horned-bane',9,85)
assert.equal(state('horned-bane').ammo,0)
foundry.applications.api.DialogV2.confirm=async()=>false
await refill('horned-bane')
assert.equal(state('horned-bane').ammo,0)
foundry.applications.api.DialogV2.confirm=async()=>true
await refill('horned-bane')
assert.equal(state('horned-bane').ammo,1)
await fire('harkon',81)
rollFaces.push(80);await refill('harkon')
assert.equal(state('harkon').ammo,6)
rollFaces.push(33);await refill('harkon')
assert.equal(state('harkon').ammo,7)
assert.equal(state('harkon').reserve,0)
await fire('regulators',72)
await change('regulators','father')
assert.equal(combat.readyWeapon(custodian,'shoot').ammo,7)
rollFaces.push(90)
await change('regulators','son')
assert.equal(state('regulators').relicMode,'father')
rollFaces.push(60)
await change('regulators','son')
assert.equal(state('regulators').relicMode,'son')
assert.equal(combat.readyWeapon(custodian,'shoot').ammo,6)
await fire('regulators',99)
const magazines=()=>[state('regulators').ammo,state('regulators').partnerAmmo]
assert.deepEqual(magazines(),[5,6])
await refill('regulators')
assert.deepEqual(magazines(),[5,6])
ChatMessage.create=async()=>{throw Error('Simulated failure')}
await assert.rejects(()=>fire('regulators',99),/Simulated failure/)
ChatMessage.create=postOld
assert.deepEqual(magazines(),[5,6])
await change('regulators','father')
await refill('regulators')
assert.deepEqual(magazines(),[5,7])
await change('retribution','heavy','HESH')
assert.equal(state('retribution').relicLoad,'HESH')
await fire('retribution')
assert.equal(state('retribution').ammo,1)
custodian.system.str=80
assert.equal((await fire('retribution',88,90)).relicChecks[0].name,'Constitution')
assert.equal(state('retribution').ammo,0)
await refill('retribution')
assert.equal(state('retribution').ammo,1)
input={rite:'Perform a summoning'}
await usePackItem(custodian,vault.testament.id)
assert.match(game.messages.at(-1).content,/Perform a summoning/)
custodian.system.calling='Scholar'
rollFaces.push(90)
await usePackItem(custodian,vault.testament.id)
assert.match(game.messages.at(-1).content,/Control failed/)
assert.equal(state('testament').quantity,1)
assert.equal(rollFaces.length,0)
console.log('Ten relics passed on Foundry models, including saves, alternate forms, paired ammunition, rearming, rollback and rites.')

// Catalog data must survive the actual v14 Item schema, including after a rename.
const {gear,keyFor}=await systemImport('library.mjs')
const armory={}
for(const key of Object.keys(gear).filter(key=>key!=='unarmed')){
 const {name,type,system}=itemFor(key)
 const doc=new Item({_id:id(),name,type,system},{strict:true})
 assert.equal(doc.system.catalogKey,key)
 assert.equal(keyFor({name:'Alias',type,system:doc.system}),key)
 const item={id:doc.id,name,type,system:doc.system,async update(data){for(const [k,v] of Object.entries(data))foundry.utils.setProperty(this,k,v)}}
 armory[key]=item
 custodian.items.push(item)
}
custodian.updateEmbeddedDocuments=async (type,changes)=>{
 assert.equal(type,'Item')
 assert.equal(changes.length,2)
 for(const {_id,...data} of changes)await custodian.items.get(_id).update(data)
}
input=null
await usePackItem(custodian,armory.bastion.id)
assert.equal(armory.bastion.system.quantity,1)
input={weapon:armory.valiant.id}
await usePackItem(custodian,armory.bastion.id)
assert.equal(armory.bastion.system.quantity,0)
assert.equal(armory.valiant.system.reserve,1)
assert.equal(armory.valiant.system.ammo,1)
input={diff:1,mod:0}
for(const [key,remaining] of [['lunarbook',1],['gramophone',1],['secondhand',1],['breach',0],['hush',1]]){
 rollFaces.push(4)
 await usePackItem(custodian,armory[key].id)
 assert.equal(rollFaces.length,0,key)
 assert.equal(armory[key].system.quantity,remaining,key)
}
console.log('Armory passed on v14 Item models, including transfer, cancel, reusable checks and consumables.')
input=null
game.user.targets=new Set()
const doses=armory.firstkit.system.quantity
await usePackItem(custodian,armory.firstkit.id)
assert.equal(armory.firstkit.system.quantity,doses)
input={diff:1,mod:0}
rollFaces.push(1,3,99,1,2,1,4)
const treatment=await usePackItem(custodian,armory.firstkit.id)
assert.deepEqual(treatment.recovery,{dice:'1d4',track:'HP',total:3})
const mistake=await usePackItem(custodian,armory.firstkit.id)
assert.equal(mistake.success,false)
assert.equal(mistake.recovery,undefined)
assert.equal(armory.firstkit.system.quantity,doses-2)
const repair=await usePackItem(custodian,armory.proofcase.id)
assert.deepEqual(repair.recovery,{dice:'1d3',track:'armor charges',total:2})
await usePackItem(custodian,armory.prism.id)
assert.equal(armory.prism.system.quantity,1)
assert.equal(armory.proofcase.system.quantity,1)
assert.equal(rollFaces.length,0)
console.log('Medical and gadget checks passed on v14, including success, miss, cancel, repair and damage.')
// Exercise a complete GM exchange on native v14 models, including a canceled dialog.
canvas.tokens.controlled=[t1]
setTarget()
wolf.system.health.value=16
ev.system.ammo=6
for(const key of ['coat','watchglass']){
 armory[key].system.equipped=true
 wolf.items.push(armory[key])
}
for(const [ammo,kind,face,hpAfter,armorSpent,shieldSpent] of [
 ['HE','Physical',65,12,2,0],
 ['AP','Physical',26,5,5,0],
 ['Standard','Energy',1,1,5,2]
]){
 swap(owner)
 ev.system.damageType=kind
 ev.system.ammoType=ammo==='Standard'?ammo:'Standard'
 input={move:'single',band:'auto',ammoType:ammo}
 rollFaces.push(40,7)
 const shot=await combat.attack(ev,{id:'main',quick:ammo==='Standard'})
 assert.equal(shot.plan.ammoType,ammo)
 const msg=game.messages.at(-1)
 await combat.finishAttack(msg)
 assert.equal(msg.getFlag(ID,'resolved'),undefined)
 swap(gm)
 input=null
 await combat.finishAttack(msg)
 assert.ok(lastDialog.content.includes(kind==='Physical'?'Armor · Tier I':'Shield · Tier I'))
 input={reduce:0}
 rollFaces.push(face)
 await combat.finishAttack(msg)
 await combat.finishAttack(msg)
 assert.ok(msg.getFlag(ID,'resolved').includes(' = '+face+' · '))
 assert.equal(wolf.system.health.value,hpAfter)
 assert.equal(wolf.system.armorSpent,armorSpent)
 assert.equal(wolf.system.shieldSpent,shieldSpent)
 assert.equal(rollFaces.length,0)
}
swap(owner)
ev.system.attack='shotgun'
ev.system.damageType='Physical'
ev.system.ammo=2
input={move:'single',band:'auto',ammoType:'Slug'}
rollFaces.push(5,7)
const slug=await combat.attack(ev,{id:'main',quick:false})
assert.equal(slug.plan.ammoType,'Slug')
assert.equal(slug.hits[0].damage,9)
assert.equal(ev.system.ammo,1)
assert.equal(rollFaces.length,0)
console.log('Charges passed on v14 models, including GM authority, cancellation, receipts, Standard, HE, AP and energy routing.')
