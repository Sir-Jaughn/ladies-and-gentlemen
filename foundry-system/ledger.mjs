import {readNotes} from './notebook.mjs'
import {defenses,ammoTypes} from './defense.mjs'
import {relicOf} from './relics.mjs'
import {examples} from './skills.mjs'
export const traits={str:'Strength',con:'Constitution',siz:'Size',dex:'Dexterity',app:'Appearance',int:'Intelligence',pow:'Power',edu:'Education',luck:'Luck'}
export const identity={player:'Player name',alias:'Alias',age:'Age',gender:'Gender',nationality:'Nationality',location:'Location'}
export const history={background:'Background',personality:'Personality',beliefs:'Ideology and beliefs',people:'Significant people',places:'Meaningful locations',keepsakes:'Treasured possessions',scars:'Injuries and scars',fears:'Phobias and manias'}
export const conditions=['Panic','Fear','Trauma','Phobia','Mania','Hallucinations','Temporary insanity','Indefinite insanity','Mental breakdown','Supernatural influence','Corruption','Recovery']
export const groups={
 Investigation:'spot:Spot Hidden:55|listen:Listen:45|library:Library Use:35|insight:Psychology:35|track:Track:20|appraise:Appraise:15|research:Research:45|forensics:Forensics:15|evidence:Evidence Analysis:25|question:Interrogation:20|lips:Reading Lips:10|investigate:Investigation:35|surveillance:Surveillance:25',
 Academic:'accounting:Accounting:10|anthropology:Anthropology:10|archaeology:Archaeology:10|history:History:25|law:Law:15|medicine:Medicine:10|nature:Natural World:20|occult:Occult:25|science:Science:15|theology:Theology:15|cipher:Cryptography:10|native:Language — Native:65|language:Language — Foreign:15|craft:Art and Craft:20',
 Social:'charm:Charm:25|fast:Fast Talk:20|intimidate:Intimidate:25|persuade:Persuade:40|credit:Credit Rating:25|deceive:Deception:25|disguise:Disguise:15|etiquette:Etiquette:20|lead:Leadership:25|negotiate:Negotiation:30',
 Physical:'climb:Climb:25|jump:Jump:25|ride:Ride:15|stealth:Stealth:40|swim:Swim:25|throw:Throw:25|survive:Survival:40|navigate:Navigate:25|sleight:Sleight of Hand:15|aid:First Aid:35|endurance:Endurance:35|triage:Triage:20',
 Technical:'locks:Locksmith:25|mechanic:Mechanical Repair:25|electro:Electrical Repair:15|machinery:Operate Heavy Machinery:10|drive:Drive Automobile:40|pilot:Pilot:5|photo:Photography:20|demolition:Demolitions:5|signals:Signals:15|instrument:Instrumentation:15|armorer:Armor Repair:15',
 Melee:'fight:Fighting:40|brawl:Brawling:35|knife:Knives:25|sword:Swords:20|axe:Axes:20|blunt:Blunt Weapons:25|spear:Spears:20|whip:Whips:10|improvised:Improvised Weapons:25',
 Ranged:'firearms:Firearms:45|handgun:Handguns:35|rifle:Rifles:25|shotgun:Shotguns:30|smg:Submachine Guns:15|mg:Machine Guns:10|bow:Bows:20|thrown:Throwing Weapons:20|heavyArms:Heavy Weapons:10',
 Tactical:'dodge:Dodge:35|parry:Parry:25|block:Block:30|grapple:Grapple:25|disarm:Disarm:20|counter:Counterattack:25|tactics:Tactical Awareness:30|suppress:Suppression:20',
 Supernatural:'will:Willpower:55|spirits:Spirit Awareness:20|channel:Channeling:55|echo:Psychometry:10|medium:Mediumship:15|tele:Telekinesis:15|ritual:Ritual Knowledge:15|exorcism:Exorcism:10|divine:Divination:10|resist:Spiritual Resistance:20|veil:Veil Perception:15|forbidden:Forbidden Knowledge:1|possession:Possession Resistance:20|spectral:Supernatural Investigation:20|wardcraft:Wardcraft:10'
}
const usage=['Find a concealed detail in a scene','Reconstruct a fact from specialist knowledge','Change an unwilling witness’s response','Overcome danger or reach safety','Operate or repair equipment under pressure','Strike within reach or fight back','Make a ranged attack at a measured distance','React to or control an exchange','Sense, channel or resist the unseen']
export const catalog={}
Object.entries(groups).forEach(([category,list],j)=>list.split('|').forEach(row=>{
 const [id,name,base]=row.split(':')
 catalog[id]={name,category,base:+base,description:examples[id]||usage[j],icon:['magnifying-glass','book','comments','person-running','gear','hand-fist','crosshairs','shield-halved','moon'][j]}
}))
export const ranged=k=>catalog[k]?.category==='Ranged'
export const measures={hp:'Max HP',san:'Max Sanity',fp:'Max Focus',speed:'Movement (ft)',damageBonus:'Damage bonus',build:'Build',initiative:'Initiative',dodgeBase:'Base Dodge',carry:'Capacity (lb)',armorRating:'Armor Rating',armor:'Armor charges',shield:'Shield charges',wound:'Major wound',resistance:'Resistance'}
export function derive(s,items=[]){
 const stat=k=>Number(s[k]??50),total=stat('str')+stat('siz'),build=total<75?-1:total<125?0:total<165?1:2
 const guard=defenses(s,items)
 const base={hp:Math.max(1,Math.floor((stat('con')+stat('siz'))/10)+2),san:Math.max(1,100-(s.skills?.forbidden||1)),fp:Math.max(1,Math.floor(stat('pow')/5)),speed:stat('dex')>stat('siz')?35:stat('str')<stat('siz')?25:30,damageBonus:build,build,initiative:stat('dex'),dodgeBase:Math.floor(stat('dex')/2),carry:2*stat('str'),armorRating:guard.armor.tier,armor:guard.armor.left,shield:guard.shield.left,wound:Math.ceil((s.health?.max||12)/2),resistance:Math.min(99,Math.floor((stat('pow')+(s.skills?.will??55))/2))}
 for(const k in base)if(k!=='armorRating'&&k!=='armor'&&k!=='shield'&&s.overrides?.[k]!=null&&s.overrides[k]!==''&&Number.isFinite(+s.overrides[k]))base[k]=Math.max(['build','damageBonus'].includes(k)?-9:['hp','fp','san','wound'].includes(k)?1:0,Math.min(k==='san'?99:999,Math.floor(+s.overrides[k])))
 return base
}
export const thresholds=v=>[+v,Math.floor(v/2),Math.floor(v/5)]
export const gifts={
 lantern:['10 ft','Instant','A patch of floor',0,0],mending:['Touch','Instant','One conscious ally',1,0],silence:['15 ft','One round','One willing ally',1,1],malison:['30 ft','One round','One visible foe',2,1],
 tele:['30 ft','Instant','A loose object or willing subject',0,0],pulse:['30 ft','Instant','One visible target',1,0],echo:['Touch','Instant','One possession',0,0],sight:['30 ft','One scene','Self',0,0],ward:['Self','One round or one hit','Self',1,1],bind:['20 ft','One round','One visible entity',1,1]
}
export function giftData(data){
 for(const [k,p] of Object.entries(data)){
 const [distance,duration,target,cooldown,rounds]=gifts[k]
 Object.assign(p,{distance,duration,target,cooldown,rounds,skill:'channel',difficulty:1,sanityCost:0,failure:'Focus is spent. No effect.',critical:'Recover 1 Focus.',backlash:'On a fumble, lose 1 Sanity.'})
 }
}
export const start={str:50,con:50,siz:50,dex:55,app:50,int:55,pow:50,edu:55,luck:50}
export const trackNames={health:'HP',sanity:'Sanity',focus:'Focus'}
export function defaults(){
 return {...start,armorSpent:0,shieldSpent:0,ammoType:'Standard',damageType:'Physical',calling:'Investigator',occupation:'',group:'',condition:'',notes:'',pack:'',feature:'',health:{value:12,max:12},sanity:{value:65,max:65},focus:{value:10,max:10},skills:Object.fromEntries(Object.entries(catalog).map(([k,x])=>[k,x.base])),extra:{},bio:{},favorites:{},trained:{},overrides:{},tokenPrefs:{auto:true,separate:false},effects:{},weapon:'Service revolver',attack:'firearms',damage:'1d8',ammo:6,capacity:6,reserve:18,range:30,reach:5}
}
export function trauma(current,loss,chosen=''){
 const value=Math.max(0,current-loss)
 return {value,condition:chosen||(!value?'Mental breakdown':loss>=10?'Indefinite insanity':loss>=5?'Temporary insanity':loss>0?'Fear':'')}
}
export function injuries(s,loss,hp,threshold){
 const out=new Set((s.condition||'').split(',').map(k=>k.trim()).filter(Boolean))
 if(loss>=threshold){out.add('Major wound');out.add('Bleeding')}
 if(loss&&hp===0){out.add('Unconscious');out.add('Dying')}
 return [...out].join(', ')
}
export const fmt='lng-agent'
export function safeImage(src){
 if(!src||typeof src!=='string'||src.length>2000000)return ''
 if(/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src))return src
 return /^(?:systems\/ladies-and-gentlemen\/assets\/|icons\/|worlds\/|modules\/|assets\/|uploads\/)[^<>?"'\\]+\.(png|webp|jpe?g|gif|webm|svg)$/i.test(src)&&!src.includes('..')?src:''
}
export function character(c){
 if(!c||typeof c.uid!=='string'||typeof c.name!=='string'||c.format!==fmt||c.schema!==1||!['agent','npc','monster','entity'].includes(c.type)||!/^[a-zA-Z0-9_-]{8,80}$/.test(c.uid)||!c.name?.trim()||!c.system)throw Error('Choose a valid Ladies & Gentlemen character (schema 1).')
 const clean=JSON.parse(JSON.stringify(c),(k,v)=>k==='__proto__'||k==='constructor'||k==='prototype'||k.includes('.')||k.startsWith('-=')?undefined:v)
 const s=defaults(),v=clean.system
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 if(!obj(v))throw Error('Invalid dossier')
 for(const key of ['skills','extra','bio','favorites','trained','tokenPrefs','effects','tracking','overrides'])if(key in v&&!obj(v[key]))throw Error('Invalid '+key)
 for(const group of ['favorites','trained','overrides','effects','bio','tracking','tokenPrefs'])for(const [k,val] of Object.entries(v[group]||{})){
 if(!/^[a-zA-Z0-9_-]+$/.test(k)||group==='effects'&&(!obj(val)||typeof val.name!=='string')||group==='bio'&&typeof val!=='string')throw Error('Invalid '+group+' entry')
 }
 const validDice=x=>/^(?:[1-9]|10)d(?:[2-9]|[1-9]\d|100)(?:[+-]\d{1,2})?$/i.test(x)
 for(const k of ['armorSpent','shieldSpent'])if(k in v&&(!Number.isInteger(v[k])||v[k]<0||v[k]>10))throw Error('Charges spent must be between 0 and 10.')
 function validateWeapon(d){
 if(d.ammoType&&!ammoTypes.includes(d.ammoType))throw Error('Unknown ammunition profile.')
 if(d.defenseType&&!['Armor','Shield'].includes(d.defenseType))throw Error('Unknown defense type.')
 if(d.damage&&!validDice(d.damage))throw Error('Check damage dice.')
 if(d.healing&&!validDice(d.healing))throw Error('Check healing dice.')
 for(const [k,min,max] of [['capacity',1,999],['ammo',0,d.capacity??999],['reserve',0,9999],['range',1,9999],['reach',1,100],['attacks',1,12],['malfunction',1,100],['reloadCost',1,12],['maxRange',0,39996],['cost',0,99],['sanityCost',0,999],['penetration',0,999],['protection',0,999],['quantity',0,999],['cooldown',0,999],['rounds',0,999]]){
 if(k in d&&(!Number.isInteger(d[k])||d[k]<min||d[k]>max))throw Error('Check '+k+' limits.')
 }
 }
 validateWeapon(v)
 readNotes(v.bio)
 for(const [k,x] of Object.entries(v)){
 if(!Object.hasOwn(s,k)&&!['damageType','category','maxRange','attacks','reloadCost','malfunction','penetration','special','jammed','weaponImage','tracking','recordID'].includes(k))continue
 if(typeof s[k]==='number'&&(!Number.isInteger(x)||x<0||x>9999||k in start&&(x<1||x>99)))throw Error('Invalid value for '+k)
 if(typeof s[k]==='string'&&typeof x!=='string')throw Error('Invalid '+k)
 if(k==='skills'){for(const [id,n] of Object.entries(x))if(Object.hasOwn(catalog,id)){if(!Number.isInteger(n)||n<1||n>99)throw Error('Invalid skill');s.skills[id]=n}}
 else s[k]=x
 }
 for(const key in trackNames){const r=s[key];if(!Number.isInteger(r.value)||!Number.isInteger(r.max)||r.max>999||r.max<1||r.value<0||r.value>r.max)throw Error('Check '+key+' limits')}
 for(const [k,obj] of Object.entries(s.extra))if(!/^custom[a-z0-9]+$/i.test(k)||typeof obj.name!=='string'||!Number.isInteger(obj.value)||obj.value<1||obj.value>99)throw Error('Invalid custom skill')
 if(!Array.isArray(clean.items)||clean.items.length>500||clean.items.some(i=>!['gear','power','weapon'].includes(i.type)||!i.system||typeof i.name!=='string'))throw Error('Invalid inventory')
 for(const item of clean.items){
 if(!obj(item.system)||!item.name.trim())throw Error('Invalid inventory entry')
 validateWeapon(item.system)
 if(item.system.relic){
  const data=item.system,record=relicOf(data)
  if(!record||item.type!==(record.rites?'gear':'weapon'))throw Error('Unknown relic or item type.')
  if(record.forms&&(typeof data.relicMode!=='string'||!Object.hasOwn(record.forms,data.relicMode)))throw Error('Check the relic form.')
  if(record.loads&&!record.loads.split(' · ').includes(data.relicLoad))throw Error('Check the selected load.')
  if(data.relic==='regulators'&&(data.capacity!==7||!Number.isInteger(data.partnerAmmo)||data.partnerAmmo<0||data.partnerAmmo>7))throw Error('Check the two Regulator magazines.')
 }
 if('weight' in item.system&&(!Number.isFinite(item.system.weight)||item.system.weight<0||item.system.weight>9999))throw Error('Check item weight.')
 if(item.type!=='gear'&&item.system.skill&&!Object.hasOwn(catalog,item.system.skill)&&!Object.hasOwn(s.extra,item.system.skill))throw Error('Invalid item skill.')
 }
 return {format:fmt,schema:1,uid:c.uid,name:c.name.trim().slice(0,100),type:c.type,img:safeImage(c.img),token:safeImage(c.token),system:s,items:clean.items.map(i=>({name:i.name,type:i.type,img:safeImage(i.img),system:i.system}))}
}
export function download(data,name){
 const file=new Blob([JSON.stringify(data)],{type:'application/json'})
 if(data?.format===fmt&&file.size>6000000)throw Error('This character exceeds 6 MB. Use smaller portrait and token images before exporting.')
 const url=URL.createObjectURL(file),a=document.createElement('a')
 a.href=url;a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}

