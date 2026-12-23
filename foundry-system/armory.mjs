import {stockCabinet} from './field-kit.mjs'
import {tierName,odds,shells,loadName} from './defense.mjs'
// The Blackwood armory. All values are tabletop ratings, never real equipment specifications.
export const certified='Ladies & Gentlemen Certified'
export const ammoFamilies=['Weapon rounds','Tank rounds','Artillery rounds','Rockets']

// [key, name, class, check, damage, range, capacity, spare, weight, field effect, alternate use]
const commissions=[
 ['polestar','Polestar No. 7','Pistol','handgun','1d8+2',40,7,14,2,
  'Its ivory star turns black in a haunted room. A hit can wound a manifested ghost.',
  'Instead of attacking, test Handguns and spend one round. A hidden spirit casts a visible shadow for one round.'],
 ['moonrail','Moonrail express','Rifle','rifle','2d8+1',100,4,8,8,
  'A silver crescent appears in the sight when a spirit crosses the line of fire. The shot can hit a ghost.',
  'Once per scene, test Rifles through the sight to tell which of two identical figures has a heartbeat.'],
 ['scallop','Scallop House twin','Scattergun','shotgun','2d6+2',25,2,6,7,
  'Its report sounds like a tide rolling in. A successful hit breaks a spectral grasp on one ally.',
  'Spend both shells and test Shotguns instead of attacking. A doorway holds back spirits until your next turn.'],
 ['dusksteel','Evening service','Sword','sword','1d10+2',0,0,0,3,
  'A gilt sabre that can parry a ghost’s blade. A struck spirit cannot vanish until your next turn.',
  'Once per scene, test Swords to sever a visible possession tether instead of dealing damage. The host is free for one round.'],
 ['caneveil','The doorman','Sword cane','sword','1d8+2',0,0,0,2,
  'Draw the blade and its shadow stays in the cane. It can strike across the Veil.',
  'Once per scene, test Swords with the cane sheathed. Mark a threshold that rings the next time an unseen guest crosses it.'],
 ['twins','Alibi & Witness','Paired knives','knife','1d6+3',0,0,0,1,
  'One knife cuts flesh, the other cuts an apparition. Resolve the pair as one attack.',
  'Once per scene, test Knives with the blades crossed to hear the last lie spoken in this room. The GM gives one phrase.'],
 ['blackgem','Blackglass','Knife','knife','1d6+2',0,0,0,1,
  'Its onyx hilt catches the reflection of a spirit on a hit. The image lasts until dawn.',
  'Once per scene, touch the hilt to a forgery and test Knives. A success reveals the original maker’s mark.'],
 ['lunarbook','Lunar concordance','Tome','ritual','',0,0,0,3,
  'A name appears in moonlit ink. On a successful Ritual Knowledge check, bind one ghost to its reflection for one round.',
  'Or ask the ghost one question about its death. It must answer truthfully in three words or fewer.'],
 ['daybook','The sunlit register','Tome','exorcism','',0,0,0,4,
  'Names turn to gold as you read. On a successful Exorcism check, drive a spirit out of a willing host for this scene.',
  'Or restore a stolen memory to a willing ally. Choose one lost moment with the GM.'],
 ['meridian','Meridian ring','Throwable','thrown','1d8+2',30,1,0,1,
  'A thrown halo pins a ghost’s shadow on a hit. The ghost cannot move until your next turn.',
  'Instead of damage, pull a loose object back to your hand. Recover the ring after each throw and reset Loaded to 1.'],
 ['secondhand','The borrowed second','Gadget','sleight','',0,0,0,0.5,
  'A hidden dial steals one second from the room. On a successful Sleight of Hand check, move a willing ally 10 ft before danger strikes.',
  'Or freeze a fleeting clue in the glass until dawn. Anyone can inspect it without handling the evidence.'],
 ['raincheck','Rain check','Gadget','block','',0,0,0,2,
  'Open the umbrella as a reaction. A successful Block shields an adjacent ally from one spectral hit.',
  'Or spend an action and test Block to turn falling rain into a screen against supernatural sight for one round.']
]
const mounts=[
 ['valiant','Valiant tank gun','Tank gun','3d10+3',150,'A branch tank carries this turret. A successful hit can break a spectral hull.'],
 ['curfew','Curfew field gun','Artillery','4d8+2',200,'An agency battery hears a bell before every shot. The GM marks a single scene target.'],
 ['comet','Comet projector','Rocket launcher','3d8+2',120,'Mounted on a branch launch, this projector can strike an airborne apparition.']
]
const grenades=[
 ['thunder','Thunderclap grenade','1d8',2,'One sharp report. On a hit, the target loses its next reaction.'],
 ['winter','Winterglass grenade','1d6+1',2,'Rime covers the target’s shadow. On a hit, halve its movement for one round.'],
 ['mourning','Mourning bell grenade','1d6',2,'Each chime strikes through the Veil. A hit reveals an apparition until the end of the next round.'],
 ['spindle','Spindle bolas','1d4',3,'A hit entangles one target in silver thread. It must pass a Strength check to move on its next turn.']
]
// A packet is one inventory use. Only compatible non-relic weapons receive its reserve.
const profiles={hexpress:'HE',apexpress:'AP',buckshot:'Buckshot',slug:'Slug',dragonshot:'DragonsBreath',bastion:'AP',vespershell:'HE',rookrocket:'HE'}
const munitions=[
 ['hexpress',0,'HE · High explosive',4,['rook','sport','carbine','moonrail'],'Use the rifle’s listed damage. Test the HE defense profile for each hit.'],
 ['apexpress',0,'AP · Armor piercing',5,['rook','sport','carbine','moonrail'],'Use the rifle’s listed damage. Test the AP defense profile for each hit.'],
 ['buckshot',0,'Buckshot',4,['lockgate','coach','scallop'],shells.Buckshot.effect],
 ['slug',0,'Slug shot',4,['lockgate','coach','scallop'],shells.Slug.effect],
 ['dragonshot',0,'Dragon’s Breath',3,['lockgate','coach','scallop'],shells.DragonsBreath.effect],
 ['round',0,'Standard · Revolver cartridges',6,['service','heavy'],'Standard issue for the service and heavy revolvers.'],
 ['shell',0,'Box of shells',4,['lockgate','coach','scallop'],'A waxed carton from the canal patrol.'],
 ['silver',0,'Witness rounds',3,['service','heavy','polestar'],'A hit marks a manifested spirit for a scene. No extra damage.'],
 ['pistolbox',0,'Pistol rounds',7,['lark','pocket','polestar'],'The porter counts each packet against a brass token.'],
 ['railbox',0,'Rifle rounds',5,['rook','sport','carbine','moonrail'],'Stamped with the heraldry of the night train.'],
 ['tracer',0,'Phantom tracers',4,['rook','moonrail'],'For one round a struck ghost leaves a gold trail, even through walls.'],
 ['drumbox',0,'Patrol drum',20,['typewriter'],'Reserve rounds for a patrol submachine gun.'],
 ['beltbox',0,'Station belt',30,['tripod'],'A branch support crew signs for each belt.'],
 ['flarebox',0,'Fogbell stars',3,['fogbell'],'The signal burns blue when a spirit passes through it.'],
 ['arrowcase',0,'Field arrows',6,['bow','kingfisher'],'White fletching makes spent arrows easy to find after a scene.'],
 ['bastion',1,'Bastion tank round',1,['valiant'],'An AP round issued for haunted vehicles. Select AP when you fire.'],
 ['aether',1,'Aether tank round',1,['valiant'],'The target cannot phase through solid objects until the next round.'],
 ['rampart',1,'Rampart tank round',1,['valiant'],'Forgo damage on a hit to raise spectral cover for an ally for one round.'],
 ['vespershell',2,'Vesper artillery shell',1,['curfew'],'A successful hit silences one ritual for a round.'],
 ['dawnstar',2,'Dawnstar illumination shell',1,['curfew'],'Replace damage with one scene of spectral daylight over the target.'],
 ['gravefall',2,'Gravefall artillery round',1,['curfew'],'A hit cancels the next spectral reinforcement in this scene.'],
 ['rookrocket',3,'Rook rocket',1,['comet'],'A hit forces a flying ghost to land for a round.'],
 ['signalrocket',3,'Beacon rocket',1,['comet'],'Forgo damage to mark an evacuation route visible through magical fog for the scene.'],
 ['vowrocket',3,'Oathkeeper rocket',1,['comet'],'A struck ward loses its next reaction to an allied spell.']
]
const armor=[
 ['gambit','Gambit waistcoat','Body',1,2,'The lining hides one pocket-sized device. Gain one bonus die to conceal it with Sleight of Hand.'],
 ['glassguard','Watchmaker’s gorget','Neck',1,1,'When a ward breaks within reach, its needle points toward the source until your next turn.'],
 ['courier','Courier’s brigandine','Body',2,9,'Take one penalty die on Swim. A sealed pocket keeps the first paper clue dry through a crossing.'],
 ['belfry','Belfry pauldrons','Arms',2,6,'On a successful Block, resist forced movement this turn. Both hands must be free.'],
 ['aurora','Aurora parasol','Shield',1,2,'Occupies one hand. A successful Wardcraft check shows the direction of the last energy hit that spent a charge.'],
 ['lanternwall','Lantern shield','Shield',2,7,'Occupies one hand. On a successful Block, illuminate the attacker until the end of the round.'],
 ['tux','Ambassador’s dinner jacket','Body',1,2,'Pass for a guest at formal functions. A hidden silk pocket keeps one invitation dry.'],
 ['cuirass','Railwarden cuirass','Body',2,14,'A fitted breastplate from the night train. Take a penalty die on Stealth in a quiet room.'],
 ['greatcoat','Stormwatch greatcoat','Body',2,6,'Waxed wool resists unnatural cold. Ignore the first cold penalty of the scene.'],
 ['watchglass','Watchglass buckler','Shield',1,2,'The glass clouds when a beam strikes it. Wear it on your forearm to leave both hands free.'],
 ['aegis','Veyrus shield','Shield',2,8,'Occupies one hand. Once per scene, Block a spectral strike aimed at an adjacent ally.'],
 ['tinhelm','Station helmet','Head',1,3,'A ward pressed into the brim rings softly when an unseen hand reaches for the wearer.'],
 ['vambrace','Rosewood bracers','Arms',1,2,'On a successful Parry, keep hold of one item that a ghost tries to tear away.'],
 ['veilmask','Mourner’s half mask','Face',1,1,'Reflections show a plain face. Take a penalty die on attempts to be recognized.'],
 ['pall','Night porter’s mantle','Cloak',1,3,'Once per night a willing witness can share the cloak and hide from spirit sight for a round.']
]
const curios=[
 ['gramophone','The last waltz','listen','A silent gramophone repeats the final sentence spoken near a missing person’s keepsake.','A fumble plays the listener’s voice instead.'],
 ['starcage','Cage of lost stars','spirits','A captive star lights the path to a nearby wandering soul.','The soul can follow the same light back.'],
 ['clover','Three promises','locks','A clover key opens a door the bearer once passed through in a dream.','The door shuts after one passage.'],
 ['hourglass','Minute of mercy','divine','Turn the glass and ask what will happen if nobody interferes for the next minute.','The vision breaks as soon as an Agent intervenes.'],
 ['ink','Coroner’s quill','echo','The quill writes a dead witness’s answer to a single written question.','It records what the witness believed, even if mistaken.'],
 ['trainpass','The return ticket','navigate','Recover the route to the last railway platform the bearer stood on, even in a shifting station.','Only those holding hands can follow the route.'],
 ['cameo','Portrait of a stranger','disguise','Borrow the face in this cameo for one conversation.','A mirror still shows your true face.'],
 ['spool','Ariadne’s spool','veil','A gold thread traces one person’s most recent passage between worlds.','The thread fades when the door is named aloud.']
]
const fieldUses={
 Throwables:[
  ['hush','Hush grenade','Grenade','throw',2,'Muffle all sound at one doorway until the start of your next turn.'],
  ['smoke','Velvet smoke grenade','Grenade','throw',2,'Grant one ally partial cover behind a curtain of violet mist for a round.'],
  ['glow','Ghostlight globe','Beacon','throw',3,'Reveal unseen footprints in one room for one round.'],
  ['coin','Decoy sovereign','Decoy','throw',3,'A gold coin calls out in your voice. Divert a listening creature for one action.']
 ],
 Explosives:[
  ['breach','Portcullis charge','Breach','demolition',1,'Open a GM-designated sealed passage. The noise alerts the next room.'],
  ['sunburst','Sunburst charge','Radiant','demolition',2,'Flash daylight through a shadow barrier. It vanishes for one round.'],
  ['rift','Rift breaker','Containment','demolition',1,'Collapse one minor rift for a scene. Anything already through it stays.'],
  ['silence','Choir silencer','Disruption','demolition',1,'Break a single echo ward. Everyone nearby loses their voice for a round.'],
  ['sealcharge','Last train charge','Rescue','demolition',1,'Clear a story obstacle during an evacuation. One stranded group can escape.']
 ]
}
export function issue(gear,catalog){
 function register(key,name,category,skill,brief,rule,weight,kind,extra={},values={},level='Uncommon',price='Requisition'){
  const type=values.damage?'weapon':'gear'
  const system={skill,weight,favorite:false,equipped:type==='weapon',desc:brief+' '+rule,
   ...(type==='weapon'?{category:kind,malfunction:100,reloadCost:1,maxRange:0,penetration:0,reach:5,attacks:1}: {quantity:1,protection:0}),...values}
  const facts={Type:kind,Skill:catalog[skill].name,Weight:weight+' lb each',Rarity:level,Price:price,Availability:price==='Requisition'?'Branch armory':'Local branch',
   ...(type==='weapon'?{Damage:system.damage,Range:system.ammo?system.range+' ft':system.reach+' ft reach',Attacks:system.attacks+' per round',
    ...(system.ammo?{Capacity:system.capacity,Reserve:system.reserve}:{})}:{}),...extra}
  gear[key]={name,type,category,system,facts,brief,rule}
 }
 const stats=(damage,range,ammo,reserve,attacks=1)=>({damage,range:range||30,ammo,reserve,capacity:ammo||1,attacks})
 for(const [key,name,kind,skill,damage,range,capacity,spare,weight,brief,alt] of commissions){
  const rule=damage?alt:alt+' Choose one effect before rolling. Reusable once per scene, even on a failed check.'
  register(key,name,'Weapons',skill,brief,rule,weight,kind,
   {Collection:certified,Clearance:'GM approval',Use:damage?'Attack or alternate use':'One check per scene'},
   damage?{...stats(damage,range,capacity,spare,key==='polestar'?2:1),damageType:'Spectral',special:alt}:{},'Certified')
 }
 for(const [key,name,kind,damage,range,brief] of mounts)
  register(key,name,'Weapons','heavyArms',brief,'Mounted only. Get GM approval and a crew before attacking. Track the load in the scene notes.',0,kind,
   {Mount:'Crew only · vehicle or emplacement',Clearance:'GM approval'},{...stats(damage,range,1,0),equipped:false},'Rare')
 for(const [key,name,damage,count,brief] of grenades)
  register(key,name,'Throwables','thrown',brief,'One throw per turn. A miss still spends one. Use Reload to ready a spare.',1,key==='spindle'?'Bolas':'Grenade',{},
    {...stats(damage,25,1,count-1),maxRange:50},'Uncommon','$12')
 stockCabinet(register,catalog,gear)
 for(const [key,name,slot,protection,weight,brief] of armor)
  register(key,name,'Armor',slot==='Shield'?'block':'endurance',brief,'Wear one item per slot.',weight,slot,
   {Slot:slot},{protection},protection>1?'Rare':'Uncommon',protection>1?'Requisition':'$28')
 for(const [key,name,skill,brief,limit] of curios)
  register(key,name,'Artifacts',skill,brief,'Test '+catalog[skill].name+' once per case. '+limit+' Keep the artifact after use.',1,'Relic',
   {Use:'Once per case',Clearance:'GM approval'},{},'Rare')
 for(const [category,rows] of Object.entries(fieldUses)){
  for(const [key,name,kind,skill,count,brief] of rows)
   register(key,name,category,skill,brief,'Spend one on the attempt. Test '+catalog[skill].name+' for the effect. The GM sets the scene and resolves any consequences.',1,kind,
    {Uses:count,Time:'One action'},{quantity:count},category==='Explosives'?'Rare':'Uncommon')
 }
 const existing={round:2,shell:2,silver:2}
 const basic={hexpress:'Rifle',apexpress:'Rifle',buckshot:'Shotgun',slug:'Shotgun',dragonshot:'Shotgun',round:'Revolver',shell:'Shotgun',silver:'Spectral',pistolbox:'Pistol',railbox:'Rifle',tracer:'Rifle',drumbox:'Submachine gun',beltbox:'Machine gun',flarebox:'Signal',arrowcase:'Bow'}
 for(const [key,i,name,rounds,matches,brief] of munitions){
  const family=ammoFamilies[i],names=matches.map(k=>gear[k].name),skill=key==='silver'?'occult':gear[matches[0]].system.skill
  const unit=key==='arrowcase'?'arrows':rounds===1?'round':'rounds'
  register(key,name,'Ammunition',skill,brief,
   'One packet adds '+rounds+' '+unit+' to one matching reserve. Reload separately. The GM tracks special effects.',[1,12,18,9][i],
   basic[key]||family,{Family:family,'Per packet':rounds+' '+unit,Fits:names.join(', ')},{quantity:existing[key]||1},
   i||key==='silver'||key==='tracer'?'Rare':'Common',i||key==='silver'||key==='tracer'?'Requisition':'$3')
  gear[key].supply={rounds,matches}
  const load=profiles[key]||'Standard',shell=shells[load]
  const g=gear[key]
  Object.assign(g.facts,{Load:loadName(load),Damage:shell? (shell.far?shell.dice+' near · '+shell.far+' beyond':shell.dice):'Weapon dice',Check:'1d100 · '+catalog[skill].name,Requires:'Matching weapon · one round per shot',Defense:odds[load]+'% half damage by default'})
  g.rule='Add '+rounds+' '+unit+' to a matching reserve. Reload, then choose '+loadName(load)+' in Tactical or Weapon properties. On a miss, spend the round without damage.'
  g.system.desc=g.brief+' '+g.rule
 }
 for(const [key,g] of Object.entries(gear)){
  if(g.type!=='weapon')continue
  const compatible=munitions.filter(row=>row[4].includes(key))
  if(compatible.length)g.facts.Ammunition=compatible.map(row=>row[2]).join(', ')
 }
 gear.coat.facts.Slot=gear.vest.facts.Slot='Body'
 for(const [key,g] of Object.entries(gear)){
  const s=g.system
  if(g.category!=='Armor'||!s.protection)continue
  const shield=g.facts.Slot==='Shield'
  s.defenseType=shield?'Shield':'Armor'
  const active={gambit:'sleight',belfry:'block',aurora:'wardcraft',lanternwall:'block',aegis:'block',vambrace:'parry'}[key]
  if(active){
   s.skill=active
   g.activation=active
   g.facts.Skill=catalog[active].name
  }
  Object.assign(g.facts,{Defense:s.defenseType,Tier:tierName(s.protection),Charges:5*s.protection,Requires:'Equip · '+g.facts.Slot,Check:active?'1d100 · '+g.facts.Skill+' for the extra effect':'Passive when equipped'})
  g.brief??=s.desc
  g.rule=g.facts.Tier+' · '+g.facts.Charges+' charges against '+(shield?'energy':'physical')+' hits. Equip to use. Only the highest tier of each defense counts.'
  s.desc=g.brief+' '+g.rule
 }
}
