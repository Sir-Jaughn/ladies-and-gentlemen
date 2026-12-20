// The vault records are shared by the Compendium, the web dossier and Foundry.
// Only a stable catalogue key, selected form and ammunition travel with the item.
export const relics={
 'saint-blade':{
  name:'Sword of “The Saint”',order:'Unholy',kind:'Longsword / greatsword',skill:'sword',weight:7,
  lore:'Forged from the remnants of the Saint, this blade grants a swift death to those who defy it. Draw it in both hands and a second length of steel slides out of its shadow.',
  rule:'Roll Sanity each time you attack or fight back, in either form.',
  forms:{
   long:{label:'Longsword',damage:'1d8+2',reach:5},
   great:{label:'Greatsword',damage:'2d6+2',reach:10}
  }
 },
 harkon:{
  name:'Harkon Vanquisher',order:'Unholy',kind:'Bloodbound pistol',skill:'handgun',weight:5,
  lore:'The Harkon keeps a red tally beneath its grip. Seven marks fade, one with each shot. Only blood brings them back.',
  rule:'To rearm, confirm a blood offering in the fiction and pass a Constitution save. Success refills the magazine. The GM decides the price of the offering.',
  cartridge:'500-grain bullets · .500 Magnum pattern',reload:'Blood offering + CON save',capacity:7,damage:'2d8',range:40
 },
 'horned-bane':{
  name:'Horned One’s Bane',order:'Unholy',kind:'Anti-materiel rifle',skill:'heavyArms',weight:36,
  lore:'A sword once hung in the case that holds this rifle. The old crossguard still casts its shadow on the wall. The chamber opens only when a life ends.',
  rule:'Roll Sanity when firing. A fresh kill must be credited to the wielder before each reload. Confirm it with the GM to restore one round.',
  cartridge:'20×102 mm Vulcan cannon cartridge',reload:'One new kill per reload',capacity:1,damage:'4d10',range:150,penetration:5
 },
 talons:{
  name:'“Talons”',order:'Unholy',kind:'Paired knives',skill:'knife',weight:2,
  lore:'At first the knives ask politely for a share of the feast. Feed one and the other begins to beg. Sheathing them only muffles the voices.',
  rule:'Roll Sanity whenever you attack or fight back with the pair. Resolve the two knives as one weapon.',
  damage:'2d4+1',reach:5
 },
 anarash:{
  name:'Axe of Anarash',order:'Unholy',kind:'Demonic axe',skill:'axe',weight:9,
  lore:'Anarash fights for the haft from inside the iron. The wielder must best the spirit before the edge can reach an opponent.',
  rule:'Pass a Strength check to control each swing. When the spirit speaks, the GM can call for an additional Sanity check.',
  damage:'2d8+1',reach:5
 },
 regulators:{
  name:'Saint Joseph’s Regulators',order:'Holy',kind:'Paired pistols',skill:'handgun',weight:9,
  lore:'Mother bears a lily. Father bears a carpenter’s square. Fit the two seals together and a third name appears in the gold between them. The Son.',
  rule:'Mother and Father each carry seven .50 AE rounds, six in the magazine and one chambered. Combining them requires STR 70 or a Constitution save. The Son fires .460 S&W Magnum and draws one round from each pistol per shot. Separate them to reload.',
  cartridge:'.50 AE · .460 S&W Magnum',reload:'Reload Mother and Father separately',capacity:7,reserve:12,range:40,
  forms:{
   mother:{label:'Mother',damage:'1d10+2',note:'.50 AE'},
   father:{label:'Father',damage:'1d10+2',note:'.50 AE'},
   son:{label:'The Son',damage:'2d10+2',note:'.460 S&W Magnum · STR 70 or CON on combining',attacks:1}
  }
 },
 jehudiel:{
  name:'Archangel Jehudiel’s Lash',order:'Holy',kind:'Holy steel whip',skill:'whip',weight:4,
  lore:'Jehudiel sent the Lash to punish the wicked and purge the rot that festers within them. Each interlocking link carries a rune. The last rune to turn ignites the whole chain in holy fire.',
  rule:'DEX 60 or higher controls the Lash. Below 60, pass a Dexterity save before each strike.',
  damage:'1d8+2',reach:15
 },
 dawn:{
  name:'Dawn’s Rise',order:'Holy',kind:'Transforming morning star',skill:'blunt',weight:6,
  lore:'Saint Canisius blessed this morning star at first light. Press the pommel to release its head on a long chain. Both head and links glow with the heat of dawn.',
  rule:'In fixed form, STR 50 or a Strength save. On the chain, DEX 50 or a Dexterity save. Check only the form used for this strike.',
  forms:{
   fixed:{label:'Fixed',damage:'1d10+2',reach:5,note:'STR 50 or STR save'},
   chain:{label:'Chain',damage:'1d10+2',reach:15,note:'DEX 50 or DEX save'}
  }
 },
 retribution:{
  name:'AMR “Retribution”',order:'Holy',kind:'Anti-materiel rifle',skill:'heavyArms',weight:40,
  lore:'Built to pierce bunkers and bring down vehicles and aircraft. In the vault ledger, each of Retribution’s three warrants bears the same single hole through the seal.',
  rule:'Requires STR 80 to fire. Roll Constitution on every shot, even at STR 80 or higher. No check on equip or reload. The GM resolves penetration through bunkers and effects on vehicles and aircraft.',
  cartridge:'14.5×114 mm or 20 mm',loads:'AP · HE · HEAT · APFSD · HESH · Incendiary',capacity:1,reserve:4,range:160,penetration:8,
  forms:{
   standard:{label:'14.5×114 mm',damage:'4d8'},
   heavy:{label:'20 mm',damage:'4d10'}
  }
 },
 testament:{
  name:'Testament',order:'Holy',kind:'Scripture of the Mediums',skill:'ritual',weight:3,
  lore:'Each priest who wrote in this Bible was a Medium. Seen by candlelight, the spaces between the verses fill with instructions for the next reader.',
  rule:'Requires both INT 70 and EDU 70. For Mediums, INT 50 and EDU 60. If either score falls short, pass one Constitution save to invoke the text. The GM resolves the chosen rite. The book remains in your inventory.',
  rites:['Enchant an item','Imbue an item','Bestow a blessing','Cast a spell','Speak an incantation','Perform a summoning']
 }
}
export function relicOf(s){
 return typeof s?.relic==='string'&&Object.hasOwn(relics,s.relic)?relics[s.relic]:null
}
export function formOf(s){
 const forms=relicOf(s)?.forms
 if(!forms)return null
 return Object.hasOwn(forms,s.relicMode)?forms[s.relicMode]:Object.values(forms)[0]
}
export function formPatch(s,key){
 const record=relicOf(s)
 if(!record?.forms||!Object.hasOwn(record.forms,key))throw Error('Choose a listed weapon form.')
 const {damage,reach,attacks}=record.forms[key]
 return {relicMode:key,damage,reach:reach||5,attacks:attacks||(record.capacity===7?2:1)}
}
export function relicItem(key,skillName){
 const r=relics[key],book=!!r.rites
 const s={relic:key,skill:r.skill,weight:r.weight,equipped:true,favorite:false,desc:r.lore+' '+r.rule}
 if(book)s.quantity=1
 else{
  Object.assign(s,{category:r.order+' Weapons',special:r.rule,damageType:r.order,damage:r.damage,reach:r.reach||5,range:r.range||30,
   ammo:r.capacity||0,capacity:r.capacity||1,reserve:r.reserve||0,penetration:r.penetration||0,malfunction:100,reloadCost:1,attacks:r.capacity===7?2:1,maxRange:0})
  if(key==='regulators')s.partnerAmmo=7
  if(r.loads)s.relicLoad=r.loads.split(' · ')[0]
  if(r.forms)Object.assign(s,formPatch(s,Object.keys(r.forms)[0]))
 }
 const facts={Order:r.order,Type:r.kind,Skill:skillName,Weight:r.weight+' lb',Rarity:'Relic',Price:'Unpriced',Availability:'Reliquary',Checks:r.rule}
 if(!book){
  facts.Damage=r.forms?Object.values(r.forms).map(f=>f.label+' · '+f.damage).join(' / '):s.damage
  if(r.capacity)Object.assign(facts,{Cartridge:r.cartridge,Capacity:key==='regulators'?'7 each · 6 + 1':r.capacity,Range:r.range+' ft',Reload:r.reload||'1 action'})
  else facts.Reach=r.forms?Object.values(r.forms).map(f=>f.reach+' ft').join(' / '):s.reach+' ft'
  if(s.penetration)facts.Penetration=s.penetration
  if(r.loads)facts.Loads=r.loads
 }else facts.Rites=r.rites.join(' · ')
 return {name:r.name,category:'Weapons',type:book?'gear':'weapon',system:s,facts}
}

// A failed control save stops the action. Consequence checks accompany the action
// and leave any loss or narrative effect to the GM.
export function relicRule(actor,s,action='use',next=''){
 const key=s.relic,record=relicOf(s),a=actor.system
 const checks=[]
 const control=key=>checks.push({key,blocks:true})
 const risk=key=>checks.push({key,blocks:false})
 const rule={checks}
 if(!record)return rule
 if(action==='reload'){
  if(key==='harkon'){rule.offer='The GM has accepted the blood offering for this reload.';control('con')}
  if(key==='horned-bane')rule.offer='The GM has credited a new kill for this reload. This spends that claim.'
  if(key==='regulators'&&s.relicMode==='son')rule.blocked='Separate the Regulators to reload each pistol.'
 }else if(action==='switch'){
  if(key==='regulators'&&next==='son'&&s.relicMode!=='son'&&a.str<70)control('con')
 }else{
  if(['saint-blade','talons','horned-bane'].includes(key))risk('san')
  if(key==='anarash'){control('str');rule.optional='san'}
  if(key==='jehudiel'&&a.dex<60)control('dex')
  if(key==='dawn'){
   const stat=s.relicMode==='chain'?'dex':'str'
   if(a[stat]<50)control(stat)
  }
  if(key==='retribution'){
   if(a.str<80)rule.blocked='Retribution requires Strength 80 to fire.'
   else risk('con')
  }
  if(key==='testament'){
   const medium=actor.type==='agent'&&a.calling==='Medium'
   if(a.int<(medium?50:70)||a.edu<(medium?60:70))control('con')
  }
 }
 return rule
}

// Each pistol keeps its own count, even when the two are joined.
export function loaded(s){
 if(s.relic!=='regulators')return s.ammo
 if(s.relicMode==='father')return s.partnerAmmo
 return s.relicMode==='son'?Math.min(s.ammo,s.partnerAmmo):s.ammo
}
export function ammoPatch(s,remaining){
 if(s.relic!=='regulators')return {'system.ammo':remaining}
 if(s.relicMode==='father')return {'system.partnerAmmo':remaining}
 if(s.relicMode==='son'){
  const spent=loaded(s)-remaining
  return {'system.ammo':s.ammo-spent,'system.partnerAmmo':s.partnerAmmo-spent}
 }
 return {'system.ammo':remaining}
}
