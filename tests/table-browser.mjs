// Runs inside the isolated portal test frame. Exercise real sheet and HUD modules
// with a small stand-in for the licensed Foundry host, using the exported document.
export async function exerciseTable(sheet,check,wait){
 const base='/systems/ladies-and-gentlemen/'
 document.querySelector('#root').hidden=true
 for(const style of document.querySelectorAll('link[rel=stylesheet]'))style.disabled=true
 const manifest=await (await fetch(base+'system.json')).json()
 const portal=await (await fetch('system.json')).json()
 check(manifest.version===portal.version,'Portal and system version mismatch')
 await Promise.all(manifest.styles.map(path=>new Promise((resolve,reject)=>{
  const link=document.createElement('link')
  link.href=base+path;link.rel='stylesheet';link.onload=resolve;link.onerror=()=>reject(Error(path))
  document.head.append(link)
 })))
 const chat=[],notes=[],inputs=[],rolls=[1,1,35,100,46],balances=[]
 class Roll{
  async evaluate(){this.total=rolls.shift();return this}
  async toMessage(m){chat.push(m)}
 }
 class Base{
  async _prepareContext(){return {}}
  async _onRender(){}
  async render(){
   const ctx=await this._prepareContext({})
   this.element.innerHTML='<div class="lng lng-sheet">'+ctx.body+'</div>'
   await this._onRender(ctx,{})
  }
 }
 window.foundry={applications:{api:{HandlebarsApplicationMixin:x=>x,DialogV2:{input:async()=>inputs.shift()}},sheets:{ActorSheetV2:Base,ItemSheetV2:Base}},
  dice:{Roll},documents:{ChatMessage:{getSpeaker:()=>({})}}}
 window.ui={notifications:{info:m=>notes.push(m),error:m=>{throw Error(m)},warn:m=>{throw Error(m)}}}
 window.CONST={TOKEN_DISPLAY_MODES:{}}
 const actor={...sheet,uuid:'Actor.test',id:'test',isOwner:true,prototypeToken:{texture:{src:'/'+sheet.token}}}
 actor.img='/'+sheet.img
 actor.items.forEach((i,j)=>i.id=String(j))
 actor.items.get=id=>actor.items.find(i=>i.id===id)
 actor.update=async patch=>{
  for(const [path,value] of Object.entries(patch)){
   if(path==='system.focus.value')balances.push(value)
   const keys=path.split('.'),last=keys.pop()
   keys.reduce((o,k)=>o[k],actor)[last]=value
  }
 }
 window.game={world:{id:'test'},user:{id:'tester',isGM:false,character:actor},actors:{get:()=>actor,contents:[actor]},settings:{get:()=> 'public'}}
 const flags={}
 window.canvas={ready:true,tokens:{controlled:[]},scene:{name:'Test room',getFlag:(_,k)=>flags[k],update:async patch=>{for(const [k,v] of Object.entries(patch))flags[k.split('.').pop()]=v}}}
 const board=document.createElement('canvas')
 board.id='board';document.body.append(board)
 const {Dossier}=await import('/systems/ladies-and-gentlemen/sheets.mjs')
 const sheetView=actor.sheet=new Dossier()
 sheetView.isEditable=true;sheetView.actor=actor
 const root=sheetView.element=document.createElement('div')
 root.className='lng-window';root.style.cssText='height:720px;width:min(860px,100%)'
 document.body.append(root)
 const field=s=>root.querySelector(s)
 await sheetView.render()
 const sheetRoot=()=>field('.lng-reader')
 const settled=()=>sheetRoot().dataset.phase==='open'&&sheetRoot().getAttribute('aria-busy')==='false'&&!field('.paper-turn')
 const spread=()=>[...root.querySelectorAll('.lng-stack .lng-folio:not([hidden])')].map(el=>el.dataset.folioNumber).join(',')
 const swipe=(side,cancel=false)=>{
  const button=field('[data-edge='+side+'][data-corner=b]'),rect=button.getBoundingClientRect()
  const sign=side==='l'?1:-1
  const pull=(type,x,y)=>button.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:12,pointerType:'touch',isPrimary:true,clientX:rect.x+20+sign*x,clientY:rect.y+20-y}))
  pull('pointerdown',0,0)
  pull('pointermove',62,33)
  const live=field('.paper-turn.held')
  check(live?.dataset.front==='1'&&live.dataset.back==='2','Real paired sides lifted during a drag')
  const matrices=()=>[...live.querySelectorAll('*')].map(el=>el.style.transform).join('')
  const first=matrices()
  pull('pointermove',165,99)
  check(first!==matrices()&&field('.paper-turn.held')===live,'Paper follows the pointer before release')
  check(!field('.paper-turn [name]'),'In-flight forms excluded from submissions')
  pull(cancel?'pointercancel':'pointerup',200,99)
 }
 check(sheetRoot().dataset.phase==='closed'&&field('.lng-stack').inert,'Foundry binder starts closed')
 field('[data-binding=open]').click()
 await wait(settled,'Open personnel cover')
 const single=field('.lng-book').classList.contains('single')
 check(spread()==='1','First printed face beside the inside cover, saw '+spread())
 check(field('.lng-record img').complete,'Portrait is ready when the file opens')
 swipe('r',true)
 await wait(settled,'Settle a cancelled fold')
 check(spread()==='1','Cancelled fold stays on page 1')
 swipe('r')
 await wait(settled,'First turn')
 check(spread()===(single?'2':'2,3')&&field('[data-folio]').value==='2','Physical reverse and next front')
 swipe('l')
 await wait(settled,'Return to inside cover')
 check(spread()==='1','Reverse turn returns to page 1')
 field('[data-binding=close]').click()
 await wait(()=>sheetRoot().dataset.phase==='closed','Close file')
 const {archive}=await import('/systems/ladies-and-gentlemen/operations.mjs')
 const {character}=await import('/systems/ladies-and-gentlemen/ledger.mjs')
 const skills={surveillance:44,triage:67,signals:74,instrument:26,armorer:41,wardcraft:82}
 const sample={...actor.system,recordID:sheet.uid,tokenPrefs:{...actor.system.tokenPrefs,frame:'Scout'},armorSpent:4,shieldSpent:3,ammoType:'AP',skills:{...actor.system.skills,...skills}}
 const exported=archive({...actor,system:{toObject:()=>structuredClone(sample)},items:actor.items.map(i=>({...i,system:{toObject:()=>structuredClone(i.system)}}))})
 const imported=character(JSON.parse(JSON.stringify(exported)))
 check(imported.system.tokenPrefs.frame==='Scout','Custom border survives Foundry export')
 const {tokenPage}=await import('/systems/ladies-and-gentlemen/tokens.mjs')
 const preview=document.createElement('div')
 preview.innerHTML=tokenPage({...actor,system:sample})
 check(preview.querySelector('select[data-prop=frame]').value==='Scout'&&preview.querySelector('.lng-square-art[data-frame=Scout] .lng-plate')?.src.startsWith('data:image/png'),'Matching Foundry border and control')
 check(imported.system.armorSpent===4&&imported.system.shieldSpent===3&&imported.system.ammoType==='AP'&&
  Object.keys(skills).every(k=>imported.system.skills[k]===skills[k])&&imported.items.length===actor.items.length,'New skills, defenses and ammo round trip')
 check(field('.lng-title').readOnly&&!field('[data-action=editImage]'),'Play mode locks identity')
 field('[data-lng=mode]').click()
 await wait(()=>field('[data-action=editImage]')&&!field('.lng-title').readOnly,'Edit mode')
 field('[data-lng=mode]').click()
 await wait(()=>field('.lng-title').readOnly,'Play mode')
 field('[data-lng=tab][data-arg=skills]').click()
 await wait(()=>settled()&&sheetRoot().dataset.section==='skills'&&field('[data-find]'),'Skills tab')
 check(field('[name="system.skills.channel"]').readOnly&&!field('[data-find]').readOnly,'Editable search and locked ratings')
 check(field('[data-lng=addSkill]').hidden,'Hide destructive changes in play')
 const search=field('[data-find]')
 search.value='Channeling';search.dispatchEvent(new Event('input'))
 const channel=field('[data-lng=check][data-arg=channel]')
 check(!channel.disabled&&!channel.closest('[hidden],[inert]')&&channel.getClientRects().length,'Channeling available on the filtered page')
 inputs.push({diff:1,mod:0})
 channel.click()
 await wait(()=>chat.length===1,'D100 card')
 check(chat[0].content.includes('data-result="critical"')&&chat[0].content.includes('Channeling'),'Skill roll result')
 field('[data-lng=tab][data-arg=inventory]').click()
 await wait(()=>settled()&&sheetRoot().dataset.section==='inventory'&&field('[data-lng=form]'),'Change form from Inventory')
 check(field('.lng-relic').textContent.includes('Mother 7/7 · Father 7/7'),'Foundry sees both pistols on the exported Agent')
 root.hidden=true
 const {initHUD,refresh}=await import('/systems/ladies-and-gentlemen/dashboard.mjs')
 initHUD()
 const hud=document.querySelector('#lng-dashboard'),action=(name,arg)=>hud.querySelector('[data-lng="'+name+'"]'+(arg?'[data-arg="'+arg+'"]':''))
 check(!action('page','gm')&&action('check','channel'),'Player HUD and favorite')
 action('page','powers').click()
 await wait(()=>action('power','tele'),'Telekinesis shortcut')
 const focus=actor.system.focus.value
 inputs.push({diff:1,mod:0})
 action('power','tele').click()
 await wait(()=>chat.length===2,'Gift roll')
 check(balances.length===2&&balances[0]===focus-2&&balances[1]===focus-1,'Deduct the full cost then refund one Focus on a critical')
 const sanity=actor.system.sanity.value
 for(const [grade,n] of [['success',3],['fumble',4]]){
  inputs.push({diff:1,mod:0})
  action('power','tele').click()
  await wait(()=>chat.length===n,'Gift '+grade)
  check(chat.at(-1).content.includes('data-result="'+grade+'"'),'Result type '+grade)
  check(balances.length===n&&actor.system.focus.value===focus-1-(n-2)*2,'Deduct two Focus on '+grade)
 }
 check(actor.system.sanity.value===sanity-1,'Fumble costs one Sanity')
 action('page','pack').click()
 await wait(()=>action('gear')&&hud.querySelector('.lng-held'),'Ready equipment')
 inputs.push({scale:115,opacity:70,slots:2})
 action('zoom').click()
 await wait(()=>Number(hud.style.zoom)===1.15,'Dashboard settings')
 action('page','skills').click()
 await wait(()=>hud.querySelectorAll('.lng-pins button').length===2,'Pinned skill limit')
 check(Object.values(actor.system.favorites).filter(Boolean).length===5,'Hidden pins preserved')
 game.user.isGM=true;refresh()
 await wait(()=>action('page','gm'),'GM tab')
 action('page','gm').click()
 await wait(()=>action('secret')&&action('roster')&&action('evidence'),'GM controls')
 action('secret').click()
 await wait(()=>notes.length===1,'Private roll')
 check(chat.length===4&&notes[0].includes('46'),'Private rolls stay out of chat')
 inputs.push({effect:'fog',clues:3})
 action('desk').click()
 await wait(()=>document.querySelector('#lng-air[data-effect=fog]')&&action('desk').textContent.includes('3 clues'),'Clue and mist settings')
 inputs.push({effect:'clear',clues:3})
 action('desk').click()
 await wait(()=>!document.querySelector('#lng-air'),'Clear atmosphere')
}
