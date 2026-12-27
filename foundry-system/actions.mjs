import {catalog} from './ledger.mjs'
import {gear,talentFor,keyFor,reserveTransfer} from './library.mjs'
import {effect} from './operations.mjs'
import {attack,invokeTestament} from './combat.mjs'
import {actingToken,playCue,talentCue} from './animation.mjs'
import {ID,skills,powers,gifted,powerStatus,resolve,faces,damageOK,clamp,esc,options,warn,input,statsFor,dialogs} from './rules.mjs'
const busy=new Set(),transfers=new Set()
async function supply(a,packet){
 if(transfers.has(a.uuid))return
 transfers.add(a.uuid)
 try{
  if(!packet.system.quantity)return warn('No packets remaining.')
  const matches=Array.from(a.items).filter(w=>reserveTransfer(packet,w))
  if(!matches.length)return warn('Add a compatible weapon to Inventory first. For a signature weapon, edit spare rounds and packet quantity manually.')
  const data=await input('Assign one packet','<p>'+esc(packet.name)+' · '+esc(packet.system.desc)+'</p><label>Weapon in Inventory<select name="weapon">'+options(matches.map(w=>[w.id,w.name+' · '+w.system.reserve+' spare']),matches[0].id)+'</select></label>','Add to reserve')
  if(!data?.weapon||!a.isOwner)return
  const current=a.items.get(packet.id),weapon=a.items.get(data.weapon)
  const delta=reserveTransfer(current,weapon)
  if(!delta)return warn('Check the packet and reserve again.')
  await a.updateEmbeddedDocuments('Item',[{_id:packet.id,'system.quantity':delta.quantity},{_id:weapon.id,'system.reserve':delta.reserve}])
 }finally{transfers.delete(a.uuid)}
}
export class LngPercentile extends foundry.dice.Roll{
 get outcomes(){return faces(this.dice[0].results.map(r=>r.result))}
 _evaluateTotal(){const list=this.outcomes;return list.length?(this.options.penalty?Math.max(...list):Math.min(...list)):0}
 async _evaluate(options){await super._evaluate(options);this._total=this._evaluateTotal();return this}
 _evaluateSync(options){super._evaluateSync(options);this._total=this._evaluateTotal();return this}
 async _prepareChatRenderContext(options={}){
 const ctx=await super._prepareChatRenderContext(options)
 if(!options.isPrivate)ctx.formula='D100 · '+(this.options.penalty?'Penalty':'Bonus')+' · '+this.outcomes.join(' / ')
 return ctx
 }
}
export async function roll(a,key,params={}){
 if(!a?.isOwner)return warn('Select an actor you own.')
 if(params.attack)return attack(a,{id:params.item||'main',quick:params.quick})
 if(busy.has(a.uuid))return warn('Finish the current roll first.')
 busy.add(a.uuid)
 try{
 const s=a.system
 const talent=params.talent?talentFor(a):null
 if(params.talent){
  if(!talent||params.item||params.power)return warn('Choose a talent for this Agent’s calling.')
  key=talent.skill
 }
 if(params.power){
  const state=powerStatus(a,params.power)
  if(!state.ready)return warn(state.reason)
 }
 const item=params.item?a.items.get(params.item):null
 const kit=item?.type==='gear'?gear[keyFor(item)]:null
 const power=params.power?powers[params.power]:item?.type==='power'?{name:item.name,...item.system.toObject()}:null
 if(power&&!gifted(a))return warn('Only Mediums and Entities can channel powers.')
 if(!s.health.value&&key!=='san')return warn('This character is down. Restore HP before acting.')
 let damage=power?.damage||(kit?.rollEffect?.track==='energy damage'?kit.rollEffect.dice:''),cost=power?.cost||0
 const code=params.power||params.item
 if(power){
 key=power.skill||'channel'
 if(s.effects?.['cool'+code])return warn('This ability is cooling down.')
 if(power.healing&&!damageOK(power.healing))return warn('Invalid healing dice.')
 if(power.sanityCost>s.sanity.value)return warn('Insufficient Sanity.')
 }
 const [name,rating]=statsFor(a)[key],title=talent?.name||power?.name||item?.name||name
 if(damage&&!damageOK(damage))return warn('Use a damage formula such as 1d6+2.')
 if(cost>s.focus.value)return warn('Not enough Focus for this power.')
 const targets=Array.from(game.user.targets||[]),target=targets[0]
 const source=targets.length<=1&&(talent||power||kit?.recovery)?actingToken(a):null
 const config=params.quick?params:await input(title+' · '+rating+'%',`<p>${esc(a.name)} · ${esc(name)} ${damage?' · '+esc(damage):''}</p>
 ${target?'<p>Target · '+esc(target.name)+'</p>':''}
 ${talent?'<p>'+esc(talent.description)+'</p><p>'+esc(talent.detail)+'</p>':''}
 ${power?'<p>'+esc(power.desc)+'</p><p>Spend '+cost+' Focus on this attempt.</p>':''}
 <div class="form-group"><label>Difficulty</label><select name="diff"><option value="1">Regular · ${rating}%</option><option value="2">Hard · ${Math.floor(rating/2)}%</option><option value="5">Extreme · ${Math.floor(rating/5)}%</option></select></div>
 <div class="form-group"><label>Bonus / penalty</label><select name="mod">${options([[-2,'2 penalty dice'],[-1,'1 penalty die'],[0,'Normal'],[1,'1 bonus die'],[2,'2 bonus dice']],0)}</select></div>`,'Roll D100')
 if(!config)return
 if(talent&&talentFor(a)?.skill!==key)return warn('Calling changed. Reopen the talent.')
 if(params.power){
  const state=powerStatus(a,params.power)
  if(!state.ready)return warn(state.reason)
 }
 if(power)config.diff=Math.max(+config.diff||1,power.difficulty||1)
 const mod=clamp(Math.trunc(+config.mod||0),-2,2),diff=[1,2,5].includes(+config.diff)?+config.diff:1
 if(cost){if(a.system.focus.value<cost)return warn('Not enough Focus.');await a.update({'system.focus.value':a.system.focus.value-cost})}
 const mode=game.settings.get('core','messageMode')
 const Roll=foundry.dice.Roll,roll=mod?new LngPercentile((2+Math.abs(mod))+'d10',{},{penalty:mod<0}):new Roll('1d100')
 await roll.evaluate({allowInteractive:mode!=='blind'})
 const values=mod?roll.outcomes:[roll.total]
 const r=resolve(rating,diff,mod,values)
 if(power){
  const patch={},loss=(power.sanityCost||0)+(r.n===100?1:0)
  if(loss)patch['system.sanity.value']=Math.max(0,s.sanity.value-loss)
  if(r.n===1&&r.success&&params.power)patch['system.focus.value']=Math.min(s.focus.max,s.focus.value+1)
  if(power.cooldown&&game.combat?.started)patch['system.effects.cool'+code]=effect('Cooldown · '+power.name,power.cooldown)
  if(r.success&&(power.rounds||params.power==='sight'))patch['system.effects.'+code]=effect(power.name,power.rounds||0)
  if(Object.keys(patch).length)await a.update(patch)
  if(r.success&&power.healing){const healing=await new Roll(power.healing).evaluate({allowInteractive:mode!=='blind'});await healing.toMessage({speaker:foundry.documents.ChatMessage.getSpeaker({actor:a}),flavor:'Healing · GM applies'},{messageMode:mode})}
 }
 const speaker=foundry.documents.ChatMessage.getSpeaker({actor:a})
 const recovery=kit?.recovery||(!damage&&kit?.rollEffect)
 const signal=r.n===100?'fumble':!r.success?'failure':r.n===1?'critical':'success'
 const card=`<div class="lng-card lng-signal" data-result="${signal}"><small>${esc(a.name)} · ${esc(name)}</small><h3>${esc(title)}</h3><strong class="${r.success?'pass':'miss'}">${r.n} / ${r.target} · ${r.label}</strong>
 ${mod?'<p>Shared units · '+values.join(' / ')+'</p>':''}
 ${target?'<p>Target · '+esc(target.name)+'</p>':''}${cost?'<p>−'+cost+' Focus</p>':''}
 ${power?'<p>'+esc([!r.success?power.failure:'',r.n===100?power.backlash:r.n===1&&r.success?power.critical:'',power.sanityCost?'Sanity cost '+power.sanityCost:''].filter(Boolean).join(' · '))+'</p>':''}
 ${talent?'<p>'+esc(r.success?talent.description:'The opportunity is spent.')+'</p>':''}
 ${item?.type==='gear'?'<p>'+esc(r.success?(kit?.recovery||kit?.category==='Gadgets'?kit.system.desc:item.system.desc):kit?.facts.Failure||'No effect.')+'</p>':''}
 ${power&&r.success?'<p>'+esc(power.desc)+'</p>':''}
 ${r.success&&damage?'<p>Damage follows. Resolve defenses before applying it.</p>':''}</div>`
 const message=await roll.toMessage({speaker,content:card,flags:{[ID]:{check:{...r,key,values,...(talent?{talent:talent.key}:{})}}}},{messageMode:mode})
 if(r.success&&recovery){
  const gain=await new Roll(recovery.dice).evaluate({allowInteractive:mode!=='blind'})
  r.recovery={...recovery,total:gain.total}
  const label=esc(title)+' · Restore '+gain.total+' '+recovery.track+(target?' · '+esc(target.name):'')
  await gain.toMessage({speaker,flavor:label+' · GM applies up to capacity'},{messageMode:mode})
 }
 if(r.success&&damage){
 const wound=await new Roll(damage).evaluate({allowInteractive:mode!=='blind'})
 await wound.toMessage({speaker,flavor:esc(title)+(kit?.rollEffect?' · Energy damage':' · Damage')+(target?' · '+esc(target.name):'')},{messageMode:mode})
 }
 if(r.success&&source){
  const cue=talent?talentCue(talent.key):params.power||(kit?.recovery?'rescue':power?.healing?'mending':'enchant')
  playCue(cue,source,target,mode,message)
 }
 return r
 }finally{busy.delete(a.uuid)}
}
export async function raw(a,sides=100){
 if(![4,6,8,10,12,20,100].includes(+sides))return
 const r=await new foundry.dice.Roll('1d'+Number(sides)).evaluate({allowInteractive:game.settings.get('core','messageMode')!=='blind'})
 return r.toMessage({speaker:foundry.documents.ChatMessage.getSpeaker(a?{actor:a}:{}),flavor:'Ladies & Gentlemen · D'+sides},{messageMode:game.settings.get('core','messageMode')})
}
export async function adjust(a){
 if(!a?.isOwner)return warn('Select a token you own.')
 const form=await input(a.name+' · Adjust resources',`<div class="form-group"><label>Resource</label><select name="track"><option value="health">Hit points</option><option value="sanity">Sanity</option><option value="focus">Focus</option></select></div><div class="form-group"><label>Change</label><input type="number" name="delta" min="-999" max="999" step="1" value="-1" required></div><p>Use a negative amount for damage or a positive amount to recover.</p>`,'Apply')
 if(!form||!['health','sanity','focus'].includes(form.track)||!Number.isInteger(+form.delta))return
 const t=a.system[form.track]
 await a.update({['system.'+form.track+'.value']:clamp(t.value+Number(form.delta),0,t.max)})
}
export async function useItem(a,id){
 const item=a.items.get(id)
 if(!item||!a.isOwner)return
 if(item.system.relic==='testament')return invokeTestament(a,id)
 if(item.type==='gear'){
 const entry=gear[keyFor(item)]
 if(entry?.supply)return supply(a,item)
 if(entry?.category==='Armor'&&(!item.system.equipped||!entry.activation))return warn('Equip this piece in Inventory to use its passive defense.')
 if(item.system.quantity<1)return warn('No uses remaining.')
 const reusable=['Artifacts','Weapons','Gadgets','Armor'].includes(entry?.category)
 const skill=entry?.activation||(entry?.recovery||entry?.category==='Gadgets'?entry.system.skill:item.system.skill)
 if((reusable||entry?.recovery||entry?.category==='Throwables'||entry?.category==='Explosives')&&catalog[skill]){
  if(transfers.has(a.uuid))return warn('Finish the current item check first.')
  transfers.add(a.uuid)
  try{
   const note=reusable?'Keep this item. Track any use limit with your GM.':'Spend one use on a completed check, even on failure.'
   const details=entry?.recovery||entry?.category==='Gadgets'?entry.system.desc:item.system.desc
   if(!await dialogs().confirm({window:{title:item.name},content:'<p>'+esc(details)+'</p><p>'+esc(catalog[skill].name)+' · 1d100. '+note+'</p>',rejectClose:false}))return
   if(!a.items.get(id)?.system.quantity)return warn('No uses remaining.')
   const result=await roll(a,skill,{item:id})
   if(result&&!reusable)await item.update({'system.quantity':Math.max(0,item.system.quantity-1)})
   return result
  }finally{transfers.delete(a.uuid)}
 }
 if(await dialogs().confirm({window:{title:item.name},content:'<p>'+esc(item.system.desc)+'</p><p>Spend one use?</p>',rejectClose:false}))await item.update({'system.quantity':item.system.quantity-1})
 }else return roll(a,item.system.skill,{item:id,attack:item.type==='weapon'})
}
export async function combatAction(action){
 if(!game.user.isGM||!canvas.ready)return warn('Open a scene as Game Master first.')
 let c=game.combat
 const scene=canvas.scene
 if(c&&c.scene?.id!==scene.id)c=game.combats.find(x=>x.scene?.id===scene.id&&x.active)
 if(action==='join'){
 const tokens=canvas.tokens.controlled.filter(t=>t.actor)
 if(!tokens.length)return warn('Select one or more tokens on the map first.')
 if(!c)c=await foundry.documents.Combat.create({scene:scene.id,active:true})
 const data=tokens.filter(t=>!c.combatants.some(b=>b.tokenId===t.id)).map(t=>({tokenId:t.id,sceneId:scene.id,actorId:t.actor.id,hidden:t.document.hidden}))
 if(data.length)await c.createEmbeddedDocuments('Combatant',data)
 return ui.notifications.info(data.length+' combatants added.')
 }
 if(!c)return warn('Add tokens to combat first.')
 if(action==='start'){
 if(!c.combatants.size)return warn('Add combatants first.')
 await c.rollAll({updateTurn:false})
 if(!c.started)await c.startCombat()
 }else if(action==='next'&&c.started)await c.nextTurn()
 else if(action==='end')await c.endCombat()
}


export async function usePackItem(a,k){
 if(!a?.isOwner)return
 const item=a.items.get(k)
 if(!item)return
 if(item?.type==='weapon')return attack(a,{id:k})
 return useItem(a,k)
}
