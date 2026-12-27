import {ID,ROOT,button as b,esc,options,dialogs,safe,warn} from './rules.mjs'
import {designs,frameImage,frameOptions,framePref,frameKey} from './frames.mjs'
import {registerFrames} from './token-frames.mjs'
export const paths=['texture.src','texture.scaleX','texture.scaleY','ring.enabled','width','height','bar1.attribute','bar2.attribute','displayBars','displayName','sight.enabled','sight.range','hidden']
const val=(o,k)=>o?.[k]??k.split('.').reduce((a,n)=>a?.[n],o)
const token=a=>a.isToken?a.token:a.prototypeToken
export const tokenSrc=a=>token(a)?.texture?.src||a.img
const syncOn=a=>a.system.tokenPrefs?.auto!==false
const guard='lngMirror030'
const queues=new Map()
const run=(a,f)=>{
 const p=(queues.get(a.id)||Promise.resolve()).then(()=>safe(f))
 queues.set(a.id,p);return p.finally(()=>{if(queues.get(a.id)===p)queues.delete(a.id)})
}
export async function propagate(a,keys=['texture.src'],source=token(a),include=false){
 if(!a.isOwner||a.isToken||!source)return 0
 const use=keys.filter(k=>paths.includes(k)&&(k!=='hidden'||game.user.isGM))
 const patch=d=>Object.fromEntries(use.flatMap(k=>val(source,k)!==undefined&&val(source,k)!==val(d,k)?[[k,val(source,k)]]:[]))
 let total=0,skipped=0
 const base=patch(a.prototypeToken)
 if(Object.keys(base).length)await a.update(Object.fromEntries(Object.entries(base).map(([k,v])=>['prototypeToken.'+k,v])),{[guard]:true})
 for(const scene of game.scenes){
  const updates=[]
  for(const t of scene.tokens){
   if(t.actorId!==a.id||!t.actorLink&&!include)continue
   const diff=patch(t)
   if(!Object.keys(diff).length)continue
   if(!game.user.isGM&&!t.canUserModify(game.user,'update',diff)){skipped++;continue}
   updates.push({_id:t.id,...diff})
  }
  if(updates.length){try{await scene.updateEmbeddedDocuments('Token',updates,{[guard]:true});total+=updates.length}catch(e){skipped+=updates.length;console.warn(e)}}
 }
 if(game.user.isGM&&use.includes('texture.src'))for(const fight of game.combats||[]){
  const changes=[]
  for(const c of fight.combatants){
   if(c.actorId!==a.id||!c.token?.actorLink&&!include||c.img===tokenSrc(a))continue
   changes.push({_id:c.id,img:tokenSrc(a)})
  }
  if(changes.length)await fight.updateEmbeddedDocuments('Combatant',changes,{[guard]:true})
 }
 if(skipped)warn(skipped+' token(s) require GM synchronization.')
 return total
}
function authorized(a,uid){
 const u=game.users.get(uid)
 return u&&(u.isGM||a.testUserPermission(u,'OWNER'))&&(game.users.activeGM?.id??uid)===game.user.id
}
export function registerSync(){
 registerFrames()
 Hooks.on('preUpdateActor',(a,change,o)=>{
  if(a.isToken||o[guard]||!change.img||!syncOn(a)||a.system.tokenPrefs?.separate||val(change,'prototypeToken.texture.src')!==undefined)return
  foundry.utils.setProperty(change,'prototypeToken.texture.src',change.img)
 })
 Hooks.on('updateActor',(a,change,o,uid)=>{
  if(a.isToken||o[guard]||!syncOn(a)||!authorized(a,uid))return
  const keys=paths.filter(k=>val(change,'prototypeToken.'+k)!==undefined&&(k!=='hidden'||game.users.get(uid)?.isGM))
  if(keys.length)run(a,()=>propagate(a,keys))
 })
 Hooks.on('updateToken',(t,change,o,uid)=>{
  if(o[guard]||!t.actorLink||!t.actor||!syncOn(t.actor)||!authorized(t.actor,uid))return
  if(val(change,'texture.src')!==undefined)run(t.actor,()=>propagate(t.actor,['texture.src'],t))
 })
}
function framed(a){
 const key=frameKey(a),url=frameImage(key)
 return '<span class="lng-square-art" data-frame="'+key+'"><img src="'+esc(tokenSrc(a))+'" alt="Token">'+(url?'<img src="'+url+'" class="lng-plate" alt="">':'')+'</span>'
}
export function tokenPage(a){
 const s=a.system,t=token(a)||{},prefs=s.tokenPrefs||{}
 const select=(k,label,list,value)=>'<label>'+label+'<select data-prop="'+k+'">'+options(list,value)+'</select></label>'
 const number=(k,title,v,min,max,step=1)=>'<label>'+title+'<input type="number" data-prop="'+k+'" value="'+Number(v)+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
 const bool=(k,label,value)=>'<label class="lng-flag"><input type="checkbox" data-prop="'+k+'" '+(value?'checked':'')+'>'+label+'</label>'
 const bars=[['','None'],['health','Health'],['sanity','Sanity'],['focus','Focus']]
 const modes=Object.entries(CONST.TOKEN_DISPLAY_MODES||{}).map(([k,v])=>[v,k.replaceAll('_',' ').toLowerCase()])
 return '<div class="lng-token"><div><img src="'+esc(a.img)+'" alt="Character portrait">'+b('portrait','Change portrait','image')+'</div><div>'+framed(a)+b('token','Change token','chess-pawn')+'</div><div>'+b('art','Use portrait as token')+b('preview','Preview token')+b('resetToken','Reset appearance')+'</div></div>'+
 select('frame','Square border · '+(designs[frameKey(a)]?.[0]||'Off'),frameOptions,framePref(prefs.frame))+
 (t.ring?.enabled?'<small>Foundry’s dynamic ring is active. Turn it off to display the square border.</small>'+b('square','Turn off dynamic ring'):'')+
 (a.isToken?'<p>Independent instance. Changes stay on this scene.</p>':bool('auto','Automatically synchronize linked tokens',syncOn(a))+bool('separate','Keep token art when changing portrait',prefs.separate))+
 '<div class="lng-two">'+number('width','Width',t.width??1,.5,20,.5)+number('height','Height',t.height??1,.5,20,.5)+number('texture.scaleX','Scale',Math.abs(t.texture?.scaleX??1),.2,3,.05)+number('sight.range','Vision range',t.sight?.range??0,0,10000)+select('bar1.attribute','First bar',bars,t.bar1?.attribute||'')+select('bar2.attribute','Second bar',bars,t.bar2?.attribute||'')+select('displayBars','Show bars',modes,t.displayBars)+select('displayName','Show name',modes,t.displayName)+bool('sight.enabled','Enable vision',t.sight?.enabled)+(game.user.isGM?bool('hidden','Hidden',t.hidden):'')+'</div>'+
 (a.isToken?'':'<div class="lng-row">'+b('sync','Sync linked tokens','rotate')+(game.user.isGM?b('syncAll','Include independent copies'):'')+'</div>')
}
async function set(a,p){
 if(a.isToken)return a.token.update(p)
 return a.update(Object.fromEntries(Object.entries(p).map(([k,v])=>['prototypeToken.'+k,v])))
}
export async function tokenAction(a,cmd){
 if(!a.isOwner)return
 if(cmd==='art')return set(a,{'texture.src':a.img})
 if(cmd==='square')return set(a,{'ring.enabled':false})
 if(cmd==='preview')return dialogs().wait({window:{title:a.name},content:'<div class="lng-square-dialog">'+framed(a)+'</div>',buttons:[{action:'ok',label:'Close'}]})
 if(cmd==='sync'||cmd==='syncAll'){
  const include=cmd==='syncAll'
  if(include&&(!game.user.isGM||!await dialogs().confirm({window:{title:'Synchronize independent tokens?'},content:'<p>Replace appearance, bars, vision and visibility on all copies of this actor, including unlinked ones?</p>'})))return
  return run(a,async()=>ui.notifications.info((await propagate(a,paths,token(a),include))+' tokens synchronized.'))
 }
 if(cmd==='resetToken')return set(a,{'texture.src':ROOT+'assets/token-'+({agent:0,monster:5,entity:4,npc:6}[a.type])+'.png',width:1,height:1,'texture.scaleX':1,'texture.scaleY':1,'ring.enabled':false})
 const Picker=foundry.applications.apps.FilePicker.implementation
 return new Picker({type:'image',current:cmd==='portrait'?a.img:tokenSrc(a),callback:src=>safe(()=>cmd==='portrait'?a.update({img:src}):set(a,{'texture.src':src}))}).browse()
}
export async function prop(a,target){
 if(!a.isOwner||!target.checkValidity())return target.reportValidity()
 const k=target.dataset.prop,v=target.type==='checkbox'?target.checked:target.value
 if(k==='frame')return a.update({'system.tokenPrefs.frame':framePref(v)})
 if(k==='auto'||k==='separate')return a.update({['system.tokenPrefs.'+k]:v})
 if(!paths.includes(k)||k==='hidden'&&!game.user.isGM)return
 return set(a,{[k]:k.startsWith('bar')?v||null:k==='sight.enabled'||k==='hidden'?v:+v,...(k==='texture.scaleX'?{'texture.scaleY':+v}:{})})
}

