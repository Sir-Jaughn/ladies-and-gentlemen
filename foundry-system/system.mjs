import {odds,loadName} from './defense.mjs'
import {registerSync,propagate} from './tokens.mjs'
import {derive,start} from './ledger.mjs'
import {accessChanged,tickEffects} from './operations.mjs'
import {attack,reload,changeForm,invokeTestament,defend,finishAttack,chatTools,redrawRelated} from './combat.mjs'
import {weaponFields} from './exchange.mjs'
import {ID,ROOT,roles,skills} from './rules.mjs'
import {Dossier,PropertySheet} from './sheets.mjs'
import {initHUD,refresh,toggle} from './dashboard.mjs'
import {roll,raw,adjust,LngPercentile} from './actions.mjs'
import {installCase} from './case.mjs'
const {Actor,Item}=foundry.documents
const fields=foundry.data.fields
const number=(initial,max=999,min=0)=>new fields.NumberField({required:true,nullable:false,integer:true,initial,min,max})
const text=(initial='')=>new fields.StringField({required:true,initial,blank:true,maxLength:16000})
const track=v=>new fields.SchemaField({value:number(v),max:number(v,999,1)})
const bool=(initial=false)=>new fields.BooleanField({initial,required:true})
const obj=(initial={})=>new fields.ObjectField({required:true,nullable:false,initial:()=>({...initial})})
function actorModel(role){
 const enemy=['monster','entity'].includes(role)
 return class extends foundry.abstract.TypeDataModel{
 static defineSchema(){return {
 ...Object.fromEntries(Object.entries(start).map(([k,v])=>[k,number(v,99,1)])),recordID:text(),bio:obj(),effects:obj(),overrides:obj(),favorites:obj(),trained:obj(),tokenPrefs:obj({auto:true,separate:false}),tracking:obj(),weaponImage:text(),
 calling:text(role==='agent'?'Investigator':roles[role]),group:text(),occupation:text(),condition:text(),feature:text(),notes:text(),pack:text(),
 armorSpent:number(0,10),shieldSpent:number(0,10),health:track(enemy?16:12),sanity:track(65),focus:track(role==='entity'?15:10),
 dex:number(55,99,1),str:number(50,99,1),int:number(55,99,1),
 skills:new fields.SchemaField(Object.fromEntries(Object.entries(skills).map(([k,[,v]])=>[k,number(v,99,1)]))),
 extra:new fields.ObjectField({required:true,nullable:false,initial:()=>({})}),
 ...weaponFields(number,text,bool),weapon:text({agent:'Service revolver',monster:'Rending claws',entity:'Spectral grasp',npc:'Unarmed'}[role]),attack:text(role==='agent'?'firearms':'fight'),damage:text(role==='agent'?'1d8':role==='npc'?'1d4':'1d6')
 }}
 }
}
function itemModel(type){
 return class extends foundry.abstract.TypeDataModel{
 static defineSchema(){return {approvalId:text(),catalogKey:text(),defenseType:text(),relic:text(),relicMode:text(),relicLoad:text(),...(type==='weapon'?{...weaponFields(number,text,bool),partnerAmmo:number(0,7)}:{}),favorite:bool(),weight:new fields.NumberField({initial:0,min:0,max:9999,nullable:false}),protection:number(0),equipped:bool(true),distance:text(),duration:text(),target:text(),failure:text(),critical:text(),backlash:text(),rounds:number(0),cooldown:number(0),sanityCost:number(0),difficulty:number(1,5,1),healing:text(),quantity:number(1),desc:text(),skill:text(type==='power'?'channel':'firearms'),damage:text(type==='weapon'?'1d6':''),cost:number(1,99)}}
 }
}
class LnGActor extends Actor{
 getRollData(){
  const d=derive(this.system,this.items)
  return {...super.getRollData(),dex:d.initiative,armorRating:d.armorRating,armor:d.armor,shield:d.shield}
 }
 async _preCreate(data,options,user){
 if(await super._preCreate(data,options,user)===false)return false
 const friendly=this.type==='agent',idx={agent:0,monster:5,entity:4,npc:6}[this.type]
 const art=ROOT+'assets/portrait-'+idx+'.png',disp=CONST.TOKEN_DISPLAY_MODES
 const token=foundry.utils.mergeObject({name:this.name,actorLink:friendly,displayName:disp.HOVER,displayBars:disp.OWNER_HOVER,disposition:friendly?1:this.type==='npc'?0:-1,bar1:{attribute:'health'},bar2:{attribute:'focus'},sight:{enabled:friendly},texture:{src:data.img||ROOT+'assets/token-'+idx+'.png'}},data.prototypeToken||{})
 this.updateSource({img:data.img||art,prototypeToken:token})
 }
}
Hooks.once('init',()=>{
 for(const [type,chance] of Object.entries(odds))game.settings.register?.(ID,'half'+type,{
  name:loadName(type)+' · Half damage chance (%)',hint:'Armor and shield check for every hit. At 50% roll 1d2. Other percentages use 1d100.',
  scope:'world',config:true,type:Number,default:chance,range:{min:0,max:100,step:1}
 })
 const config=foundry.applications.apps.DocumentSheetConfig
 CONFIG.Dice.rolls.push(LngPercentile)
 CONFIG.Actor.documentClass=LnGActor
 for(const [type,label] of Object.entries(roles)){
 CONFIG.Actor.dataModels[type]=actorModel(type)
 const Specific=class extends Dossier{}
 Object.defineProperty(Specific,'name',{value:'LnG'+label+'Sheet'})
 config.registerSheet(Actor,ID,Specific,{types:[type],makeDefault:true,label:'Ladies & Gentlemen · '+label})
 }
 for(let t of ['weapon','power','gear'])CONFIG.Item.dataModels[t]=itemModel(t)
 config.registerSheet(Item,ID,PropertySheet,{types:['weapon','gear','power'],makeDefault:true,label:'Ladies & Gentlemen · Item'})
 CONFIG.Combat.initiative.formula='@dex + 1d100 / 1000'
 CONFIG.Combat.initiative.decimals=3
 registerSync()
 Hooks.on('updateActor',accessChanged)
 Hooks.on('updateCombat',tickEffects)
 game.system.api={propagate,attack,reload,changeForm,invokeTestament,defend,finishAttack,roll,raw,adjust,installCase,toggle}
 game.keybindings.register(ID,'dashboard',{name:'Toggle Ladies & Gentlemen dashboard',editable:[{key:'KeyL',modifiers:['Shift']}],onDown:()=>{toggle();return true}})
})
Hooks.once('ready',initHUD)
for(let hook of ['canvasReady','controlToken','updateActor','createActor','deleteActor','updateToken','createToken','deleteToken','updateCombat','createCombat','deleteCombat','updateCombatant','createCombatant','deleteCombatant','updateScene','updateUser','updateItem','createItem','deleteItem','targetToken'])Hooks.on(hook,()=>{if(game.ready)refresh()})

Hooks.on('renderChatMessageHTML',chatTools)
Hooks.on('createChatMessage',redrawRelated)
Hooks.on('updateChatMessage',redrawRelated)
