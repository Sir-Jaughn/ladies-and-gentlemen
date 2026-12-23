// Requisitions and clinical supplies are shared by both catalogues and Foundry checks.
export const treatments=[
 // ID, item, skill, uses, track, recovery die, requirement, successful effect
 ['wrap','Bandage roll','aid',4,'HP','1d2','Within reach of a bleeding patient','Stabilize the patient.'],
 ['firstkit','First aid kit','aid',4,'HP','1d4','Within reach of a fresh wound','Stabilize the patient.'],
 ['clean','Antiseptic tin','medicine',3,'HP','1d2','A safe rest and an untreated wound','Ignore the contamination penalty until the next rest.'],
 ['sedative','Dreamless vial','medicine',1,'Sanity','1d3','A willing patient in a quiet room','Suppress Panic for the scene. The patient loses their next action.'],
 ['stim','Spark lozenge','endurance',2,'Focus','1d2','A conscious Agent with missing Focus','Take one penalty die on the first physical check next scene.'],
 ['blessing','Blessed compress','ritual',2,'Sanity','1d4','A willing subject and time for a ritual','With GM approval clear one supernatural mark. The Veil notices the caster.'],
 ['dew','Dawn tincture','medium',1,'Focus','1d4','A safe rest after channeling','Dream of the last person who held the bottle.'],
 ['dressing','Field dressing','aid',3,'HP','1d4','A fresh wound within reach','Stabilize the patient.'],
 ['splint','Folding splint','aid',1,'HP','1d3','A limb injury and a quiet minute','Support the limb for travel until the next rest.'],
 ['bag','Physician’s bag','medicine',4,'HP','1d6+1','A safe night with the patient','Clear one Major wound.'],
 ['tonic','Warm restorative','endurance',2,'HP','1d3','A safe rest after exhaustion','Ignore one fatigue penalty for the next scene.'],
 ['journal','Grounding cards','insight',3,'Sanity','1d4','A willing patient during a recovery scene','Ask the patient to name a place where they feel safe.'],
 ['blanket','Wool rescue blanket','survive',1,'HP','1d2','Shelter after exposure to cold','Ignore cold penalties until the scene ends.'],
 ['porterkit','Porter’s emergency roll','triage',2,'HP','1d6','A patient at zero HP within reach','Stabilize the patient. A Major wound still needs Medicine.'],
 ['vesperkit','Vesper salts','wardcraft',2,'Focus','1d3+1','A willing Medium after a broken ward','The patient can hear the last word spoken inside the ward.']
]

const gadgets=[
 // Every device has an activation check, target, effect and a limit.
 ['pinlens','Lapel camera','surveillance','A subject within 30 ft','Capture a single detail that can be examined later.','The shutter alerts the subject.'],
 ['whisper','Whisper receiver','signals','One occupied room on the other side of a wall','Hear a single sentence clearly through the static.','The other room hears a brief whistle.'],
 ['chime','Chime cufflinks','instrument','An ally wearing the partner cufflink within 60 ft','Signal the ally silently. Their next Listen check this round gains one bonus die.','Both links chime aloud.'],
 ['glasspen','Glass nib','forensics','One document and a clear writing surface','Expose covered ink until the page next changes hands.','A blue smudge marks the copy.'],
 ['nightline','Midnight watch','wardcraft','A doorway within reach','For one scene, the watch stops if someone crosses the threshold unseen.','The hands spin until the next scene.'],
 ['silkreel','Silk reel','sleight','A loose object of 2 lb or less within 15 ft','Draw the object into your palm without crossing the room.','Drop it where it lies. Nearby witnesses may notice.'],
 ['proofcase','Tailor’s repair case','armorer','Damaged, equipped armor during a safe rest','Recover 1d3 spent armor charges, up to capacity.','The lining needs a full rest before another attempt.'],
 ['prism','Dawn prism','instrument','A visible target within 20 ft','Deal 1d4 energy damage. The target casts a distinct shadow for one round.','The flash reveals your position.']
]
export function stockCabinet(register,catalog,gear){
 for(const [key,name,skill,needs,effect,miss] of gadgets){
  const damage=key==='prism'?'1d4':'',repair=key==='proofcase'?'1d3':''
  const time=repair?'Safe rest':'One action'
  const check=catalog[skill].name+' · 1d100'
  const limit=repair?'Once per rest':'Once per scene'
  const rule=check+'. Requires '+needs.charAt(0).toLowerCase()+needs.slice(1)+'. '+limit+'. On failure, '+miss.charAt(0).toLowerCase()+miss.slice(1)
  register(key,name,'Gadgets',skill,effect,rule,repair?3:1,'Field device',
   {Check:check,Requires:needs,Time:time,Limit:limit,Damage:damage?damage+' energy':'None',Effect:effect,Failure:miss},{quantity:1},'Rare')
  if(repair||damage)gear[key].rollEffect={dice:repair||damage,track:repair?'armor charges':'energy damage'}
 }
}
export function stockMedicine(gear,catalog){
 for(const [key,name,skill,quantity,track,dice,needs,effect] of treatments){
  const check=catalog[skill].name+' · 1d100'
  const time=['clean','sedative','blessing','dew','splint','bag','tonic','journal','blanket','vesperkit'].includes(key)?'Recovery scene':'One action'
  const limit='Once per wound or episode. Spend a use on each completed attempt.'
  const brief='Restore '+dice+' '+track+' on success. '+effect
  const rule=check+'. '+needs+'. '+limit+' On failure, no recovery.'
  const system={skill,quantity,healing:dice,desc:brief+' '+rule,equipped:false,protection:0}
  gear[key]={name,type:'gear',category:'Healing items',system,brief,rule,recovery:{track,dice},facts:{Check:check,Requires:needs,Recovery:dice+' '+track,[track]:dice,Effect:effect,Time:time,Uses:quantity,Limit:limit,Failure:'Spend one use. No recovery.'}}
 }
}
