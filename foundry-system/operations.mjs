import {ID,ROOT,clamp,warn,dialogs,esc,input,resolve} from './rules.mjs'
import {conditions,character,download,derive,fmt,trackNames,trauma} from './ledger.mjs'
import {tokenSrc} from './tokens.mjs'
const ch=()=>foundry.documents.ChatMessage
export const now=()=>game.combat?.started?game.combat.round:0
const current=()=>game.combat?.started?game.combat.id:''
export const effect=(name,length)=>({name,combat:current(),expires:now()&&length?now()+length:0})
export async function tickEffects(c,ch){
 if(!game.users.activeGM?.isSelf&&game.users.activeGM?.id!==game.user.id||!('round' in ch||'active' in ch))return
 for(const a of new Set(Array.from(c.combatants,b=>b.actor).filter(Boolean))){
  const update={}
  for(const [id,e] of Object.entries(a.system.effects||{}))if(e.combat===c.id&&e.expires&&c.round>=e.expires)update['system.effects.-='+id]=null
  if(Object.keys(update).length)await a.update(update)
 }
}
function historyFor(a){return game.journal.find(j=>j.getFlag(ID,'dossier')===a.uuid)}
export async function confidential(a,open=true){
 if(!a.isOwner)return
 let doc=historyFor(a)
 if(!doc){
  if(!game.user.isGM)return warn('Ask the GM to open the confidential file once to provision access.')
  doc=await foundry.documents.JournalEntry.create({name:'Restricted · '+a.name,ownership:{default:0,...Object.fromEntries(game.users.filter(u=>!u.isGM&&a.testUserPermission(u,'OWNER')).map(u=>[u.id,3]))},flags:{[ID]:{dossier:a.uuid}},pages:[{name:'Personal secrets',type:'text',text:{content:'<p>Private notes for the Agent and GM.</p>'}}]})
 }
 if(game.user.isGM){
 const allowed={default:0,...Object.fromEntries(game.users.filter(u=>!u.isGM&&a.testUserPermission(u,'OWNER')).map(u=>[u.id,3]))}
 const change=Object.fromEntries(Object.keys(doc.ownership||{}).filter(id=>!(id in allowed)).map(id=>['ownership.-='+id,null]))
 if(Object.keys(change).length||Object.keys(allowed).some(k=>doc.ownership?.[k]!==allowed[k]))await doc.update({...change,...Object.fromEntries(Object.entries(allowed).map(([id,val])=>['ownership.'+id,val]))})
 }
 if(open)doc.sheet.render({force:true})
 return doc
}
export async function accessChanged(a,change){
 if('ownership' in change&&game.users.activeGM?.id===game.user.id&&historyFor(a))await confidential(a,false)
}
export async function psyche(a,group=false,recover=false){
 if(!game.user.isGM)return warn('GM control required.')
 const people=group?[...new Set(canvas.tokens.controlled.map(t=>t.actor).filter(Boolean))]:[a]
 if(!people.length)return warn('Select the tokens to test.')
 const choices=['',...conditions].map(c=>'<option value="'+c+'">'+(c||'Use loss thresholds')+'</option>').join('')
 const response=await input((recover?'Recovery':'Sanity')+' · '+people.map(x=>x.name).join(', '),'<label>'+(recover?'Restore':'Loss on success')+'<input type="number" name="pass" min="0" max="99" value="'+(recover?1:0)+'"></label>'+(recover?'':'<label>Loss on failure<input type="number" name="loss" min="0" max="99" value="5"></label><label>Consequence<select name="state">'+choices+'</select></label>')+'<label>Event<input name="event" maxlength="180"></label>','Record')
 if(!response)return
 for(const actor of people){
  const file=await confidential(actor,false)
  if(!file)continue
  const san=actor.system.sanity
  const die=recover?null:await new foundry.dice.Roll('1d100').evaluate()
  const result=recover?null:resolve(Math.min(99,san.value),1,0,[die.total])
  const loss=recover?-Number(response.pass):Number(result.success?response.pass:response.loss)
  const out=trauma(san.value,loss,recover?'Recovery':!result.success?response.state:'')
  const val=clamp(out.value,0,san.max),summary=[die?die.total+' · '+result.label:'Recovery',san.value+' → '+val,out.condition,response.event].filter(Boolean).join(' · ')
  await file.createEmbeddedDocuments('JournalEntryPage',[{name:new Date().toLocaleString(),type:'text',text:{content:'<p>'+esc(summary)+'</p>'}}])
  await actor.update({'system.sanity.value':val})
  if(die)await die.toMessage({speaker:ch().getSpeaker({actor}),flavor:esc(summary),whisper:game.users.filter(u=>u.isGM||actor.testUserPermission(u,'OWNER')).map(u=>u.id)})
 }
}
export async function tactical(a,key){
 const s=a.system,live=new Set(s.condition.split(',').map(x=>x.trim()).filter(Boolean))
 if(key==='end'){
  if(!game.combat?.started||(!game.user.isGM||game.combat.combatant.actor?.uuid!==a.uuid))return warn('The GM ends the active combatant’s turn.')
  return game.combat.nextTurn()
 }
 if(key==='cover'||key==='aim')return a.update({['system.effects.'+key]:effect(key==='cover'?'In cover':'Aiming',1)})
 if(key==='retreat')return ch().create({speaker:ch().getSpeaker({actor:a}),content:esc(a.name)+' retreats up to '+derive(s,a.items).speed+' ft. Move the token.'})
 if(key==='stabilize'||key==='bleed'){
  if(!game.user.isGM)return warn('GM control required.')
  if(key==='bleed'){
   if(!live.has('Bleeding'))return warn('This actor is not bleeding.')
   const hp=Math.max(0,s.health.value-1)
   if(!hp){live.add('Unconscious');live.add('Dying')}
   return a.update({'system.health.value':hp,'system.condition':[...live].join(', ')})
  }
  live.delete('Dying');live.delete('Bleeding');live.add('Stabilized')
  return a.update({'system.condition':[...live].join(', ')})
 }
}
export function archive(a){
 const s=a.system.toObject()
 return character({format:fmt,schema:1,uid:s.recordID||a.id,type:a.type,name:a.name,img:a.img,token:tokenSrc(a),system:s,items:Array.from(a.items,i=>({type:i.type,img:i.img,system:i.system.toObject(),name:i.name}))})
}
async function embedded(src){
 if(!src||src.startsWith(ROOT)||src.startsWith('icons/')||src.startsWith('data:'))return src
 if(!/^(worlds|modules|assets|uploads)\//.test(src))return src
 try{const r=await fetch(src),d=await r.blob()
 if(!r.ok||d.size>1400000||!/^image\/(png|jpeg|webp|gif)$/.test(d.type))throw Error()
 return await new Promise((ok,bad)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=bad;f.readAsDataURL(d)})
 }catch{warn('Artwork kept as a path. Copy the source file for other devices.');return src}
}
async function saveArt(src,c,i){
 if(!src?.startsWith('data:'))return src
 const blob=await(await fetch(src)).blob()
 const f=new File([blob],'lng-'+c.uid+'-'+i+'-'+Date.now()+'.'+blob.type.split('/')[1],{type:blob.type})
 const resp=await foundry.applications.apps.FilePicker.implementation.upload('data','worlds/'+game.world.id,f,{},{notify:false})
 if(!resp?.path)throw Error('Cannot store artwork. Ask the GM to perform this import.')
 return resp.path
}
async function portable(a){
 const c=archive(a)
 c.img=await embedded(c.img);c.token=await embedded(c.token)
 return c
}
export async function transfer(a,save){
 if(!a.isOwner||a.isToken)return warn('Use an owned world Actor for transfers.')
 if(save){const c=await portable(a);return download(c,c.name)}
 const file=document.createElement('input');file.type='file';file.accept='.json'
 file.onchange=async()=>{try{
 const src=file.files[0];if(!src||src.size>6000000)throw Error('Choose a character JSON below 6 MB.')
 await applyDossier(a,JSON.parse(await src.text()))
 }catch(e){ui.notifications.error(e.message)}}
 file.click()
}
// Stage the new inventory before touching the Actor or its existing Items.
// A hook can veto individual item creates, or the entire Actor update.
export async function replaceInventory(a,items,patch){
 const old=a.items.map(i=>i.id)
 let created=[]
 try{
  if(items.length)created=await a.createEmbeddedDocuments('Item',items.map(i=>({...i,img:i.img||undefined})))||[]
  if(created.length!==items.length)throw Error('Foundry did not accept every item.')
  if(!await a.update(patch))throw Error('Actor update was cancelled.')
 }catch(error){
  const ids=created.map(i=>i.id)
  if(ids.length){
   try{
    const removed=await a.deleteEmbeddedDocuments('Item',ids)
    if(removed?.length!==ids.length)throw Error()
   }catch{throw Error('Import interrupted. Check for leftover new items before retrying. '+error.message)}
  }
  throw error
 }
 // The new sheet is now committed. Never discard its inventory on a cleanup error.
 if(old.length){
  try{
   const removed=await a.deleteEmbeddedDocuments('Item',old)
   if(removed?.length!==old.length)throw Error()
  }catch{throw Error('Sheet imported, but some previous items may remain. Check Inventory before continuing.')}
 }
}
const importing=new WeakSet()
async function applyDossier(a,data){
 if(importing.has(a))throw Error('Finish the current import first.')
 importing.add(a)
 try{
  const c=character(data)
  function check(){
   if(!a.isOwner||a.isToken)throw Error('Choose an owned world actor.')
   if(c.type!==a.type||game.actors.some(x=>x!==a&&(x.system.recordID||x.id)===c.uid))throw Error('Open the matching character or a blank Actor of the same type. Duplicate or mismatched character.')
  }
  check()
  const rows=Object.entries(trackNames).map(([k,n])=>[n,a.system[k].value,c.system[k].value])
  if(c.type==='agent')rows.unshift(['Calling',a.system.calling,c.system.calling])
  rows.push(['Inventory',a.items.size,c.items.length],['Weapons',a.items.filter(i=>i.type==='weapon').length,c.items.filter(i=>i.type==='weapon').length],['Marked skills',...[a.system,c.system].map(s=>Object.values(s.trained||{}).filter(Boolean).length)],['Pinned skills',...[a.system,c.system].map(s=>Object.values(s.favorites||{}).filter(Boolean).length)])
  const content='<p>Replace <b>'+esc(a.name)+'</b> with <b>'+esc(c.name)+'</b>?</p>'+
   '<table><thead><tr><th>Field</th><th>Current</th><th>Incoming</th></tr></thead><tbody>'+
   rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+
   '</tbody></table>'+(c.items.length?'<details><summary>Review incoming equipment</summary><ul>'+c.items.map(i=>'<li>'+esc(i.name)+'</li>').join('')+'</ul></details>':'')+'<p>A JSON backup will download first. Private journals stay in this world.</p>'
  if(!await dialogs().confirm({window:{title:'Review character import'},content,rejectClose:false}))return
  check()
  await transfer(a,true)
  const art=await saveArt(c.img,c,0),tok=await saveArt(c.token,c,1)
  check()
  const patch={name:c.name,system:{...c.system,recordID:c.uid},img:art||a.img,'prototypeToken.texture.src':tok||tokenSrc(a)}
  for(const k of ['bio','effects','trained','overrides','favorites','extra','tracking','tokenPrefs'])for(const id in a.system[k]||{})if(!(id in (patch.system[k]??={})))patch.system[k]['-='+id]=null
  await replaceInventory(a,c.items,patch)
  ui.notifications.info('Imported '+c.name)
 }finally{importing.delete(a)}
}
export function book(){window.open(ROOT+'rulebook.html','_blank','noopener')}
const portal='https://sir-jaughn.github.io/ladies-and-gentlemen/'
export function bridge(a){
 if(a.isToken||!a.isOwner)return warn('Open an owned world actor.')
 const nonce=foundry.utils.randomID(32)
 const origin=new URL(portal).origin
 const popup=window.open(portal+'#link-'+nonce,'_blank')
 if(!popup)return warn('Allow the companion window, or use JSON transfer.')
 const finish=()=>{window.removeEventListener('message',receive);clearTimeout(timer)}
 const receive=async e=>{
  if(e.source!==popup||e.origin!==origin||e.data?.nonce!==nonce)return
  try{
   if(e.data.cmd==='hello'){
    popup.postMessage({cmd:'connected',nonce},origin)
    return
   }
   if(!a.isOwner)return finish()
   if(e.data.cmd==='push'){
    if(!await dialogs().confirm({window:{title:'Send dossier to the portal?'},content:'Send '+esc(a.name)+' with artwork and all sheet notes to the open companion window for review? Restricted journals stay private.',rejectClose:false}))return
    const sheet=await portable(a)
    popup.postMessage({cmd:'review',nonce,sheet},origin)
    finish()
   }
   if(e.data.cmd==='pull'){finish();await applyDossier(a,e.data.sheet)}
  }catch(err){ui.notifications.error(err.message);finish()}
 }
 const timer=setTimeout(finish,300000)
 window.addEventListener('message',receive)
 ui.notifications.info('Choose a direction in the signed-in portal within five minutes. Use JSON if the browser blocks linking.')
}

