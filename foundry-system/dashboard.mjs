import {tokenSrc} from './tokens.mjs'
import {book,psyche} from './operations.mjs'
import {attack,reload,combatPanel,equip,setPace,clearCondition} from './combat.mjs'
import {ID,roles,powers,gifted,esc,button as b,options,icon,dialogs,warn,safe,input,statsFor,flag,clamp} from './rules.mjs'
import {roll,raw,adjust,combatAction} from './actions.mjs'
import {installCase} from './case.mjs'
let hud,page='skills',focusId='',moving,queued,locked=false,skill='spot',diff=1,mod=0,current,mini=false
const key=()=>ID+'.'+game.world.id+'.'+game.user.id
function focus(){
 const controlled=canvas.ready?canvas.tokens.controlled.find(t=>t.actor?.isOwner):null
 const chosen=game.actors.get(focusId)
 return controlled?.actor||(chosen?.isOwner&&chosen)||(game.user.character?.isOwner&&game.user.character)||game.actors.find(a=>a.isOwner&&a.type==='agent')||game.actors.find(a=>a.isOwner)
}
function position(x,y){
 const r=hud.getBoundingClientRect()
 hud.style.left=clamp(x,0,Math.max(0,innerWidth-r.width))+'px'
 hud.style.top=clamp(y,0,Math.max(0,innerHeight-r.height))+'px'
 hud.style.bottom='auto';hud.style.transform='none'
}
function center(){hud.style.cssText='';localStorage.removeItem(key()+'.xy')}
function widgets(a){
 let s=a.system
 return `<button type="button" class="lng-who" data-lng="sheet"><img src="${esc(tokenSrc(a))}" alt=""><span><strong>${esc(a.name)}</strong><small>${esc(a.type==='agent'?s.calling:roles[a.type])}</small></span></button>
 ${[['health','HP'],['sanity','SAN'],['focus','FP']].map(([k,n])=>`<button type="button" class="lng-bar ${k}" data-lng="adjust"><span>${n} &nbsp; ${s[k].value}/${s[k].max}</span><meter value="${Math.min(s[k].max,s[k].value)}" max="${s[k].max}"></meter></button>`).join('')}
 ${b('actors','Choose actor','users','','icon-only')}`
}
function tray(a){
 const scores=statsFor(a)
 if(!scores[skill])skill='spot'
 const rating=scores[skill][1]
 return `<div class="lng-roll"><select data-set="skill" aria-label="Skill">${options(Object.entries(scores).map(([k,[s,v]])=>[k,s+' · '+v+'%']),skill)}</select>
 <select data-set="diff" aria-label="Difficulty">${options([[1,'Regular'],[2,'Hard'],[5,'Extreme']],diff)}</select>
 <select data-set="mod" aria-label="Bonus or penalty">${options([[-2,'−2 dice'],[-1,'−1 die'],[0,'Normal'],[1,'+1 die'],[2,'+2 dice']],mod)}</select>
 ${b('roll','Roll D100 · '+Math.floor(rating/diff)+'%','dice-d20','','primary')}</div>`
}
function magic(){
 return `<div class="lng-row">${Object.entries(powers).map(([k,p])=>b('power',p.name+' · '+p.cost,'',k)).join('')}</div>`
}
function gmTools(){
 let c=game.combat,r=canvas.ready?canvas.scene:null,v=flag(r,'clock')||0
 return `<div class="lng-row">${b('sanity','Group SAN','brain')}${b('case','Starter case','book-open')}${b('maps','Maps','map')}${b('tokens','Tokens','chess-pawn')}${b('join','Add to combat','plus')}${c?.started?b('next','Next turn','hourglass-half','','primary')+b('end','End','flag'):b('start','Start','play')}</div>
 <div class="lng-row lng-clock"><span>Midnight</span>${b('minus','Reduce clock','minus','','icon-only')}<div>${[1,2,3,4,5,6].map(i=>`<i class="${i<=v?'lit':''}"></i>`).join('')}</div>${b('plus','Advance clock','plus','','icon-only')}<span>${v} / 6</span>${b('story','GM notes','book')}</div>`
}
function pinned(a){
 const keys=Object.keys(a.system.favorites||{}).filter(k=>a.system.favorites[k])
 const scores=statsFor(a),order=JSON.parse(localStorage.getItem(key()+'.order.'+a.uuid)||'[]')
 return '<div class="lng-row lng-pins">'+[...new Set([...order,...keys])].filter(k=>keys.includes(k)&&scores[k]).map(k=>b('check',scores[k][0],'star',k).replace('<button','<button draggable="true"')).join('')+'</div>'
}
function redraw(){
 if(!hud||moving)return
 let a=focus(),gm=game.user.isGM,c=game.combat
 if(a?.uuid!==current){skill='spot';diff=1;mod=0;current=a?.uuid}
 const context=c?.started?'Round '+c.round+' · '+(a && c.combatant?.actor?.uuid===a.uuid && !gm?'Your turn':c.combatant?.hidden&&!gm?'Hidden turn':c.combatant?.name||'Combat'):(canvas.ready?canvas.scene?.name:'No scene')
 let tabs=a?{skills:['Skills','dice-d20'],actions:['Combat','crosshairs'],...(gifted(a)?{powers:['Powers','wand-magic-sparkles']}:{})}:{}
 tabs.dice=['Dice','dice'];if(gm)tabs.gm=['GM','chess-king']
 if(!tabs[page])page=gm?'gm':a?'skills':'dice'
 const body=page==='skills'?tray(a):page==='actions'?combatPanel(a):page==='powers'?magic():page==='gm'?gmTools():`<div class="lng-row">${[4,6,8,10,12,20,100].map(d=>b('raw','D'+d,'dice-d20',d)).join('')}</div>`
 hud.classList.toggle('lng-mini',mini)
 hud.style.zoom=localStorage.getItem(key()+'.scale')||1
 hud.innerHTML=`<div class="lng-head"><div data-move title="Drag to move · double-click to center">${icon('eye')} <b>Ladies &amp; Gentlemen</b> <span>${esc(mini&&a?a.name:context)}</span></div>${b('book','Rulebook','book','','icon-only')}${b('zoom','Scale dashboard','expand','','icon-only')}${b('raw','Roll D100','dice-d20','100','icon-only')}${b('macro','Toggle hotbar','table-cells','','icon-only')}${b('mini',mini?'Expand':'Minimize',mini?'chevron-up':'chevron-down','','icon-only')}</div>
 ${mini?'':`<div class="lng-summary">${a?widgets(a):'<span>'+(gm?'Import the starter case or create an Agent.':'Ask your GM to assign an Agent.')+'</span>'}</div>
 <div class="lng-tabs">${Object.entries(tabs).map(([id,[n,i]])=>b('page',n,i,id,id===page?'active':'')).join('')}</div>
 <div class="lng-body">${body}${a?pinned(a):''}</div>`}`
 if(hud.style.left)position(parseFloat(hud.style.left),parseFloat(hud.style.top))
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
 if(cmd==='zoom'){const data=await input('Dashboard scale','<input type="number" name="percent" value="'+Math.round(100*+hud.style.zoom)+'" min="65" max="150">');if(data)localStorage.setItem(key()+'.scale',clamp(+data.percent,65,150)/100);return}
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
 if(cmd==='roll')return roll(a,skill,{diff,mod,quick:true})
 if(cmd==='pace')return setPace(k)
 if(cmd==='shoot'||cmd==='fight')return attack(a,{kind:cmd})
 if(cmd==='break'||cmd==='recover')return clearCondition(a,cmd)
 if(cmd==='reload')return reload(a)
 if(cmd==='power')return roll(a,'channel',{power:k})
 if(cmd==='check')return roll(a,k)
 if(cmd==='adjust')return adjust(a)
 if(cmd==='gear'||cmd==='sheet'){if(cmd==='gear')a.sheet.page='combat';return a.sheet.render({force:true})}
 if(!game.user.isGM)return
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
  if(!row||!k)return
  e.preventDefault();e.stopPropagation()
  const keys=[...row.children].map(v=>v.dataset.arg).filter(x=>x!==k),i=keys.indexOf(e.target.closest('button')?.dataset.arg)
  keys.splice(i<0?keys.length:i,0,k);localStorage.setItem(key()+'.order.'+focus().uuid,JSON.stringify(keys));refresh()
 }
 hud.onclick=async e=>{let d=e.target.closest('[data-lng]')?.dataset;if(!d||locked)return;locked=true
 try{await safe(()=>handle(d.lng,d.arg))}finally{locked=false;refresh()}}
 hud.onchange=e=>{const t=e.target;if(['shoot','fight'].includes(t.dataset.set))equip(focus(),t.dataset.set,t.value);if(t.dataset.set==='skill')skill=t.value;if(t.dataset.set==='diff')diff=+t.value;if(t.dataset.set==='mod')mod=+t.value;redraw()}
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


