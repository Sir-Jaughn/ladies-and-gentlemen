import {catalog,traits,giftData} from './ledger.mjs'
export const ID='ladies-and-gentlemen',ROOT='systems/'+ID+'/'
export const roles={agent:'Agent',monster:'Monster',entity:'Entity',npc:'NPC'}
export const skills={
 spot:['Spot Hidden',55,'eye'],listen:['Listen',45,'ear-listen'],persuade:['Persuade',40,'comments'],stealth:['Stealth',40,'moon'],occult:['Occult',25,'star'],firearms:['Firearms',45,'crosshairs'],fight:['Fighting',40,'hand-fist'],dodge:['Dodge',35,'shield-halved'],aid:['First Aid',35,'kit-medical'],insight:['Psychology',35,'brain'],research:['Research',45,'book'],locks:['Locksmith',25,'key'],drive:['Drive',40,'car'],survive:['Survival',40,'tree'],will:['Willpower',55,'sun'],channel:['Channeling',55,'wand-magic-sparkles']
}
for(const [k,c] of Object.entries(catalog))skills[k]=[c.name,c.base,skills[k]?.[2]||c.icon]
export const powers={
 tele:{name:'Telekinesis',cost:2,desc:'Lift a loose object up to 25 lb within 30 ft and move it up to 15 ft. On a Hard success, move a willing or unresisting figure one square instead. The GM moves the object or token.'},
 pulse:{name:'Kinetic Pulse',cost:3,damage:'1d6+1',desc:'Strike one visible target within 30 ft. A Hard success also pushes the target back 5 ft.'},
 echo:{name:'Psychometry',cost:1,desc:'Touch a possession. The GM reveals a memory left on it by the last person to use it.'},
 sight:{name:'Spirit Sight',cost:2,desc:'For one scene, sense spirits within 30 ft. The GM reveals one manifestation or trace.'},
 ward:{name:'Veil Ward',cost:2,desc:'Until your next turn, reduce the next hit against you by 3. The ward ends after one hit.'},
 lantern:{name:'Lantern of Salt',cost:1,desc:'Trace a circle of cold light on the floor. The GM describes one supernatural trail that crossed it during this scene. The light cannot identify its maker.'},
 mending:{name:'White Thread',cost:2,desc:'Touch a willing ally who is still standing. The GM restores 2 HP, up to the current maximum. Each wound can benefit only once. This cannot remove a lasting injury.'},
 silence:{name:'Hush of Velvet',cost:2,desc:'Wrap a willing ally in silence until the start of your next turn. Their footsteps and voice cannot be heard. The GM still tests Stealth if a witness can see them.'},
 malison:{name:'Black Glass Hex',cost:3,desc:'Name one visible foe. Unless it passes Willpower, the GM assigns one penalty die to its next attack before your next turn. Multiple hexes never stack.'},
 bind:{name:'Binding Thread',cost:3,desc:'A visible entity within 20 ft cannot move until your next turn unless it succeeds on a Willpower check.'}
}
giftData(powers)
export const gifted=a=>a.type==='entity'||a.type==='agent'&&a.system.calling==='Medium'
export function powerStatus(a,key){
 const p=Object.hasOwn(powers,key)?powers[key]:null
 if(!p||!gifted(a))return {ready:false,reason:'Only Mediums and Entities can channel these powers.'}
 const s=a.system,after=s.focus.value-p.cost
 const reason=!s.health.value?'Down · restore HP':s.effects?.['cool'+key]?'Cooling down':after<0?'Need '+(-after)+' more Focus':''
 return {ready:!reason,reason,after,target:Math.floor(s.skills.channel/(p.difficulty||1))}
}
export function resolve(rating,divisor,modifier,values){
 const target=Math.floor(rating/divisor)
 const n=modifier<0?Math.max(...values):Math.min(...values)
 const success=n<=target
 const label=n===100?'Fumble':!success?'Failure':n===1?'Critical success':n<=Math.floor(rating/5)?'Extreme success':n<=Math.floor(rating/2)?'Hard success':'Success'
 return {n,success,label,target}
}
export function faces(results){
 const ones=results[0]%10
 return results.slice(1).map(t=>10*(t%10)+ones||100)
}
export const damageOK=s=>/^(?:[1-9]|10)d(?:[2-9]|[1-9]\d|100)(?:[+-]\d{1,2})?$/i.test(String(s))
export const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi)
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export const icon=(i)=>`<i class="fa-solid fa-${i}" aria-hidden="true"></i>`
export const button=(cmd,text,i='',arg='',cls='')=>`<button type="button" class="${cls}" data-lng="${cmd}" data-arg="${esc(arg)}" title="${esc(text)}"${cls.includes('icon-only')?' aria-label="'+esc(text)+'"':''}${['tab','page'].includes(cmd)?' aria-pressed="'+cls.includes('active')+'"':''}>${i?icon(i):''}<span>${esc(text)}</span></button>`
export const options=(pairs,value)=>pairs.map(([k,v])=>`<option value="${esc(k)}" ${String(k)===String(value)?'selected':''}>${esc(v)}</option>`).join('')
export const warn=t=>ui.notifications.warn(t)
export const dialogs=()=>foundry.applications.api.DialogV2
export const input=(title,content,label='Confirm')=>dialogs().input({window:{title},content,ok:{label},modal:true,rejectClose:false})
export function flag(doc,key){return doc?.getFlag(ID,key)}
export const safe=async fn=>{try{return await fn()}catch(e){console.error('Ladies & Gentlemen',e);ui.notifications.error(e.message)}}
export function statsFor(a){
 const s=a.system
 return {...Object.fromEntries(Object.entries(skills).map(([k,[label,,i]])=>[k,[label,s.skills[k],i]])),...Object.fromEntries(Object.entries(traits).map(([k,v])=>[k,[v,s[k],'dice-d20']])),san:['Sanity',Math.min(99,s.sanity.value),'brain'],...Object.fromEntries(Object.entries(s.extra||{}).map(([k,v])=>[k,[v.name,v.value,'star']]))}
}
