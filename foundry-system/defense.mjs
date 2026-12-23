// Shared by the ledger exercises, both dossier editors and the GM's resolution.
export const odds=Object.freeze({Standard:50,HE:65,AP:25,Buckshot:50,Slug:35,DragonsBreath:60})
export const ammoTypes=Object.keys(odds)
export const loadName=k=>k==='DragonsBreath'?'Dragon’s Breath':k
export const shells={
 Buckshot:{dice:'2d6',far:'1d6',effect:'Use 2d6 in normal range, then 1d6 at long or extreme range.'},
 Slug:{dice:'1d10+2',effect:'One hit on one target. Keep the same damage die across all range bands.'},
 DragonsBreath:{dice:'1d8',effect:'On a hit, ghostfire outlines the target until the end of the next round. No ongoing damage.'}
}
export const loadsFor=skill=>ammoTypes.filter(k=>skill==='shotgun'||!Object.hasOwn(shells,k))
export const tierName=t=>['None','Tier I','Tier II'][t]
export const poolName=k=>k==='shield'?'Shield':'Armor'
export const pools=['armor','shield']
export function profile(load){
 switch(String(load||'').trim().toUpperCase()){
  case 'BUCKSHOT':case 'BUCK SHOT':return 'Buckshot'
  case 'SLUG':case 'SLUG SHOT':return 'Slug'
  case 'DRAGON’S BREATH':case "DRAGON'S BREATH":case 'DRAGONS BREATH':case 'DRAGONSBREATH':return 'DragonsBreath'
  case 'HE':case 'HESH':return 'HE'
  case 'AP':case 'APFSD':case 'APFSDS':case 'HEAT':return 'AP'
  default:return 'Standard'
 }
}
export const defenseFor=type=>/^energy$/i.test(String(type||'').trim())?'shield':'armor'
export function gearPool(item){
 const s=item?.system
 if(item?.type!=='gear'||!(s?.protection>0))return null
 return s.defenseType==='Shield'||(!s.defenseType&&(s.catalogKey==='aegis'||s.catalogKey==='watchglass'||item.name==='Veyrus shield'))?'shield':'armor'
}
export function defenses(s,items=[]){
 const tier={armor:0,shield:0}
 for(const item of items){
  const k=gearPool(item)
  if(k&&item.system.equipped&&item.system.quantity!==0)
   tier[k]=Math.max(tier[k],item.system.protection>=2?2:1)
 }
 return Object.fromEntries(pools.map(k=>{
  const max=tier[k]*5,spent=Math.max(0,Math.min(10,Math.trunc(s[k+'Spent']||0)))
  return [k,{tier:tier[k],max,spent,left:Math.max(0,max-spent)}]
 }))
}
export function checkFor(ammo,chances=odds){
 const type=profile(ammo),configured=chances[type]
 const percent=Number.isInteger(configured)&&configured>=0&&configured<=100?configured:odds[type]
 const sides=percent===50?2:100
 return {type,percent,sides,threshold:sides===2?1:percent}
}
// Damage is a whole number. A fraction of a point of damage rounds up.
// Resolve each landed hit separately, even on a rapid pair.
export function hitResult(damage,left,check,roll){
 if(!Number.isInteger(damage)||damage<0||!Number.isInteger(left)||left<0||left>10)throw Error('Invalid damage or charge count.')
 const active=damage>0&&left>0
 if(active&&(!Number.isInteger(roll)||roll<1||roll>check.sides))throw Error('Check the defense die.')
 const half=active&&roll<=check.threshold,cost=active?Math.min(left,half?2:3):0
 return {damage,roll:active?roll:null,half,cost,left:left-cost,loss:half?Math.ceil(damage/2):damage}
}
export async function defendHits(hits,pool,check,die){
 let left=pool.left,loss=0
 const results=[]
 for(const damage of hits){
  const roll=damage>0&&left?await die(check.sides):null
  const result=hitResult(damage,left,check,roll)
  left=result.left
  results.push(result)
  loss+=result.loss
 }
 return {results,loss,left,spent:pool.spent+pool.left-left}
}
