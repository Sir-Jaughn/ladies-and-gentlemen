import {ammoTypes,loadsFor,loadName,checkFor,defenses,defenseFor,poolName,tierName,defendHits} from './defense.mjs'
import {relicOf,relicRule,formPatch,ammoPatch,loaded} from './relics.mjs'
import {derive,injuries} from './ledger.mjs'
import {ID,esc,clamp,icon,options,warn,dialogs,safe,flag,damageOK,input,statsFor,button as b} from './rules.mjs'
import {LngPercentile,roll as skillRoll} from './actions.mjs'
import {attackCue,playCue} from './animation.mjs'
import {moves,bandNames,bandFor,plan,settle,rank,checkOutcome,resourceChange,loadout,reloadCount} from './exchange.mjs'

const running=new Set()
const cache=new Map()
const preference=()=>ID+'.pace.'+game.world.id+'.'+game.user.id
export const pace=()=>localStorage.getItem(preference())==='quick'?'quick':'tactical'
export function setPace(value){localStorage.setItem(preference(),value==='quick'?'quick':'tactical')}
export function equip(a,kind,id){
 if(loadout(a).some(w=>w.id===id&&w.kind===kind))cache.set(a.uuid+kind,id)
}
export function readyWeapon(a,kind){
 const list=loadout(a).filter(w=>w.kind===kind)
 return list.find(w=>w.id===cache.get(a.uuid+kind))||list[0]
}
const Chat=()=>foundry.documents.ChatMessage
const rollMode=()=>game.settings.get('core','messageMode')
const info=t=>ui.notifications.info(t)
function chooseTarget(a){
 const selected=Array.from(game.user.targets||[])
 if(selected.length>1)return {error:'Target only one token for this attack.'}
 const target=selected[0]
 if(target&&(!target.actor||target.actor.uuid===a.uuid))return {error:'Choose a different target with a character sheet.'}
 if(target?.document?.hidden&&!game.user.isGM)return {error:'Choose a visible target.'}
 const canvas=globalThis.canvas
 let source
 if(canvas?.ready){
  const same=t=>t.actor?.uuid===a.uuid
  const candidates=canvas.tokens.placeables.filter(same)
  source=canvas.tokens.controlled.find(same)||a.token?.object||(candidates.length===1?candidates[0]:null)
 }
 return {target,source}
}
export function rangeFeet(source,target,grid,units){
 if(!source?.center||!target?.center||!grid?.measurePath)return null
 const factor=({ft:1,feet:1,foot:1,m:3.28084,meters:3.28084,metres:3.28084,yd:3,yards:3})[String(units||'').toLowerCase().trim().replace(/\.$/,'')]
 if(!factor)return null
 const d=grid.measurePath([source.center,target.center]).distance*factor
 return Number.isFinite(d)?Math.round(d*100)/100:null
}
function distance(ctx){
 const canvas=globalThis.canvas
 return rangeFeet(ctx.source,ctx.target,canvas?.grid,canvas?.scene?.grid?.units)
}
function refFor(a,token){
 return {actor:a.id,scene:token?.document?.parent?.id||'',token:token?.id||'',name:token?.name||a.name}
}
function getActor(ref){
 if(!ref?.actor)return null
 if(!ref.token)return game.actors.get(ref.actor)
 const token=game.scenes.get(ref.scene)?.tokens?.get(ref.token)
 return token?.actor?.id===ref.actor?token.actor:null
}
function actorDoc(a,w){return w.id==='main'?a:a.items.get(w.id)}
function hasCondition(a,label){return a.system.condition?.split(',').some(t=>t.trim().toLowerCase()===label.toLowerCase())}
const bullets=w=>`<span class="lng-rounds" aria-label="${w.ammo} loaded of ${w.capacity}">${Array.from({length:Math.min(12,w.capacity)},(_,i)=>`<i class="${i<w.ammo?'live':''}"></i>`).join('')}</span>`
function rangeOptions(w,feet){
 const auto=feet==null?'':bandFor(w,feet)
 const pairs=w.kind==='shoot'?[['near','Normal · ≤ '+w.range+' ft'],['far','Hard · ≤ '+w.range*2+' ft'],['extreme','Extreme · ≤ '+w.range*4+' ft']]:[['reach','Within '+w.reach+' ft']]
 if(auto)pairs.unshift(['auto',feet+' ft · '+bandNames[auto]])
 return options(pairs,auto?'auto':pairs[0][0])
}
const labels=[[-2,'2 penalty dice'],[-1,'1 penalty die'],[0,'No modifier'],[1,'1 bonus die'],[2,'2 bonus dice']]
const summary=p=>p.error?`<div class="lng-blocked">${esc(p.error)}</div>`:
 `<div><small>Target</small><b>${p.target}%</b></div><div><small>Dice</small><b>${['−2','−1','Normal','+1','+2'][p.mod+2]}</b></div><div><small>${p.effect?'Effect':'Damage'}</small><b>${esc(p.effect||((p.count>1?'2 × ':'')+p.damage+(p.bonus?' + '+p.bonus:'')))}</b></div>${p.rounds?'<div><small>After</small><b>'+p.left+' left</b></div>':''}`
function choice(w,values,feet){
 const band=values.band==='auto'?bandFor(w,feet):values.band
 return plan(w,{move:values.move,ammoType:values.ammoType,band,cover:Math.max(+values.cover||0,w.cover?1:0),mod:(+values.mod||0)+(w.aim&&values.move!=='aimed'?1:0)})
}
export function attackForm(a,w,ctx,feet){
 const shot=w.kind==='shoot',target=ctx.target
 const list=Object.entries(moves).filter(([,m])=>m.kind===w.kind)
 const first=list[0][0]
 return `<div class="lng lng-attack">
 <div class="lng-duel"><img src="${esc(a.img)}" alt=""><div><small>${esc(a.name)} · ${shot?'Shooting':'Fighting'} ${w.rating}%</small><strong>${esc(w.name)}</strong></div>${icon(shot?'crosshairs':'hand-fist')}<div class="foe"><small>Target</small><strong>${esc(target?.name||'No token')}</strong></div>${target?'<img src="'+esc(target.document.texture?.src||target.actor.img)+'" alt="">':''}</div>
 ${shot?`<div class="lng-clip">${bullets(w)}<span>${w.ammo} / ${w.capacity} loaded</span><span>${w.reserve} in reserve</span></div>`:''}
 ${relicOf(w)?'<p>'+esc(relicOf(w).rule)+'</p>':''}
 <p>${esc(w.damageType)} · Tests ${poolName(defenseFor(w.damageType)).toLowerCase()}${w.relicLoad?' · '+esc(loadName(w.ammoType)):''}</p>
 ${shot&&!w.relicLoad?'<label>Ammunition for this attack<select name="ammoType">'+options(loadsFor(w.skill).map(t=>[t,loadName(t)]),w.ammoType)+'</select></label>':''}
 <div class="lng-options">${list.map(([k,m])=>`<label><input type="radio" name="move" value="${k}" ${k===first?'checked':''}><span>${m.name}</span></label>`).join('')}</div>
 <p class="lng-rule">${moves[first].help}</p>
 <div class="lng-choices"><label>${shot?'Range':'Reach'}<select name="band">${rangeOptions(w,feet)}</select></label>
 ${shot?'<label>Cover<select name="cover"><option value="0">Open</option><option value="1">Partial · −1</option><option value="2">Heavy · −2</option></select></label>':''}
 <label>Other dice<select name="mod">${options(labels,0)}</select></label></div>
 <div class="lng-math">${summary(choice(w,{move:first,band:feet==null?undefined:'auto'},feet))}</div>
 <small class="lng-range-note">${!target?'Untargeted roll. Apply the result manually.':feet==null?'Choose a distance band. The map cannot measure this attack.':'Range uses token centers. Override it for large targets or unusual terrain.'}</small></div>`
}
export function bindForm(root,w,feet){
 const panel=root.querySelector('.lng-attack')
 const preview=()=>{
  const values=Object.fromEntries([...panel.querySelectorAll('select, input:checked')].map(t=>[t.name,t.value]))
  const p=choice(w,values,feet)
  panel.querySelector('.lng-rule').textContent=moves[values.move].help
  panel.querySelector('.lng-math').innerHTML=summary(p)
  const ok=root.querySelector('button[data-action="ok"]')
  if(ok)ok.disabled=!!p.error
 }
 panel.onchange=preview;preview()
}
async function attackDialog(a,w,ctx,feet){
 return dialogs().input({window:{title:w.kind==='shoot'?'Shooting':'Close combat'},position:{width:565},classes:['lng-combat-window'],
  content:attackForm(a,w,ctx,feet),ok:{label:'Roll D100'},modal:true,rejectClose:false,
  render:(_,dialog)=>bindForm(dialog.element,w,feet)})
}
function checkReady(a){
 if(!a?.isOwner)throw Error('Choose an actor you own.')
 if(!a.system.health.value)throw Error('This character is down.')
}
async function oneAtATime(a,fn){
 if(!a?.isOwner)return warn('Select a character you own.')
 if(running.has(a.uuid))return warn('Finish the other combat action first.')
 running.add(a.uuid)
 try{return await fn()}finally{running.delete(a.uuid)}
}
function newRound(){
 const c=game.combat
 return c?.started?c.id+'.'+c.round:''
}
async function diceCheck(p,rolls,mode){
 const roll=p.mod?new LngPercentile((2+Math.abs(p.mod))+'d10',{},{penalty:p.mod<0}):new foundry.dice.Roll('1d100')
 await roll.evaluate({allowInteractive:mode!=='blind'})
 rolls.push(roll)
 return checkOutcome(p,p.mod?roll.outcomes:[roll.total])
}
async function wound(dmg,rolls,mode,bonus=0){
 if(!damageOK(dmg))throw Error('Invalid weapon damage. Use a formula like 1d6+2.')
 const r=await new foundry.dice.Roll(dmg).evaluate({allowInteractive:mode!=='blind'})
 rolls.push(r)
 return Math.max(0,r.total+bonus)
}
async function post(a,token,rolls,mode,content,flags,parent=null){
 const cls=Chat()
 const payload={author:game.user.id,speaker:cls.getSpeaker({actor:a,token:token?.document}),content,flags:{[ID]:flags},rolls:rolls.map(r=>JSON.stringify(r)),sound:rolls.length?CONFIG.sounds.dice:null}
 if(parent){payload.whisper=Array.from(parent.whisper||[],u=>u.id||u);payload.blind=!!parent.blind}
 else cls.applyMode(payload,mode)
 return cls.create(payload)
}
function line(r){
 return `<div class="lng-hit"><strong class="${r.success?'pass':'miss'}">${r.n} / ${r.target} · ${esc(r.label)}</strong>${r.values.length>1?'<small>Rolled '+r.values.join(' / ')+'</small>':''}${r.success&&r.damage!=null?'<span>'+r.damage+' damage</span>':''}</div>`
}
// Use the same dice, message mode and speaker as the action. Never debit
// Sanity or HP automatically for a consequence the table has yet to decide.
async function testRelic(a,s,action,batch,mode,next='',parent=null){
 const rule=relicRule(a,s,action,next)
 if(rule.blocked){warn(rule.blocked);return null}
 if(rule.offer&&!await dialogs().confirm({window:{title:relicOf(s).name+' · Rearm'},content:'<p>'+esc(rule.offer)+'</p>',yes:{label:'Confirm & rearm'},rejectClose:false}))return null
 if(rule.optional){
  const choice=await input('Axe of Anarash','<p>Test Strength to master Anarash.</p><label><input type="checkbox" name="spirit"> The GM also calls for a Sanity check.</label>','Roll')
  if(!choice)return null
  if(choice.spirit)rule.checks.push({key:rule.optional,blocks:false})
 }
 const results=[]
 for(const {key,blocks} of rule.checks){
  const [name,rating]=statsFor(a)[key]
  const check=await diceCheck({rating,mod:0,diff:1},batch,mode)
  results.push({name,blocks,...check})
  if(!check.success&&blocks){
   await post(a,null,batch,mode,'<div class="lng-card lng-exchange"><h3>'+esc(relicOf(s).name)+'</h3>'+relicLines(results)+'<p>Control failed. The action stops.</p></div>',{},parent)
   return null
  }
 }
 return results
}
function relicLines(checks=[]){
 return checks.map(c=>'<small>'+esc(c.name)+' · '+(c.blocks?'Control':'Consequence')+'</small>'+line(c)+
  (!c.success&&!c.blocks?'<p>GM decides the consequence. No automatic loss.</p>':'')).join('')
}
async function recordRelic(a,item,title,checks,rolls,mode,patch={}){
 const old=Object.fromEntries(Object.keys(patch).map(path=>[path,item.system[path.slice(7)]]))
 if(Object.keys(patch).length)await item.update(patch)
 try{
  const result=await post(a,null,rolls,mode,'<div class="lng-card lng-exchange"><small>'+esc(item.name)+'</small><h3>'+esc(title)+'</h3>'+relicLines(checks)+'</div>',{})
  if(!result)throw Error('Relic message was not saved.')
 }catch(error){
  if(Object.keys(patch).length&&Object.keys(patch).every(k=>item.system[k.slice(7)]===patch[k]))await item.update(old)
  throw error
 }
 return true
}
export async function changeForm(a,id){
 return oneAtATime(a,async()=>{
  checkReady(a)
  const item=a.items.get(id),s=item?.system,r=relicOf(s)
  if(!r?.forms)return warn('No alternate form.')
  const original=s.relicMode,loads=r.loads?.split(' · ')
  const data=await input(r.name,'<p>'+esc(r.rule)+'</p><label>Form<select name="formKey">'+
   options(Object.entries(r.forms).map(([k,f])=>[k,[f.label,f.damage,f.note].filter(Boolean).join(' · ')]),original)+'</select></label>'+
   (loads?'<label>Load<select name="load">'+options(loads.map(n=>[n,n]),s.relicLoad)+'</select></label>':''),'Change form')
  if(!data||!Object.hasOwn(r.forms,data.formKey)||loads&&!loads.includes(data.load))return
  if(data.formKey===original&&(!loads||data.load===s.relicLoad))return
  const mode=rollMode(),batch=[]
  const checks=await testRelic(a,s,'switch',batch,mode,data.formKey)
  if(!checks)return
  checkReady(a)
  if(a.items.get(id)!==item||item.system.relicMode!==original)return warn('The relic changed. Choose its form again.')
  const patch=data.formKey===original?{}:formPatch(s,data.formKey)
  if(loads)patch.relicLoad=data.load
  const changes=Object.fromEntries(Object.entries(patch).map(([k,v])=>['system.'+k,v]))
  const label=r.forms[data.formKey].label+(loads?' · '+data.load:'')
  if(checks.length)await recordRelic(a,item,label,checks,batch,mode,changes)
  else{await item.update(changes);info(item.name+' · '+label)}
  if(item.system.equipped)equip(a,r.capacity?'shoot':'fight',id)
  return true
 })
}
export async function invokeTestament(a,id){
 return oneAtATime(a,async()=>{
  checkReady(a)
  const item=a.items.get(id),r=relicOf(item?.system)
  if(!r?.rites||!item.system.quantity)return warn('Testament is unavailable.')
  const data=await input('Testament','<p>'+esc(r.rule)+'</p><label>Rite<select name="rite">'+options(r.rites.map(n=>[n,n]),r.rites[0])+'</select></label>','Invoke')
  if(!data||!r.rites.includes(data.rite))return
  const batch=[],mode=rollMode()
  const checks=await testRelic(a,item.system,'use',batch,mode)
  if(!checks)return
  checkReady(a)
  if(a.items.get(id)!==item||!item.system.quantity)return warn('Testament is unavailable.')
  return recordRelic(a,item,data.rite+' · GM resolves the effect',checks,batch,mode)
 })
}
function attackCard(p){
 const w=p.plan
 return `<div class="lng-card lng-exchange"><small>${esc(p.source.name)} · ${esc(p.target?.name||'No token')}</small><h3>${esc(w.name)}</h3><p>${esc(w.weapon)} · ${esc(w.damageType)}${w.rounds?' · '+esc(loadName(w.ammoType)):''} · ${esc(bandNames[w.band])}${w.cover?' · '+(w.cover===1?'Partial':'Heavy')+' cover':''}</p>
 ${w.loadEffect?'<p>'+esc(w.damage)+' · '+esc(w.loadEffect)+'</p>':''}
 ${relicLines(p.relicChecks)}
 ${p.hits.map(line).join('')}
 ${w.effect&&p.hits.some(h=>h.success)?'<p>On hit · '+esc(w.effect)+'</p>':''}
 ${w.rounds?'<small>'+w.rounds+' spent · '+w.left+' left</small>':''}
 ${w.code==='aimed'?'<small>No movement this turn</small>':''}
 </div>`
}
export async function attack(a,{kind,id,quick=pace()==='quick'}={}){
 return oneAtATime(a,async()=>{
 checkReady(a)
 const w=id?loadout(a).find(t=>t.id===id):kind?readyWeapon(a,kind):loadout(a)[0]
 if(!w)return warn('No weapon ready. Equip a weapon in Inventory.')
 if(hasCondition(a,'Disarmed')&&w.id!=='fists'&&w.name.toLowerCase()!=='unarmed')return warn('Disarmed. Use Unarmed or recover your weapon first.')
 const ctx=chooseTarget(a)
 if(ctx.error)return warn(ctx.error)
 const feet=distance(ctx)
 if(quick&&!ctx.target)return warn('Target a token first, or use Tactical for an untargeted roll.')
 if(quick&&feet==null)return warn('Select your attacker on a measured map or set the distance in Tactical.')
 w.aim=w.kind==='shoot'&&!!a.system.effects?.aim
 w.cover=w.kind==='shoot'&&!!ctx.target?.actor?.system.effects?.cover
 w.db=w.kind==='fight'?derive(a.system,a.items).damageBonus:0
 const form=quick?{band:'auto'}:await attackDialog(a,w,ctx,feet)
 if(!form)return
 if(form.band==='auto'&&feet==null)return warn('Choose a distance band first.')
 const p=choice(w,form,feet)
 if(p.error)return warn(p.error)
 const batch=[],hits=[],mode=rollMode()
 const packet={source:refFor(a,ctx.source),target:ctx.target?refFor(ctx.target.actor,ctx.target):null,round:newRound(),plan:p,hits}
 const verify=()=>{
  checkReady(a)
  const latest=loadout(a).find(t=>t.id===w.id)
  if(latest)Object.assign(latest,{aim:w.aim,cover:w.cover,db:w.db})
  if(JSON.stringify(latest)!==JSON.stringify(w))throw Error('Weapon or skill changed. Choose your attack again.')
  if(ctx.target&&(!getActor(packet.target)||chooseTarget(a).target?.id!==ctx.target.id))throw Error('Your target changed. Choose your attack again.')
  if(form.band==='auto'&&distance(ctx)!==feet)throw Error('Distance changed. Choose your attack again.')
  if(packet.round!==newRound())throw Error('The round changed. Choose your attack again.')
 }
 verify()
 if(w.relic&&!p.effect){
  const checks=await testRelic(a,w,'use',batch,mode)
  if(!checks)return
  packet.relicChecks=checks
  verify()
 }
 for(let i=0;i<p.count;i++){
  const r=await diceCheck(p,batch,mode)
  if(p.rounds&&r.n>=w.malfunction){p.jam=true;r.success=false;r.label='Malfunction'}
  if(r.success&&!p.effect)r.damage=await wound(p.damage,batch,mode,p.bonus+(r.n===1?2:0))
  hits.push(r)
 }
 verify()
 const doc=p.rounds?actorDoc(a,w):null
 const ammo=doc?ammoPatch(doc.system,p.left):null
 const before=doc?ammoPatch(doc.system,w.ammo):null
 if(doc){
  await doc.update({...ammo,...(p.jam?{'system.jammed':true}:{})})
  if(loaded(doc.system)!==p.left)throw Error('Could not record ammunition. Check the weapon sheet.')
 }
 try{
 const result=await post(a,ctx.source,batch,mode,attackCard(packet),{exchange:packet})
 if(!result)throw Error('Attack message was not saved.')
 if(ctx.target&&hits.some(hit=>hit.success))playCue(attackCue(p),ctx.source,ctx.target,mode,result)
 }catch(e){
 if(doc&&Object.entries(ammo).every(([k,v])=>doc.system[k.slice(7)]===v))await doc.update({...before,'system.jammed':false})
 throw e
 }
 if(w.aim)await a.update({'system.effects.-=aim':null})
 equip(a,w.kind,w.id)
 return packet
 })
}
export async function reload(a,id){
 return oneAtATime(a,async()=>{
 checkReady(a)
 const w=id?loadout(a).find(t=>t.id===id):readyWeapon(a,'shoot')
 if(w?.kind!=='shoot')return warn('Choose a firearm to reload.')
 if(w.ammo===w.capacity)return warn('Already fully loaded.')
 const doc=actorDoc(a,w)
 const rule=relicRule(a,w,'reload')
 if(rule.blocked)return warn(rule.blocked)
 if(rule.offer){
  const mode=rollMode(),batch=[]
  const checks=await testRelic(a,w,'reload',batch,mode)
  if(!checks)return
  checkReady(a)
  if(JSON.stringify(loadout(a).find(t=>t.id===w.id))!==JSON.stringify(w))return warn('Weapon changed. Check the magazine and try again.')
  await recordRelic(a,doc,'Rearmed · '+w.capacity+' loaded',checks,batch,mode,{'system.ammo':w.capacity})
  return {amount:w.capacity-w.ammo,ammo:w.capacity,reserve:w.reserve}
 }
 const next=reloadCount(w)
 if(!next.amount)return warn('No ammunition in reserve.')
 await doc.update({...ammoPatch(doc.system,next.ammo),'system.reserve':next.reserve})
 info(w.name+' · '+next.ammo+' loaded, '+next.reserve+' in reserve.')
 return next
 })
}


function reactionFor(msg){
 const actor=getActor(flag(msg,'exchange')?.target)
 if(!actor)return null
 return game.messages.find(m=>{
  const r=flag(m,'reaction')
  return r?.origin===msg.id&&m.isContentVisible&&['dodge','counter','parry','block'].includes(r.action)&&
    (m.author?.isGM||actor.testUserPermission(m.author,'OWNER'))
 })
}
function used(a,packet){
 return packet.round&&flag(a,'reactionRound')===packet.round
}
function canReact(msg,action,a){
 const p=flag(msg,'exchange')
 if(!a?.isOwner||!a.system.health.value||flag(msg,'resolved')||used(a,p)||reactionFor(msg))return false
 if(p.round&&p.round!==newRound())return false
 if(action==='counter')return p.plan.kind==='fight'&&p.hits[0].n!==1
 return (action==='dodge'||p.plan.kind==='fight'&&['block','parry'].includes(action))&&p.hits.some(h=>h.success&&h.n!==1)
}
export async function defend(msg,action){
 if(!msg?.isContentVisible)return
 const p=flag(msg,'exchange')
 if(!p?.target)return
 const a=getActor(p.target)
 return oneAtATime(a,async()=>{
  if(!canReact(msg,action,a))return warn('Reaction unavailable or already spent.')
  const counter=action==='counter',title=counter?'Fight back':action[0].toUpperCase()+action.slice(1)
  const batch=[],mode=msg.blind?'blind':'public'
  const w=hasCondition(a,'Disarmed')?loadout(a).find(t=>t.id==='fists'||t.name.toLowerCase()==='unarmed'):readyWeapon(a,'fight')
  const checks=counter&&w.relic?await testRelic(a,w,'use',batch,mode,'',msg):[]
  if(!checks)return
  const rating=counter?w.rating:a.system.skills[action]
  const check=await diceCheck({rating,diff:1,mod:0},batch,mode)
  const reaction={origin:msg.id,result:check,action,damage:0,damageType:counter?w.damageType:'Physical'}
  if(counter&&rank(check)>rank(p.hits[0]))reaction.damage=await wound(w.damage,batch,mode)
  const outcome=settle(p,reaction)
  const result=outcome.effect||outcome.label+' · '+outcome.damage+' damage'
  const card=`<div class="lng-card lng-exchange"><small>${esc(a.name)} · vs ${esc(p.source.name)}</small><h3>${title}</h3>${counter?'<p>'+esc(w.name)+'</p>':''}${relicLines(checks)}${line(check)}<p>${esc(result)}</p></div>`
  if(!canReact(msg,action,a))return warn('That attack is already resolved.')
  const last=flag(a,'reactionRound')||''
  if(p.round)await a.setFlag(ID,'reactionRound',p.round)
  try{
   const created=await post(a,game.scenes.get(p.target.scene)?.tokens?.get(p.target.token)?.object,batch,mode,card,{reaction},msg)
   if(!created)throw Error('Reaction was not saved.')
  }catch(e){
   if(p.round&&flag(a,'reactionRound')===p.round)await a.setFlag(ID,'reactionRound',last)
   throw e
  }
  return reaction
 })
}
function applied(msg,p){
 return flag(msg,'resolved')||[p.target,p.source].map(ref=>getActor(ref)).filter(Boolean)
  .map(a=>flag(a,'receipts')?.[msg.id]).find(Boolean)
}
function ticket(msg){
 const p=flag(msg,'exchange'),reaction=reactionFor(msg),r=settle(p,reaction?flag(reaction,'reaction'):null)
 const ref=p[r.recipient],actor=getActor(ref)
 return {p,actor,ref,r,response:reaction?.id||''}
}
export async function finishAttack(msg){
 if(!game.user.isGM||!msg?.isContentVisible||!flag(msg,'exchange')?.target)return
 const {p,r,actor:a,ref,response}=ticket(msg)
 if(!a)return warn('This token is no longer available.')
 if(applied(msg,p))return warn('That attack is already settled.')
 return oneAtATime(a,async()=>{
  const before=a.system.health.value,d=derive(a.system,a.items),ward=a.system.effects?.ward
  const k=defenseFor(r.damageType),pool=defenses(a.system,a.items)[k]
  const check=checkFor(r.ammoType,Object.fromEntries(ammoTypes.map(t=>[t,game.settings.get(ID,'half'+t)])))
  const defense=poolName(k)+' · '+tierName(pool.tier)+' · '+pool.left+'/'+pool.max
  const dice='1d'+check.sides
  const preview=pool.left?dice+' per hit · '+check.percent+'% half (2 charges), otherwise full (3).':'No charges. Full damage.'
  const reduction=ward?Math.min(3,r.damage):0
  const form=await dialogs().input({window:{title:'Resolve · '+ref.name},modal:true,rejectClose:false,
   content:`<div class="lng lng-attack"><small>${esc(p.source.name)} · ${esc(p.plan.name)}</small>
   <h3>${esc(r.label)} · ${esc(ref.name)}</h3>
   <p>${response?'Reaction included.':'No reaction recorded.'} ${r.effect?'Mark '+esc(r.effect)+'.':r.damage+' damage against '+before+' HP.'}</p>
   ${r.damage>0?'<p>'+esc(r.damageType)+' · '+loadName(check.type)+' → '+defense+'<br>'+preview+'</p><label>Additional reduction after charges (ward, etc.)<input type="number" min="0" max="'+Number(r.damage)+'" name="reduce" step="1" value="'+reduction+'"></label>':''}</div>`,
   ok:{label:(r.damage>0||r.effect)?'Apply result':'Close exchange'}})
  if(!form)return
  const outcome=await defendHits(r.hits,pool,check,async sides=>
   (await new foundry.dice.Roll('1d'+sides).evaluate({allowInteractive:false})).total)
  const current=ticket(msg)
  if(JSON.stringify(defenses(a.system,a.items)[k])!==JSON.stringify(pool)||a.system.effects?.ward!==ward||current.response!==response||applied(msg,p)||current.actor?.uuid!==a.uuid||a.system.health.value!==before||
    JSON.stringify(current.p)!==JSON.stringify(p)||JSON.stringify(current.r)!==JSON.stringify(r))return warn('The exchange changed. Review it again.')
  const change=resourceChange(a.system,{...r,damage:outcome.loss},form.reduce)
  const details=outcome.results.filter(h=>h.damage).map(h=>h.roll===null?'No charges · '+h.loss+' damage':
   dice+' = '+h.roll+' · '+(h.half?'half':'full')+' · '+h.loss+' damage · −'+h.cost+' charges')
  const record=details.length?' · '+loadName(check.type)+' → '+defense+' → '+outcome.left+' left · '+details.join(' / '):''
  const note=ref.name+' · '+(r.effect||r.label+(change.loss?' · −'+change.loss+' HP':' · No damage'))+(change.loss&&change.hp===0?' · Down':'')+record
  // Save the receipt with the HP change so reopening a stale card cannot apply it twice.
  if(change.loss||r.effect||ward&&r.damage||outcome.spent!==pool.spent){
   const patch={['flags.'+ID+'.receipts.'+msg.id]:note}
   if(outcome.spent!==pool.spent)patch['system.'+k+'Spent']=outcome.spent
   if(ward&&r.damage)patch['system.effects.-=ward']=null
   if(change.loss){patch['system.health.value']=change.hp;patch['system.condition']=injuries(a.system,change.loss,change.hp,d.wound)}
   if(r.effect)patch['system.condition']=change.condition
   const old=Object.keys(flag(a,'receipts')||{})
   for(const key of old.slice(0,Math.max(0,old.length-49)))patch['flags.'+ID+'.receipts.-='+key]=null
   await a.update(patch)
   if(!flag(a,'receipts')?.[msg.id])throw Error('Unable to record that result. Check the token.')
  }
  await msg.setFlag(ID,'resolved',note)
  info(note)
  return change
 })
}
export function chatTools(msg,html){
 if(!msg.isContentVisible)return
 const reply=flag(msg,'reaction'),origin=reply?game.messages.get(reply.origin):msg
 if(!origin?.isContentVisible)return
 const p=flag(origin,'exchange')
 if(!p?.target||!Array.isArray(p.hits)||!p.hits.length||!p.plan)return
 const root=html.querySelector('.lng-exchange')||html.querySelector('.message-content')
 if(!root)return
 root.querySelector('.lng-decide')?.remove()
 const strip=document.createElement('div');strip.className='lng-decide'
 root.append(strip)
 const done=applied(origin,p)
 if(done){strip.textContent='✓ '+done;return}
 const a=getActor(p.target)
 if(!a){strip.textContent='Target unavailable';return}
 const response=reactionFor(origin)
 if(response&&reply&&response.id!==msg.id){strip.textContent='Earlier reaction used';return}
 if(!reply&&response){
  const r=settle(p,flag(response,'reaction'))
  const txt=document.createElement('span');txt.textContent=r.effect||r.label+' · '+r.damage+' damage';strip.append(txt)
 }
 function action(label,fn){
  const el=document.createElement('button');el.type='button';el.textContent=label
  el.onclick=async e=>{e.stopPropagation();el.disabled=true;try{await safe(fn)}finally{el.disabled=false;chatTools(msg,html)}}
  strip.append(el)
 }
 if(!reply&&canReact(origin,'dodge',a))action('Dodge',()=>defend(origin,'dodge'))
 for(const k of ['parry','block'])if(!reply&&canReact(origin,k,a))action(k==='parry'?'Parry':'Block',()=>defend(origin,k))
 if(!reply&&canReact(origin,'counter',a))action('Fight back',()=>defend(origin,'counter'))
 if(game.user.isGM)action('Resolve',()=>finishAttack(origin))
}
export function redrawRelated(msg){
 if(!game.ready||!ui.chat?.updateMessage)return
 const reply=flag(msg,'reaction')
 const other=reply?game.messages.get(reply.origin):flag(msg,'resolved')&&flag(msg,'exchange')?reactionFor(msg):null
 if(other?.isContentVisible)ui.chat.updateMessage(other,{notify:false})
}
function weaponRow(a,kind,quick,feet){
 const items=loadout(a).filter(w=>w.kind===kind),shot=kind==='shoot',w=readyWeapon(a,kind)
 if(!w)return `<div class="lng-arm empty">${b('gear','Add firearm','plus')}</div>`
 const band=feet==null?null:bandFor(w,feet)
 const calc=plan(w,{band:band||undefined})
 const detail=shot?w.ammo+'/'+w.capacity+' · '+w.reserve+' spare':w.damage+' · '+w.reach+' ft'
 const txt=quick&&calc.error?(w.ammo===0&&shot?'Empty':band==='out'||band==='away'?'Too far':'Check'):((shot?'Shoot ':'Fight ')+(calc.target??w.rating)+'%')
 return `<div class="lng-arm"><div>
 <select aria-label="${shot?'Firearm':'Close weapon'}" data-set="${kind}">${options(items.map(t=>[t.id,t.name]),w.id)}</select>
 <small>${esc(detail)}</small></div>
 ${b(kind,txt,shot?'crosshairs':'hand-fist','',quick&&calc.error?'lng-muted':'primary')}
 ${shot?b('reload','Reload','rotate-right','','icon-only'):''}</div>`
}
export function combatPanel(a){
 const quick=pace()==='quick',ctx=chooseTarget(a),feet=distance(ctx)
 const summary=ctx.error|| (ctx.target?ctx.target.name+(feet!=null?' · '+feet+' ft':''):'No target')
 return `<div class="lng-combat"><div class="lng-switch"><div>
 ${b('pace','Quick','bolt','quick',quick?'lit':'') }${b('pace','Tactical','sliders','tactical',quick?'':'lit')}</div>
 <span title="${esc(summary)}">${icon('bullseye')} ${esc(summary)}</span>
 ${b('gear','Gear','suitcase') }${b('adjust','Vitals','heart-pulse')}
 </div><div class="lng-arsenal">${weaponRow(a,'shoot',quick,feet)}${weaponRow(a,'fight',quick,feet)}</div>
 <div class="lng-kit">${b('check','Test Dodge','shield-halved','dodge') }${b('check','First Aid','kit-medical','aid')}${hasCondition(a,'Grappled')?b('break','Escape','link-slash'):''}${hasCondition(a,'Disarmed')?b('recover','Recover','hand'):''}<small>${esc(a.system.condition|| (quick?'Target a token, then roll directly.':'Choose your approach before rolling.'))}</small></div></div>`
}

export async function clearCondition(a,key){
 const condition=key==='break'?'Grappled':'Disarmed'
 if(!a?.isOwner||!hasCondition(a,condition))return
 return oneAtATime(a,async()=>{
  checkReady(a)
  if(key==='break'){
   const check=await skillRoll(a,'str',{quick:true})
   if(!check?.success)return
  }else if(!await dialogs().confirm({window:{title:'Recover weapon'},content:'<p>Spend this action to recover your weapon?</p>',rejectClose:false}))return
  await a.update({'system.condition':a.system.condition.split(',').map(t=>t.trim()).filter(t=>t&&t.toLowerCase()!==condition.toLowerCase()).join(', ')})
  info(key==='break'?'Escaped the grapple.':'Weapon recovered.')
 })
}
