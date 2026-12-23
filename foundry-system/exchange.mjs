import {profile,shells} from './defense.mjs'
import {formOf,loaded,relicOf} from './relics.mjs'
import {ranged} from './ledger.mjs'
// Pure rules shared by the dashboard, the attack preview and chat settlement.
import {clamp,damageOK,resolve,statsFor} from './rules.mjs'

export const moves={
 single:{kind:'shoot',name:'Single shot',help:'One round at normal accuracy.'},
 aimed:{kind:'shoot',name:'Aimed shot',mod:1,help:'Gain a bonus die. Give up movement for this turn.'},
 rapid:{kind:'shoot',name:'Rapid pair',mod:-1,shots:2,help:'Spend two rounds. Roll twice with a penalty die on each shot.'},
 strike:{kind:'fight',name:'Strike',help:'One attack with the selected weapon.'},
 heavy:{kind:'fight',name:'Heavy blow',mod:-1,bonus:3,help:'Take a penalty die for +3 damage on a hit.'},
 grapple:{kind:'fight',name:'Grapple',effect:'Grappled',help:'Hold the target instead of dealing damage. Escape with a Strength check as an action.'},
 disarm:{kind:'fight',name:'Disarm',mod:-1,effect:'Disarmed',help:'Take a penalty die to knock a weapon away. Recover it with an action.'}
}
export const bandNames={near:'In range',far:'Long range',extreme:'Extreme range',out:'Out of range',reach:'Within reach',away:'Out of reach'}
export const percentileLabels=['Failure','Success','Hard success','Extreme success','Critical success']
export const rank=r=>r?.success?Math.max(1,percentileLabels.indexOf(r.label)):0
export const bandFor=(w,feet)=> w.kind==='fight' ? (feet<=w.reach?'reach':'away')
 :feet>(w.maxRange||4*w.range)?'out':feet<=w.range?'near':feet<=2*w.range?'far':feet<=4*w.range?'extreme':'out'
export const weaponFields=(f,txt,flag)=>({
 ...(txt?{category:txt(),damageType:txt('Physical'),ammoType:txt('Standard'),special:txt(),maxRange:f(0,39996),attacks:f(2,12,1),reloadCost:f(1,12,1),penetration:f(0,999),malfunction:f(100,100,1),jammed:flag()}:{}),
 ammo:f(6,999),capacity:f(6,999,1),reserve:f(18,9999),range:f(30,9999,1),reach:f(5,100,1)
})
export function loadout(a){
 const s=a.system,scores=statsFor(a)
 function entry(key,name,skill,data){
  const capacity=data.capacity??6,form=formOf(data)
  const relic=relicOf(data)?{relic:data.relic,relicMode:data.relicMode,relicLoad:data.relicLoad,partnerAmmo:data.partnerAmmo,primaryAmmo:data.ammo}:{}
  return {...relic,id:key,name:form?name+' · '+form.label+(data.relicLoad?' · '+data.relicLoad:''):name,skill,kind:ranged(skill)?'shoot':'fight',damage:data.damage,damageType:data.damageType||'Physical',ammoType:profile(data.relicLoad||data.ammoType),penetration:data.penetration||0,malfunction:data.malfunction||100,jammed:data.jammed||false,attacks:data.attacks||2,maxRange:data.maxRange||4*(data.range||30),
   rating:scores[skill]?.[1]||0,range:data.range??30,reach:data.reach??5,
   capacity,ammo:clamp(loaded(data)??6,0,capacity),reserve:data.reserve??18}
 }
 const list=[entry('main',s.weapon,s.attack,s),...Array.from(a.items??[]).filter(i=>i.type==='weapon'&&i.system.equipped!==false).map(i=>entry(i.id,i.name,i.system.skill,i.system))]
 if(!list.some(w=>w.kind==='fight'&&w.name.toLowerCase()==='unarmed'))list.push(entry('fists','Unarmed','fight',{damage:'1d4'}))
 return list
}
export function reloadCount(w){
 const amount=Math.max(0,Math.min(w.capacity-w.ammo,w.reserve))
 return {amount,ammo:w.ammo+amount,reserve:w.reserve-amount}
}
export function plan(w,config={}){
 if(!w)return {error:'Choose a weapon first.'}
 const ranged=w.kind==='shoot',code=config.move||(ranged?'single':'strike'),m=moves[code]
 if(!m||m.kind!==w.kind)return {error:'Choose a compatible action.'}
 const band=config.band||(ranged?'near':'reach')
 if(!w.rating)return {error:'Choose a valid weapon skill on the sheet.'}
 if(!damageOK(w.damage)&&!m.effect)return {error:'Use damage like 1d6 or 2d6+1.'}
 if(!(ranged?['near','far','extreme']:['reach']).includes(band))return {error:ranged?'Beyond maximum range. Move closer.':'Out of reach. Close the distance first.'}
 const rounds=ranged?(m.shots||1):0
 if(w.jammed)return {error:'Clear the malfunction first.'}
 if(rounds>w.attacks)return {error:'Weapon cannot fire that many rounds per turn.'}
 if(rounds>w.ammo)return {error:w.ammo?'A rapid pair needs two rounds.':'Empty. Reload before firing.'}
 const cover=ranged?clamp(Math.trunc(+config.cover||0),0,2):0
 const edge=clamp(Math.trunc(+config.mod||0),-2,2)
 const mod=clamp((m.mod||0)+edge-cover,-2,2),diff=band==='extreme'?5:band==='far'?2:1
 const ammoType=ranged?profile(w.relicLoad||config.ammoType||w.ammoType):'Standard'
 const shell=shells[ammoType]
 if(shell&&w.skill!=='shotgun')return {error:'Select a shotgun to use these shells.'}
 const damage=shell?(band!=='near'&&shell.far||shell.dice):w.damage
 return {damageType:w.damageType||'Physical',ammoType,loadEffect:shell?.effect||'',
  penetration:w.penetration||0,name:m.name,kind:w.kind,code,skill:w.skill,weapon:w.name,damage:m.effect?'':damage,
  bonus:(m.bonus||0)+(w.db||0),effect:m.effect||'',band,cover,mod,diff,rating:w.rating,target:Math.floor(w.rating/diff),
  count:m.shots||1,rounds,left:w.ammo-rounds}
}
export function checkOutcome(p,values){return {...resolve(p.rating,p.diff,p.mod,values),values}}
export function settle(packet,reply=null){
 const reaction=reply?.action,grade=rank(reply?.result)
 if(reaction==='counter'&&packet.plan.kind!=='fight')throw Error('Only a close attack can be countered.')
 // A successful dodge wins ties. A counter must beat the attack outright.
 const counter=reaction==='counter'&&grade>rank(packet.hits[0])
 const passed=packet.hits.filter(hit=>hit.success&&!counter&&
  !(['block','parry','dodge'].includes(reaction)&&grade>=rank(hit)&&hit.n!==1))
 const damage=counter?reply.damage:passed.reduce((v,h)=>v+h.damage,0)
 const effect=passed.length?packet.plan.effect:''
 const impact=counter?reply:packet.plan
 return {hits:counter?[reply.damage]:passed.map(h=>h.damage||0),damageType:impact.damageType||'Physical',ammoType:profile(impact.ammoType),
  recipient:counter?'source':'target',damage,effect,count:passed.length,
  label:counter?'Counterattack':!passed.length?(packet.hits.some(h=>h.success)?'Dodged':'Miss'):effect|| (passed.length>1?'Two hits':'Hit')}
}
export function resourceChange(system,result,reduction=0){
 const dmg=clamp(+result.damage||0,0,2204)
 const loss=Math.min(system.health.value,Math.max(0,dmg-clamp(Math.trunc(+reduction||0),0,dmg)))
 const effect=['Grappled','Disarmed'].includes(result.effect)?result.effect:''
 const condition=String(system.condition||'').split(',').map(x=>x.trim()).filter(Boolean)
 if(effect&&!condition.includes(effect))condition.push(effect)
 return {loss,hp:system.health.value-loss,condition:condition.join(', ')}
}
