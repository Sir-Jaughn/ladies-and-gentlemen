import {defenses} from './defense.mjs'
import {catalog} from './ledger.mjs'
import {recommendations,talentFor,index} from './library.mjs'
import {tokenSrc} from './tokens.mjs'
import {book,psyche} from './operations.mjs'
import {attack,reload,equip,setPace,clearCondition,readyWeapon} from './combat.mjs'
import {ID,roles,powers,gifted,powerStatus,esc,button as b,options,dialogs,warn,safe,input,statsFor,flag,clamp} from './rules.mjs'
import {roll,raw,adjust,combatAction,usePackItem} from './actions.mjs'
import {installCase} from './case.mjs'
let hud,page='skills',focusId='',moving,queued,locked=false,skill='spot',diff=1,mod=0,current,mini=false
const key=()=>ID+'.'+game.world.id+'.'+game.user.id
function focus(){
 const controlled=canvas.ready?canvas.tokens.controlled.find(t=>t.actor?.isOwner):null
 const chosen=game.actors.get(focusId)
 return controlled?.actor||(chosen?.isOwner&&chosen)||(game.user.character?.isOwner&&game.user.character)||game.actors.find(a=>a.isOwner&&a.type==='agent')||game.actors.find(a=>a.isOwner)
}
function position(x,y){
 const r=hud.getBoundingClientRect(),z=Number(hud.style.zoom)||1
 hud.style.left=clamp(x,0,Math.max(0,innerWidth-r.width))/z+'px'
 hud.style.top=clamp(y,0,Math.max(0,innerHeight-r.height))/z+'px'
 hud.style.bottom='auto';hud.style.transform='none'
}
function center(){hud.style.cssText='';localStorage.removeItem(key()+'.xy');refresh()}
function widgets(a){
 const s=a.system,guard=defenses(s,a.items)
 return `<button type="button" class="lng-who" data-lng="sheet"><img src="${esc(tokenSrc(a))}" alt=""><span><strong>${esc(a.name)}</strong><small>${esc(a.type==='agent'?s.calling:roles[a.type])} · AR ${guard.armor.tier} · ${guard.armor.left}/${guard.armor.max}</small></span></button>
 ${[['health','HP'],['sanity','SAN'],['focus','FP']].map(([k,n])=>`<button type="button" class="lng-bar ${k}" data-lng="adjust"><span class="lg-stat-title"><i class="lg-mark" aria-hidden="true"></i>${n} &nbsp; ${s[k].value}/${s[k].max}</span><meter value="${Math.min(s[k].max,s[k].value)}" max="${s[k].max}"></meter></button>`).join('')}
 ${b('actors','Choose actor','users','','icon-only')}`
}
function tray(a){
 const scores=statsFor(a),groups=new Map(),suggested=recommendations(a)
 const favorite=k=>!!a.system.favorites?.[k]
 for(const [k,[name,rating]] of Object.entries(scores)){
  const cat=favorite(k)?'★ Favorites':suggested.includes(k)?'Calling · '+a.system.calling:
   catalog[k]?.category||(a.system.extra?.[k]?'Custom':'Characteristics & Sanity')
  if(!groups.has(cat))groups.set(cat,[])
  groups.get(cat).push([k,name+' · '+rating+'%'])
 }
 const priority=cat=>cat.startsWith('★')?0:cat.startsWith('Calling')?1:2
 const list=[...groups].sort(([x],[y])=>priority(x)-priority(y)||x.localeCompare(y))
 if(!scores[skill])skill=suggested.find(favorite)||Object.keys(scores).find(favorite)||suggested[0]||'spot'
 const rating=scores[skill][1]
 const select=list.map(([cat,rows])=>'<optgroup label="'+esc(cat)+'">'+options(rows,skill)+'</optgroup>').join('')
 return `<div class="lng-roll"><select data-set="skill" aria-label="Skill">${select}</select>
 <select data-set="diff" aria-label="Difficulty">${options([[1,'Regular'],[2,'Hard'],[5,'Extreme']],diff)}</select>
 <select data-set="mod" aria-label="Bonus or penalty">${options([[-2,'−2 dice'],[-1,'−1 die'],[0,'Normal'],[1,'+1 die'],[2,'+2 dice']],mod)}</select>
 ${b('roll','Roll D100 · '+Math.floor(rating/diff)+'%','dice-d20','','primary')}</div>
 ${catalog[skill]||a.system.extra?.[skill]?'<div class="lng-hint">'+b('pin',favorite(skill)?'Unpin skill':'Pin skill','star',skill,favorite(skill)?'icon-only active':'icon-only')+'<span>'+esc(catalog[skill]?.description||'Custom skill')+'</span></div>':''}`
}
function magic(a){
 const talent=talentFor(a)
 const top=talent?'<div class="lng-row">'+b('talent',talent.name+' · '+catalog[talent.skill].name+' '+talent.rating+'%','star')+'</div><div class="lng-hint">'+esc(talent.description)+'</div>':''
 if(!gifted(a))return top
 const powersList=Object.entries(powers).map(([k,p])=>{
  const state=powerStatus(a,k)
  const button=b('power',p.name+' · '+p.cost+' FP'+(state.reason?' · '+state.reason:''),'',k)
  return state.ready?button:button.replace('<button','<button disabled')
 }).join('')
 return top+'<div class="lng-hint">Channeling '+a.system.skills.channel+'% · '+a.system.focus.value+' Focus available</div><div class="lng-gifts">'+powersList+'</div>'
}
function pack(a){
 const hand=['shoot','fight'].map(kind=>{
  const w=readyWeapon(a,kind)
  if(!w)return ''
  const gun=kind==='shoot',detail=gun?w.ammo+'/'+w.capacity+' · '+w.reserve+' spare':w.damage+' · '+w.reach+' ft'
  return '<div class="lng-held">'+b(kind,w.name+' · '+w.rating+'%',gun?'crosshairs':'hand-fist')+'<small>'+esc(detail)+'</small>'+(gun?b('reload','Reload','rotate-right','','icon-only'):'')+'</div>'
 }).join('')
 const quick=Array.from(a.items).filter(i=>i.type!=='weapon'&&i.system.favorite)
 .map(i=>b('quickItem',i.name+(i.type==='power'?' · '+i.system.cost+' FP':' × '+i.system.quantity),'star',i.id)).join('')
 return hand+'<div class="lng-row lng-pack">'+b('gear','Inventory','suitcase')+quick+'</div>'
}
function setting(k,floor,ceil,fallback){
 const raw=localStorage.getItem(key()+'.'+k)
 return raw==null||!Number.isFinite(+raw)?fallback:clamp(+raw,floor,ceil)
}
async function layout(){
 const data=await input('Dashboard preferences',[
  ['scale','Size (%)',65,150,Math.round(100*setting('scale',.65,1.5,1))],
  ['opacity','Idle opacity (%)',55,100,setting('opacity',55,100,100)],
  ['slots','Pinned skills shown',1,12,setting('slots',1,12,6)]
 ].map(([name,label,min,max,n])=>'<div class="form-group"><label>'+label+'</label><input type="number" required name="'+name+'" min="'+min+'" max="'+max+'" value="'+n+'"></div>').join('')+'<p>Drag stars into order. All pins stay in the skill list.</p>','Apply')
 if(!data)return
 for(const k of ['scale','opacity','slots'])if(Number.isFinite(+data[k]))localStorage.setItem(key()+'.'+k,String(Math.round(+data[k])/(k==='scale'?100:1)))
}
async function roster(){
 const list=game.actors.contents.slice().sort((a,b)=>a.type.localeCompare(b.type)||a.name.localeCompare(b.name))
 if(!list.length)return warn('No actors in the directory yet.')
 const rows=list.map(a=>{
  const hp=a.system.health
  const threat=['monster','entity'].includes(a.type)?'Threat · '+(index.find(e=>e.facts?.Threat&&e.name.toLowerCase()===a.name.trim().toLowerCase())?.facts.Threat||'Unknown'):''
  return [a.id,[roles[a.type],a.name,hp.value+'/'+hp.max+' HP',a.system.condition,threat].filter(Boolean).join(' · ')]
 })
 const data=await input('Agency roster','<label>World actors<select name="id" style="width:100%;max-width:100%">'+options(rows,focus()?.id)+'</select></label><p>Open the actor record. Use Tokens for a particular copy on the scene.</p>','Open sheet')
 if(data?.id)return game.actors.get(data.id)?.sheet.render({force:true})
}
const atmosphere={clear:'Clear',fog:'Low mist',rain:'Rain',embers:'Embers'}
function sceneEffect(){
 let layer=document.getElementById('lng-air')
 const effect=canvas.ready?flag(canvas.scene,'atmosphere'):'clear'
 if(!effect||effect==='clear'||!Object.hasOwn(atmosphere,effect)){layer?.remove();return}
 if(!layer){
  layer=document.createElement('div');layer.id='lng-air';layer.setAttribute('aria-hidden','true')
  const board=document.getElementById('board')
  if(!board)return
  board.after(layer)
 }
 layer.dataset.effect=effect
}
async function sceneDesk(){
 const scene=canvas.ready&&canvas.scene
 if(!scene)return warn('Open a scene first.')
 const f=await input('Scene · '+scene.name,'<div class="form-group"><label>Atmosphere</label><select name="effect">'+options(Object.entries(atmosphere),flag(scene,'atmosphere'))+'</select></div><div class="form-group"><label>Clues found</label><input name="clues" type="number" min="0" max="999" value="'+clamp(+flag(scene,'clues')||0,0,999)+'"></div><p>Shared with the table. Atmosphere does not alter token vision. Use Maps for light and fog settings.</p>','Apply')
 if(!f||!Object.hasOwn(atmosphere,f.effect))return
 return scene.update({['flags.'+ID+'.atmosphere']:f.effect,['flags.'+ID+'.clues']:clamp(Math.trunc(+f.clues)||0,0,999)})
}
async function evidence(){
 const scene=canvas.ready&&canvas.scene
 if(!scene)return warn('Open a scene first.')
 let book=game.journal.find(j=>flag(j,'evidence')===scene.id)
 if(!book)book=await foundry.documents.JournalEntry.create({name:'Evidence · '+scene.name,ownership:{default:0},flags:{[ID]:{evidence:scene.id}},pages:[{type:'text',name:'Case notes',text:{content:'<h2>Confirmed clues</h2><p></p><h2>Open questions</h2><p></p><h2>Witnesses</h2><p></p>'}}]})
 return book?.sheet.render({force:true})
}
function gmTools(){
 let c=game.combat,r=canvas.ready?canvas.scene:null,v=flag(r,'clock')||0
 return `<div class="lng-row">${b('sanity','Group SAN','brain')}${b('case','Starter case','book-open')}${b('maps','Maps','map')}${b('tokens','Tokens','chess-pawn')}</div>
 <div class="lng-row">${b('roster','Roster','address-book')}${b('secret','Private D100','lock')}${b('desk','Scene · '+(Number(flag(r,'clues'))||0)+' clues','cloud')}${b('evidence','Evidence','folder-open')}</div>
 <div class="lng-row lng-clock"><span>Midnight</span>${b('minus','Reduce clock','minus','','icon-only')}<div>${[1,2,3,4,5,6].map(i=>`<i class="${i<=v?'lit':''}"></i>`).join('')}</div>${b('plus','Advance clock','plus','','icon-only')}<span>${v} / 6</span>${b('story','GM notes','book')}</div>`
}
function pinned(a){
 const keys=Object.keys(a.system.favorites||{}).filter(k=>a.system.favorites[k])
 const scores=statsFor(a),order=JSON.parse(localStorage.getItem(key()+'.order.'+a.uuid)||'[]')
 return '<div class="lng-row lng-pins">'+[...new Set([...order,...keys])].filter(k=>keys.includes(k)&&scores[k]).slice(0,setting('slots',1,12,6)).map(k=>b('check',scores[k][0]+' · '+scores[k][1]+'%','star',k).replace('<button','<button draggable="true"')).join('')+'</div>'
}
function redraw(){
 if(!hud||moving)return
 sceneEffect()
 let a=focus(),gm=game.user.isGM,c=game.combat
 if(a?.uuid!==current){skill='';diff=1;mod=0;current=a?.uuid}
 const context=c?.started?'Round '+c.round+' · '+(a && c.combatant?.actor?.uuid===a.uuid && !gm?'Your turn':c.combatant?.hidden&&!gm?'Hidden turn':c.combatant?.name||'Combat'):(canvas.ready?canvas.scene?.name:'No scene')
 let tabs=a?{skills:['Skills','dice-d20'],...(gifted(a)||talentFor(a)?{powers:['Abilities','wand-magic-sparkles']}:{})}:{}
 if(a)tabs.pack=['Gear','suitcase']
 tabs.dice=['Dice','dice'];if(gm)tabs.gm=['GM','chess-king']
 if(!tabs[page])page=gm?'gm':a?'skills':'dice'
 const body=page==='skills'?tray(a):page==='powers'?magic(a):page==='gm'?gmTools():page==='pack'?pack(a):`<div class="lng-row">${[4,6,8,10,12,20,100].map(d=>b('raw','D'+d,'dice-d20',d)).join('')}</div>`
 hud.classList.toggle('lng-mini',mini)
 const old=hud.getBoundingClientRect()
 const z=setting('scale',.65,1.5,1)
 hud.style.zoom=z
 hud.style.maxWidth=Math.max(1,(innerWidth-8)/z)+'px'
 hud.style.maxHeight=Math.max(1,(innerHeight-8)/z)+'px'
 hud.style.setProperty('--idle',setting('opacity',55,100,100)/100)
 hud.innerHTML=`<div class="lng-head"><div data-move title="Drag to move · double-click to center"><i class="lg-clock" aria-hidden="true"></i><b>Ladies <em>&amp;</em> Gentlemen</b> <span>${esc(mini&&a?a.name:context)}</span></div>${b('book','Rulebook','book','','icon-only')}${b('zoom','Dashboard preferences','sliders','','icon-only')}${b('raw','Roll D100','dice-d20','100','icon-only')}${b('macro','Toggle hotbar','table-cells','','icon-only')}${b('mini',mini?'Expand':'Minimize',mini?'chevron-up':'chevron-down','','icon-only')}</div>
 ${mini?'':`<div class="lng-summary">${a?widgets(a):'<span>'+(gm?'Import the starter case or create an Agent.':'Ask your GM to assign an Agent.')+'</span>'}</div>
 <div class="lng-tabs">${Object.entries(tabs).map(([id,[n,i]])=>b('page',n,i,id,id===page?'active':'')).join('')}</div>
 <div class="lng-body">${body}${a&&page==='skills'?pinned(a):''}</div>`}`
 if(hud.style.left)position(old.left,old.top)
}
export function refresh(){if(!queued)queued=requestAnimationFrame(()=>{queued=null;redraw()})}
async function manageMaps(){
 let scenes=game.scenes.contents
 if(!scenes.length)return warn('Create a scene or import the starter case first.')
 const f=await input('Scene management',`<div class="form-group"><label>Map</label><select name="scene">${options(scenes.map(s=>[s.id,s.name]),canvas.scene?.id)}</select></div>
 <div class="form-group"><label>Action</label><select name="task"><option value="view">Preview as GM</option><option value="activate">Activate for everyone</option><option value="config">Configure grid, light & fog</option></select></div>`)
 const scene=game.scenes.get(f?.scene)
 if(scene)return f.task==='activate'?scene.activate():f.task==='config'?scene.sheet.render({force:true}):scene.view()
}
async function manageTokens(){
 if(!canvas.ready)return warn('Open a scene first.')
 const tokens=canvas.tokens.placeables
 if(!tokens.length)return warn('Drag an actor from the directory to the scene first.')
 const f=await input('Token management',`<div class="form-group"><label>Token</label><select name="token">${options(tokens.map(t=>[t.id,t.name+(t.document.hidden?' · Hidden':'')]),canvas.tokens.controlled[0]?.id)}</select></div><div class="form-group"><label>Action</label><select name="task">${options([['focus','Select and center'],['hide','Hide / reveal'],['config','Configure token'],['hp','Damage or recovery'],['duplicate','Duplicate beside original'],['sheet','Open character sheet']],'focus')}</select></div>`)
 const t=tokens.find(t=>t.id===f?.token)
 if(!t)return
 switch(f.task){
 case 'focus':t.control({releaseOthers:true});return canvas.animatePan(t.center)
 case 'hide':return t.document.update({hidden:!t.document.hidden})
 case 'config':return t.document.sheet.render({force:true})
 case 'sheet':return t.actor?.sheet.render({force:true})
 case 'hp':return adjust(t.actor)
 case 'duplicate':{
 const data=t.document.toObject();delete data._id;delete data.delta
 data.x+=canvas.grid.size*t.document.width;data.name+=' II'
 return canvas.scene.createEmbeddedDocuments('Token',[data])
 }
 }
}
async function handle(cmd,k){
 const a=focus()
 if(cmd==='book')return book()
 if(cmd==='sanity')return psyche(a,true)
 if(cmd==='zoom')return layout()
 if(cmd==='mini'){mini=!mini;localStorage.setItem(key()+'.mini',String(mini));return}
 if(cmd==='macro'){document.body.classList.toggle('lng-hidebar');return}
 if(cmd==='raw')return raw(a,k)
 if(cmd==='page'){page=k;return}
 if(cmd==='actors'){
 const owned=game.actors.filter(t=>t.isOwner)
 const f=await input('Choose actor','<select name="actor">'+options(owned.map(t=>[t.id,t.name]),a?.id)+'</select>','Select')
 if(f&&owned.some(t=>t.id===f.actor)){focusId=f.actor;if(canvas.ready)canvas.tokens.releaseAll()}
 return
 }
 if(cmd==='talent')return roll(a,null,{talent:true})
 if(cmd==='pin'&&a?.isOwner&&(Object.hasOwn(catalog,k)||Object.hasOwn(a.system.extra||{},k)))return a.update({['system.favorites.'+k]:!a.system.favorites?.[k]})
 if(cmd==='roll')return roll(a,skill,{diff,mod,quick:true})
 if(cmd==='quickItem'&&a?.isOwner&&a.items.get(k)?.system.favorite)return usePackItem(a,k)
 if(cmd==='pace')return setPace(k)
 if(cmd==='shoot'||cmd==='fight')return attack(a,{kind:cmd})
 if(cmd==='break'||cmd==='recover')return clearCondition(a,cmd)
 if(cmd==='reload')return reload(a)
 if(cmd==='power')return roll(a,'channel',{power:k})
 if(cmd==='check')return roll(a,k)
 if(cmd==='adjust')return adjust(a)
 if(cmd==='gear'||cmd==='sheet'){if(cmd==='gear')a.sheet.page='inventory';return a.sheet.render({force:true})}
 if(!game.user.isGM)return
 if(cmd==='roster')return roster()
 if(cmd==='desk')return sceneDesk()
 if(cmd==='evidence')return evidence()
 if(cmd==='secret'){
  const die=await new foundry.dice.Roll('1d100').evaluate({allowInteractive:false})
  return ui.notifications.info('Private D100 · '+die.total+' · Only you can see this result.')
 }
 if(cmd==='case')return installCase()
 if(cmd==='story'){const j=game.journal.find(t=>flag(t,'caseId')==='mystery');if(j)return j.sheet.render({force:true});return warn('Import the starter case first.')}
 if(cmd==='maps')return manageMaps()
 if(cmd==='tokens')return manageTokens()
 if(['join','start','next','end'].includes(cmd))return combatAction(cmd)
 if(cmd==='plus'||cmd==='minus'){
 if(!canvas.ready)return warn('Open a scene first.')
 return canvas.scene.setFlag(ID,'clock',clamp((flag(canvas.scene,'clock')||0)+(cmd==='plus'?1:-1),0,6))
 }
}
export function initHUD(){
 hud=document.createElement('aside');hud.id='lng-dashboard';hud.className='lng';document.body.append(hud)
 mini=localStorage.getItem(key()+'.mini')==='true'
 if(game.user.isGM)page='gm'
 hud.ondragstart=e=>{if(e.target.draggable&&e.target.dataset.lng==='check')e.dataTransfer.setData('text/lng',e.target.dataset.arg)}
 hud.ondragover=e=>{if(e.target.closest('.lng-pins'))e.preventDefault()}
 hud.ondrop=e=>{
  const row=e.target.closest('.lng-pins'),k=e.dataTransfer.getData('text/lng')
  if(!row||!k||![...row.children].some(t=>t.dataset.arg===k))return
  e.preventDefault();e.stopPropagation()
  if(e.target.closest('button')?.dataset.arg===k)return
  const keys=[...row.children].map(v=>v.dataset.arg).filter(x=>x!==k),i=keys.indexOf(e.target.closest('button')?.dataset.arg)
  keys.splice(i<0?keys.length:i,0,k);const kStore=key()+'.order.'+focus().uuid
  const before=JSON.parse(localStorage.getItem(kStore)||'[]')
  localStorage.setItem(kStore,JSON.stringify([...new Set([...keys,...before])]));refresh()
 }
 hud.onclick=async e=>{let d=e.target.closest('[data-lng]')?.dataset;if(!d||locked)return;locked=true
 try{await safe(()=>handle(d.lng,d.arg))}finally{locked=false;refresh()}}
 hud.onchange=e=>{const t=e.target;if(['shoot','fight'].includes(t.dataset.set))equip(focus(),t.dataset.set,t.value);if(t.dataset.set==='skill')skill=t.value;if(t.dataset.set==='diff')diff=+t.value;if(t.dataset.set==='mod')mod=+t.value;redraw();hud.querySelector('[data-set="'+t.dataset.set+'"]')?.focus()}
 hud.onpointerdown=e=>{if(!e.target.closest('[data-move]')||e.button!==0)return
 let r=hud.getBoundingClientRect();moving=[e.clientX-r.left,e.clientY-r.top];hud.setPointerCapture(e.pointerId)}
 hud.onpointermove=e=>{if(moving)position(e.clientX-moving[0],e.clientY-moving[1])}
 hud.onlostpointercapture=()=>{if(!moving)return;moving=null;const r=hud.getBoundingClientRect();localStorage.setItem(key()+'.xy',JSON.stringify([r.left,r.top]));refresh()}
 hud.ondblclick=e=>{if(e.target.closest('[data-move]')||e.target===hud)center()}
 for(const ev of ['pointerdown','wheel','keydown','dblclick'])hud.addEventListener(ev,e=>e.stopPropagation())
 window.addEventListener('resize',refresh)
 redraw()
 try{const xy=JSON.parse(localStorage.getItem(key()+'.xy'));if(xy)position(...xy)}catch{center()}
}
export function toggle(){hud.hidden=!hud.hidden;if(!hud.hidden)refresh()}


