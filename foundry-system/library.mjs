import {skillScenes} from './skill-scenes.mjs'
import {fileExhibits} from './field-archive.mjs'
import {stockMedicine} from './field-kit.mjs'
import {issue,certified} from './armory.mjs'
import {relics,relicItem} from './relics.mjs'
import {designations,zonesOf,elba} from './zones.mjs'
import {catalog,thresholds,conditions} from './ledger.mjs'
import {powers} from './rules.mjs'
import {branches} from './branches.mjs'
export const paths={
 Investigator:['Reconstruct the scene','Start here if you enjoy questioning witnesses and piecing together clues.','Check the lock, compare two accounts and show the team what happened.',['spot','investigate','question','insight','evidence'],['notebook','camera','lamp'],0],
 Enforcer:['Protect the team','Choose this calling to hold the line when an investigation turns dangerous.','Find an escape route, shelter the witness and get everyone out.',['fight','firearms','dodge','tactics','lead'],['coat','baton','whistle'],1],
 Medium:['Speak through the Veil','Spend Focus to read an object, move it with thought or protect an ally. Only Mediums and Entities channel the ten standard gifts.','Read the key with Psychometry, then turn it from a safe distance with Telekinesis.',['channel','spirits','occult','will','echo'],['pendulum','chalk','salt'],2],
 Scholar:['Decode the impossible','Trace names, languages and symbols across old records. Bring context to the clues others collect.','Compare the register with the town archive. Identify who signed it before the inn was built.',['research','library','history','cipher','language'],['lexicon','lens','notebook'],3],
 Physician:['Keep people alive','Use First Aid for immediate care and Medicine for diagnosis, treatment and longer recovery.','Stabilize a wounded guest and compare their symptoms with the other survivors.',['medicine','aid','science','insight','forensics'],['bag','dressing','splint'],6],
 Scout:['Find a safe way through','Take point on searches, follow tracks and guide the group through unfamiliar places.','Follow a trail to the fountain, spot a sentry and mark a quiet route back.',['track','stealth','navigate','survive','listen'],['compass','rope','lamp'],7]
}
export const calls=Object.keys(paths)
export const training=[20,20,10,10,10]
export const talentSkills={Investigator:'investigate',Enforcer:'dodge',Medium:'spirits',Scholar:'library',Physician:'medicine',Scout:'track'}
export const recommendations=actor=>actor?.type==='agent'&&calls.includes(actor.system.calling)?paths[actor.system.calling][3]:[]
export function trainingPlan(picks){
 const used=new Set(),ratings={}
 let remaining=0
 const slots=training.map((bonus,i)=>{
  const key=picks[i],skill=catalog[key]
  const valid=Object.hasOwn(catalog,key)&&!used.has(key)&&skill.base+bonus<=99
  if(!valid){remaining+=bonus;return {bonus}}
  used.add(key)
  const rating=ratings[key]=skill.base+bonus
  return {key,bonus,skill,rating,targets:thresholds(rating)}
 })
 return {slots,ratings,remaining,complete:remaining===0}
}
// Selecting an assigned skill exchanges slots. Never discard the rating it replaces.
export function assignSkill(picks,slot,key){
 if(!Object.hasOwn(catalog,key)||!Number.isInteger(slot)||slot<0||slot>=training.length)return picks
 const next=picks.slice(),prior=picks.indexOf(key)
 if(prior!==-1)next[prior]=picks[slot]
 next[slot]=key
 const {slots}=trainingPlan(next)
 if(!slots[slot].key)return picks
 if(prior>=0&&picks[slot]&&!slots[prior].key)return picks
 return next
}
export const professions={
 Investigator:['Intelligence · Education','Detective / Journalist','Reconstruct','Take a timeline to the GM. Once per scene, roll Investigation to spot a missing interval.','A witness can confirm the order of two known events without a check.','Depends on reliable testimony','Beginner'],
 Enforcer:['Strength · Dexterity','Marksman','Intercept','When an adjacent ally is cornered, test Dodge to exchange places before a strike.','Identify an accessible exit on entering a room.','Heavy gear draws attention','Beginner'],
 Medium:['Power · Intelligence','Exorcist / Spiritualist','Afterimage','Spend an action to test Spirit Awareness for the direction of a recent crossing.','Sense the presence of a ward by touching its boundary.','Gifts drain Focus even on failure','Advanced'],
 Scholar:['Education · Intelligence','Archivist / Occultist','Cross-reference','At an archive, test Library Use to uncover a second source for a disputed fact.','Recognize the archive that issued a document.','Needs access to records','Intermediate'],
 Physician:['Education · Dexterity','Field surgeon','Triage','Test Medicine to identify which visible casualty will deteriorate next.','Recognize signs of a prior treatment on close inspection.','Treatment consumes supplies','Beginner'],
 Scout:['Dexterity · Constitution','Surveyor / Engineer','Backtrack','Test Track to lead the party back across a changing landscape.','Retrace an ordinary trail marked earlier today.','Needs time to survey unfamiliar ground','Intermediate']
}
export const midnightArms=[
 ['lark','Larkspur derringer','handgun','1d6',15,2,6,'A pearl-grip last resort for a crowded salon. Both shots draw attention.'],
 ['fogbell','Fogbell signal pistol','handgun','1d4',30,1,3,'A fictional distress flare from the harbour office. The GM can mark a visible position for one round.'],
 ['rook','Rook patrol rifle','rifle','1d10+1',90,5,10,'A branch guard’s long arm. Its report immediately gives away the firing position.'],
 ['lockgate','Lockgate scattergun','shotgun','2d6',15,2,6,'Carried by the canal patrol. Keep track of the two loaded shells separately from spares.'],
 ['kingfisher','Kingfisher bow','bow','1d6+1',60,1,10,'A folding field bow in a violin case. Spent arrows must be recovered after the encounter.'],
 ['frost','Frostline darts','thrown','1d4',20,1,5,'Fictional silver darts. A struck apparition leaves a trail of frost until the end of the round.'],
 ['palm','Palm Court foil','sword','1d6',0,0,0,'A fencing blade with a brass orchid guard. Its tip can catch a loose key ring.'],
 ['keel','Keel Street gaff','spear','1d6+1',0,0,0,'A boat hook from the wharf. With GM approval, pull an unattended object instead of dealing damage.'],
 ['vesper','Vesper stiletto','knife','1d4+1',0,0,0,'A fictional blade of smoked glass. It rings once when it touches a cursed object.'],
 ['bellman','Bellman’s cudgel','blunt','1d6',0,0,0,'An oak baton carried by the night porter. A knock on a copper pipe signals the desk.'],
 ['orchid','Orchid lash','whip','1d4',0,0,0,'A ceremonial whip of braided silk. Trade damage for an attempt to disarm using the normal contest.'],
 ['quay','Quayside hatchet','axe','1d8',0,0,0,'A heavy rescue tool kept beside ferry exits. Cutting a path through debris costs an action.']
]
const firearms=[
 ...midnightArms,
 ['typewriter','Patrol submachine gun','smg','1d8',45,20,40,'Quartermaster issue for guarded transports. Resolve a rapid pair with two rounds.'],
 ['tripod','Station machine gun','mg','2d6',100,30,30,'A heavy support piece for fixed posts. Requires a prepared position.'],
 ['sport','Sporting rifle','rifle','1d10',95,4,8,'A civilian alternative for wilderness assignments. A report can carry across a valley.'],
 ['axe','Woodsman’s axe','axe','1d8',0,0,0,'Two hands. Can also clear a fallen beam.'],
 ['bottle','Broken chair leg','improvised','1d4',0,0,0,'Breaks on a fumble. Find another in the dining hall.'],
 ['sickle','Moon sickle','knife','1d4',0,0,0,'Fictional ceremonial blade. A Medium may cut a spectral tether in place of damage with GM approval.'],
 ['sabre','Resonant sabre','sword','1d6',0,0,0,'Experimental agency instrument. Can touch manifested spirits during a ritual.'],
 ['service','Service revolver','firearms','1d8',30,6,18,'Standard agency sidearm. A new Agent already carries one as a signature weapon.'],
 ['pocket','Pocket pistol','handgun','1d6',20,5,10,'A small backup used by plainclothes Agents. Suited to short distances.'],
 ['heavy','Heavy revolver','firearms','1d10',30,6,12,'The Enforcer Arthur Hayes carries this model. Its heavy frame is hard to conceal.'],
 ['carbine','Railway carbine','rifle','2d6',80,5,10,'A long arm issued to remote branches. Bulky inside a crowded room.'],
 ['coach','Coach gun','shotgun','2d6',20,2,8,'A short-range guard weapon. Both chambers share a single reserve.'],
 ['bow','Yew bow','bow','1d8',45,1,8,'A quiet, two-handed alternative. Each reload draws a single arrow.'],
 ['knife','Pearl-handled knife','fight','1d4+1',0,0,0,'Vivian Bell’s preferred blade. Its handle holds a faint memory of a masked ball.'],
 ['baton','Inspector’s baton','blunt','1d6',0,0,0,'A compact defensive tool with a leather wrist loop.'],
 ['cane','Sword cane','sword','1d6+1',0,0,0,'A walking stick with a concealed blade. Drawing it in polite company has consequences.'],
 ['unarmed','Unarmed','fight','1d4',0,0,0,'Always available, including when disarmed. No item required.']
]
export const gear=Object.fromEntries(firearms.map(([k,name,skill,damage,range,capacity,reserve,desc])=>[k,{name,type:'weapon',category:'Weapons',system:{skill,damage,range:range||30,reach:5,capacity:capacity||1,ammo:capacity,reserve,equipped:true,attacks:capacity===1?1:2,desc}}]))
for(const [category,rows] of Object.entries({
 Consumables:[['rations','Travel biscuits','survive','Feed one traveler for one leg of a rail journey.',4],['coffee','Coffee flask','endurance','Stay awake for one extra watch. Mark fatigue afterward.',2]],
 Artifacts:[['mirror','Mirror of rain','echo','A fictional silver plate. Spend 1 Focus to see the last rainfall here for a minute.',1],['bell','Mercy bell','ritual','Fictional relic. After a safe night, a ritual restores 1 Focus to a listener once per case.',1]],
 Tools:[
 ['lantern','Oil lantern','spot','Flood a room with light for a scene. Carrying it gives away your position.',3],
 ['magnify','Magnifying glass','spot','Compare the shape of a scratch with a tool. Ask for a bonus die under good light.',1],
 ['film','Film roll','photo','Spend a roll to restore six exposures in a compatible camera.',2],
 ['print','Fingerprint kit','forensics','Compare one lifted impression to a known print.',4],
 ['binocular','Field binoculars','spot','Identify a signal across a station platform without approaching.',1],
 ['portable','Portable typewriter','evidence','Prepare two identical dispatches during a rest. Keep the carbon copy.',1],
 ['radio','Portable radio','electro','Listen for a branch transmission at the agreed hour. One battery per night.',3],
 ['kit','Field investigation kit','investigate','Secure a scene and mark three exhibits before transport.',3],
 ['aerial','Veil receiver','medium','Experimental. Invite a brief reply through the static at the cost of 1 Focus.',2],
 ['needle','Occult detector','occult','Experimental. Compare a needle reading at two sites for traces of a shared curse.',3],
 ['notebook','Pocket notebook','evidence','Write one observed fact per page. Pair two facts to test a theory.',1],
 ['camera','Bellows camera','photo','Capture a fleeting sign of the Veil. Each photograph spends a plate.',6],
 ['lens','Folding loupe','appraise','Inspect maker’s marks and substitutions that escape the naked eye.',1],
 ['lexicon','Pocket lexicon','language','Compare a written clue against one language agreed with the GM.',1],
 ['lamp','Electric torch','spot','Light a narrow passage. Spend one charge per extended search.',3],
 ['compass','Survey compass','navigate','Establish a bearing. An unexpected turn of the needle can betray a breach.',1],
 ['pendulum','Silver pendulum','spirits','A Medium can use this as a focus for a question about a nearby spirit.',1],
 ['whistle','Signal whistle','lead','Send a prearranged signal through a crowd. Others nearby can hear it too.',1]
 ],
 Equipment:[
 ['coat','Reinforced coat','endurance','A wool coat lined with woven steel. It passes for ordinary street wear.',1,1],
 ['vest','Agency vest','endurance','Agency plates are difficult to hide beneath evening clothes.',1,2],
 ['rope','Coil of rope','climb','Secure a crossing before the group attempts a climb. Mark where the line is anchored.',1],
 ['chalk','Marking chalk','ritual','Mark a threshold, trace a circle or identify a repeating hallway. Four useful sticks.',4],
 ['salt','Sealed salt packets','occult','Show where a disturbance has crossed a doorway. Each line spends one packet.',3],
 ['case','Evidence case','forensics','Protect delicate evidence in transit. List each item and the Agent who handled it.',1],
 ['watch','Stopped pocket watch','etiquette','Show your agency credentials at a branch. Its hands rest at thirteen minutes past twelve.',1]
 ],
}))for(const [k,name,skill,desc,quantity,protection=0] of rows)gear[k]={name,type:'gear',category,system:{skill,desc,quantity,protection,equipped:false}}
stockMedicine(gear,catalog)
for(const [key,g] of Object.entries(gear)){
 const s=g.system
 if(s.protection)g.category='Armor'
 const special=['Artifacts'].includes(g.category)||/experimental|fictional/i.test(s.desc)
 const heavy=['rook','lockgate','keel','quay','tripod','carbine','sport','typewriter','coach','vest','bag','portable','radio','axe','kit','rope'].includes(key)
 s.weight=heavy?key==='tripod'?36:8:g.type==='weapon'||s.protection?2:0.5
 s.favorite=false
 if(g.type==='weapon')Object.assign(s,{malfunction:100,reloadCost:1,maxRange:0,penetration:0})
 g.facts={...g.facts,Skill:catalog[s.skill].name,Weight:s.weight+' lb each',Price:special?'Requisition':('$'+(heavy?32:g.type==='weapon'?14:s.quantity>1?2:5)),Rarity:special?'Rare':heavy?'Uncommon':'Common',Availability:special?'Sealed vault':heavy?'Depot':'Local branch',Clearance:special?'Director':'Agent',Origin:special?'Experimental agency collection':'1932 field issue · fictional prices'}
 if(s.damage)Object.assign(g.facts,{Damage:s.damage,Range:(s.ammo?s.range:s.reach)+' ft',Attacks:s.attacks+' per round',...(s.ammo?{Capacity:s.capacity,Reload:'1 action',Malfunction:'100'}:{})})
 if(midnightArms.some(([id])=>id===key))g.facts.Collection='Midnight issue'
}
for(const [key,r] of Object.entries(relics))gear[key]=relicItem(key,catalog[r.skill].name)
issue(gear,catalog)
const knownNames=new Map(Object.entries(gear).map(([k,g])=>[g.name,k]))
knownNames.set('Revolver cartridges','round')
export function keyFor(item){
 const key=item?.system?.catalogKey||knownNames.get(item?.name)
 return typeof key==='string'&&Object.hasOwn(gear,key)&&gear[key].type===item?.type?key:null
}
export const shelfFor=g=>g.facts.Collection===certified?certified:g.facts.Order?g.facts.Order+' Weapons':g.category
export const equipmentShelves=Object.entries(gear).reduce((groups,[key,g])=>{
 if(key!=='unarmed')(groups[shelfFor(g)]??=[]).push(key)
 return groups
},{})
// A packet can only go to a matching ordinary weapon. Keep the two edits together.
export function reserveTransfer(packet,weapon){
 const data=gear[keyFor(packet)]?.supply
 if(!data||!data.matches.includes(keyFor(weapon))||weapon.system.relic)return null
 const qty=packet.system.quantity,spare=weapon.system.reserve
 if(!Number.isInteger(qty)||qty<=0||!Number.isInteger(spare)||spare<0||spare+data.rounds>9999)return null
 return {quantity:qty-1,reserve:spare+data.rounds,added:data.rounds}
}
export function itemFor(k){
 const g=Object.hasOwn(gear,k)?gear[k]:null
 if(!g||k==='unarmed')return null
 return {name:g.name,type:g.type,img:'',system:{...g.system,catalogKey:k}}
}
export function career(calling){
 const [,,,skills,kit]=paths[calling]
 return {ratings:trainingPlan(skills).ratings,items:kit.map(itemFor)}
}
export const threats=[
 ['Eldritch gods','saint','The Saint','A red presence crowned in thorns answers prayers that no one admits making.','A crimson halo appears around the moon in photographs taken indoors.','Investigate which promise would open the seal. Treat the Saint as a campaign-scale threat.','forbidden'],
 ['Eldritch gods','tide','The Tide Behind the Stars','An intelligence that measures human lives in tides.','Fresh salt appears inside a sealed watch.','Compare tide tables with the hours of disappearance. Break the pattern before the next return.','science'],
 ['Eldritch gods','scribe','The Unwritten Patron','An unseen author that revises the past through contracts.','A signature changes while its owner is asleep.','Recover a witness’s account that predates the first revision.','law'],
 ['Eldritch gods','dawn','The Second Dawn','A false sun that rises inside the memory of a city.','The east-facing windows glow long after sundown.','Locate the first drawing of the second sun and return it to darkness.','history'],
]
export const groupsOfBooks=['Callings','Skills','Abilities','Cases','Weapons','Ammunition','Throwables','Explosives','Armor','Gadgets','Equipment','Tools','Healing items','Consumables','Artifacts','Rituals','Conditions','Eldritch gods','Organizations','Branches','Locations','Lore']
export const index=[]
function add(group,key,name,tag,description,detail,options={}){index.push({group,key,name,tag,description,detail,...options})}
for(const [name,[tag,description,detail,skills,kit,portrait]] of Object.entries(paths)){
 add('Callings',name,name,tag,description,detail,{skills,kit,portrait})
}
for(const [name,[attr,build,sig,desc,passive,weak,level]] of Object.entries(professions)){
 const row=index.find(e=>e.name===name)
 row.facts={Difficulty:level,Characteristics:attr,Specializations:build,Signature:sig+' · '+desc,Passive:passive,Challenge:weak,Advancement:'Mark successful skills and review them after the case. Try specializing in '+catalog[row.skills[0]].name+'.'}
 add('Abilities',name,sig,'Class talent · '+name,desc,'Optional house talent · '+(name==='Enforcer'?'Triggered, once per round':'One action, once per scene')+'. No resource cost. Failure costs the opportunity. Improve the linked skill after a case.',{skills:[talentSkills[name]],facts:{Class:name,Passive:passive,Example:row.detail}})
}
for(const [key,{name,category,system:s}] of Object.entries(gear)){
 if(s.relic){
  const r=relics[key]
  add(category,key,name,r.order+' · '+r.kind,r.lore,r.rule,{relic:r,skills:[s.skill],item:true,facts:gear[key].facts,chapter:12})
  continue
 }
 const entry=gear[key]
 if(entry.brief){
  const f=entry.facts
  const tag=entry.recovery?f.Recovery+' · '+f.Skill:category==='Gadgets'?f.Skill+' · '+(f.Damage==='None'?f.Time:f.Damage):entry.supply?f.Family+' · '+f['Per packet']:s.damage?s.damage+' · '+(s.ammo?s.range+' ft':s.reach+' ft reach'):
   s.protection?f.Defense+' · '+f.Tier+' · '+f.Charges+' charges':f.Type+' · '+(f.Uses?f.Uses+' uses':f.Skill)
  add(category,key,name,tag,entry.brief,entry.rule,{facts:f,skills:[s.skill],item:true,chapter:entry.recovery||category==='Gadgets'?21:12})
  continue
 }
 const tag=s.damage?s.damage+' · '+(s.ammo?s.range+' ft':'5 ft reach'):s.quantity>1?s.quantity+' uses':'Field kit'
 add(category,key,name,tag,s.desc,s.damage?(s.ammo?s.capacity+' loaded · '+s.reserve+' spare · Hard beyond '+s.range+' ft · Extreme beyond '+s.range*2+' ft':'Close range · No ammunition'):'Discuss the outcome with the GM. Record spent uses in Inventory.',{facts:gear[key].facts,skills:[s.skill],item:key!=='unarmed'})
}
for(const [key,p] of Object.entries(powers))add('Abilities',key,p.name,p.cost+' Focus · '+p.distance,p.desc,[p.target,p.duration,p.damage,p.cooldown?p.cooldown+' round cooldown':''].filter(Boolean).join(' · '),{skills:['channel'],power:true,facts:{Activation:'Channeling · Regular',Target:p.target,Range:p.distance,Duration:p.duration,Cooldown:p.cooldown?p.cooldown+(p.cooldown===1?' round':' rounds'):'None',Focus:p.cost,Example:({lantern:'Find out whether something crossed the locked threshold.',mending:'Close a cut on the courier’s hand before the next pursuit.',silence:'Cross a gravel yard while the watchman is listening.',malison:'Curse the assailant in the cracked dressing mirror.',tele:'Slide the guest key across the desk without crossing the ward.',pulse:'Push a pursuer away from the lift doors.',echo:'Read a memory from a passenger’s ticket.',sight:'Trace a second figure in an empty corridor.',ward:'Shield yourself as the window shatters.',bind:'Hold the apparition in the circle while a witness escapes.'})[key]}})
for(const [key,c] of Object.entries(catalog))add('Skills',key,c.name,c.category+' · '+c.base+'%',c.description,'Starting thresholds · '+thresholds(c.base).join(' / ')+' (Regular / Hard / Extreme). Your sheet uses your current rating.',{category:c.category,facts:{Callings:calls.filter(n=>paths[n][3].includes(key)).join(', ')||'All Agents',Kit:Object.values(gear).filter(g=>g.system.skill===key).map(g=>g.name).join(', ')||'No special equipment','On success':skillScenes[key][0],'On failure':skillScenes[key][1],Training:'Optional marks · Mark the first meaningful success per case. At debrief roll above the rating to gain 1d6, up to 99. Clear the mark either way.'}})
for(const [g,k,n,d,tell,lead,skill,portrait] of threats)add(g,k,n,g==='Eldritch gods'?'Campaign threat':'Field signs',d,tell+' '+lead,{skills:[skill],portrait})
for(const b of branches)add('Branches',b.code,b.country,b.region+' · '+b.city,'The '+b.house+' operates behind '+b.front+'.',b.lead+' '+b.clue,{skills:[b.skill],branch:b})
for(const [g,k,n,d,t] of [
 ['Rituals','naming','Return of a name','A witness repeats the forgotten name at the threshold.','Agree a Focus cost with the GM. Test Ritual Knowledge. On failure a second name fades.'],
 ['Rituals','boundary','Salt boundary','Lay a line and name the thing that must stay outside.','On success the next crossing leaves a mark. On failure the mark points inward.'],
 ['Organizations','agency','Ladies & Gentlemen','An international network of Agents investigates breaches of the Veil.','Decide how Agents in your branch recognize one another.'],
 ['Organizations','union','The Last Post','An independent circle of couriers trades letters addressed to the dead.','Bring a sealed reply to arrange a meeting.'],
 ['Organizations','chorus','Choir of Glass','A hostile society bargains with reflections.','Watch for a missing face in a crowd.'],
 ['Locations','inn','Country inn','A small inn stands at the end of a wooded drive. The desk clerk keeps a key for every room but one.','The carriage drive leads to a fountain where footsteps vanish.'],
 ['Locations','depot','Railway station','The last train arrives after the lamps go out.','The ticket desk keeps a second ledger.'],
 ['Lore','veil','The Veil','Memories sometimes linger in the objects left behind.','A Medium can draw a moment out of a keepsake.'],
 ['Lore','chime','The Thirteenth Chime','Sample case · One guest vanished in the time between two strokes of the clock.','Begin with the witness and the register.']
])add(g,k,n,'Archive',d,t)
for(const [kind,d] of Object.entries(designations)){
 const places=zonesOf(kind)
 add('Locations',kind+'-zones',d.title,'Zone register',d.description,d.detail+' '+places.map(z=>z.name).join(' · ')+(kind==='safe'?' · '+elba.note:''),{zoneKind:kind,chapter:20})
}
const effects={Bleeding:'Lose 1 HP at the end of your turn until stabilized.',Unconscious:'You cannot act. An ally must come to your aid.',Dying:'At zero HP, start a three-round rescue countdown.','Major wound':'A single injury equal to half maximum HP rounded up. Seek care.',Recovery:'Make space for rest and a consensual recovery scene.',Illness:'Agree a symptom with the GM. Seek Medicine during a safe rest.',Panic:'Choose a safe direction to flee or a familiar voice to follow.',Fear:'Name what made you afraid after losing Sanity.',Phobia:'Agree on a specific reminder of the incident.',Mania:'Choose a repeated action that helps your Agent feel safe.',Hallucinations:'Ask a witness to verify a troubling detail.','Temporary insanity':'A single loss of 5 or more Sanity can trigger a brief crisis.','Indefinite insanity':'A single loss of at least 10 Sanity can require extended recovery.','Mental breakdown':'At zero Sanity, pause the scene and agree how your Agent leaves danger.',Grappled:'Spend an action and test Strength to escape.',Disarmed:'Spend an action to recover your weapon.',Fatigue:'After a missed rest, agree a penalty on sustained effort.'}
for(const n of new Set([...conditions,...Object.keys(effects)]))add('Conditions',n,n,'Condition',effects[n]||'Agree with the GM how '+n.toLowerCase()+' affects your Agent. Apply one penalty die when its trigger matters.','Record the cause and agree when to review it with the GM.')
const ranks=['I · Trace','II · Disturbance','III · Hostile','IV · Severe','V · Catastrophic','VI · Apocalyptic','Ω · Unfathomable']
const signs=['Sealed sanctuaries at a broken vow','Harbors at the lowest tide','Registry offices during a disputed inheritance','Mirrors facing the sunrise']
index.filter(e=>e.group==='Eldritch gods').forEach((e,j)=>{
 // Keep issued case numbers and branch assignments stable for existing records.
 const i=10+j,b=branches[(i*13+4)%branches.length]
 e.tag='Class '+ranks[6]
 e.facts={Threat:e.tag,Classification:['Eldritch horror','Cosmic entity','Eldritch god','Eldritch god'][j],Designation:'LG–'+(101+i),Report:b.city+' · '+(1902+i)+' · File '+(210+i),Manifestation:signs[j],Exposure:'GM may call for a Sanity check',Response:'Prevent the awakening. Ordinary damage cannot destroy this presence.',
 Symbol:['Thorn ring','Salt spiral','Broken signature','Twin suns'][j],Cult:['Red Votaries','The Drowned Calendar','Ink Brotherhood','Followers of Noon'][j],Relic:['Reliquary of the promise','Brine clock','Unfinished deed','Morning glass'][j],Omen:['Each broken vow opens another seal.','A harbor forgets the shore.','A city vanishes from every birth record.','Night disappears from every mirror.'][j]}
})
fileExhibits(index)
export const bookGroups=Object.fromEntries(groupsOfBooks.map(g=>[g,index.filter(x=>x.group===g)]))

export function talentFor(a){
 if(!recommendations(a).length)return null
 const job=a.system.calling,key=talentSkills[job]
 const entry=bookGroups.Abilities.find(e=>e.key===job)
 return {...entry,skill:key,rating:a.system.skills[key]}
}
