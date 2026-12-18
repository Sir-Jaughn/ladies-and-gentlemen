import {traits,identity,history,groups,catalog,measures,derive,thresholds,ranged} from './ledger.mjs'
import {tokenPage,tokenAction,prop} from './tokens.mjs'
import {confidential,psyche,tactical,transfer,book,bridge} from './operations.mjs'
import {attack,reload,equip,readyWeapon} from './combat.mjs'
import {ROOT,roles,skills,powers,gifted,esc,button as b,options,icon,dialogs,warn,safe,input,statsFor,damageOK} from './rules.mjs'
import {roll,adjust,useItem} from './actions.mjs'
const {api,sheets}=foundry.applications
const num=(k,v,min=0,max=999)=>`<input type="number" name="system.${k}" data-dtype="Number" value="${Number(v)}" min="${min}" max="${max}" required>`
const field=(name,v,label)=>`<label>${label}<input name="system.${name}" value="${esc(v)}"></label>`
const area=(key,value,title)=>`<label>${title}<textarea rows="4" name="system.${key}">${esc(value)}</textarea></label>`
const portrait=d=>`<img class="lng-photo" src="${esc(d.img)}" alt="${esc(d.name)}" data-edit="img" data-action="editImage" title="Choose portrait">`
const title=d=>`<input class="lng-title" name="name" value="${esc(d.name)}" aria-label="Name" required>`
const meta={
agent:['Agency','Occupation','Case notes','Contacts, history and unresolved leads','Badge'],
monster:['Species','Habitat','Instinct','Hunting patterns and special attacks','Weakness'],
entity:['Manifestation','Anchor','Haunting','Manifestation triggers and banishment ritual','Bane'],
npc:['Affiliation','Occupation','Motives','What they know and what they want','Disposition']
}
function track(a,k,n){
 let t=a.system[k]
 return `<label class="lng-track ${k}"><span>${n}</span><div>${num(k+'.value',t.value)} / ${num(k+'.max',t.max,1)}</div><meter value="${Math.min(t.max,t.value)}" min="0" max="${t.max}"></meter></label>`
}
const skillOptions=v=>options(Object.entries(skills).map(([k,[n]])=>[k,n]),v)
const check=(k,t,v)=>'<label class="lng-flag"><input type="checkbox" name="system.'+k+'" '+(v?'checked':'')+'>'+t+'</label>'
const numbers=(s,defs)=>Object.entries(defs).map(([k,[n,hi=999,lo=0]])=>'<label>'+n+num(k,s[k]??lo,lo,hi)+'</label>').join('')
const rawText=(s,defs)=>Object.entries(defs).map(([k,n])=>field(k,s[k],n)).join('')
const prose=(s,defs)=>Object.entries(defs).map(([k,n])=>area('bio.'+k,s.bio?.[k],n)).join('')
function bio(a){
 const s=a.system,[org,job,,,feature]=meta[a.type],d=derive(s,a.items)
 return '<div class="lng-attrs">'+Object.entries(traits).map(([k,n])=>'<div title="'+n+' · '+thresholds(s[k]).join(' / ')+'">'+b('check',k.toUpperCase(),'dice-d20',k)+num(k,s[k],1,99)+'</div>').join('')+'</div>'+
 '<div class="lng-stat">'+Object.entries(measures).map(([k,n])=>'<div>'+n+'<strong>'+d[k]+'</strong></div>').join('')+'</div>'+
 '<div class="lng-two">'+field('group',s.group,org)+field('occupation',s.occupation,job)+field('feature',s.feature,feature)+field('condition',s.condition,'Condition')+Object.entries(identity).map(([k,n])=>field('bio.'+k,s.bio?.[k],n)).join('')+'</div>'+
 '<div class="lng-row">'+b('book','Rulebook','book')+b('export','Export JSON','download')+b('import','Import JSON','upload')+b('bridge','Cloud transfer','cloud')+(game.user.isGM?b('stats','GM overrides','sliders')+b('adopt','Apply derived limits'):'')+'</div>'
}
function skillsTab(a){
 const s=a.system
 return '<div class="lng-row lng-find"><input type="search" data-find placeholder="Find a skill" aria-label="Search skills"><select data-group>'+options(['All','Favorites','Marked',...Object.keys(groups),'Custom'].map(n=>[n,n]),'All')+'</select>'+b('addSkill','Add skill','plus')+'</div><p>Regular / Hard / Extreme · Star to pin a skill. Mark a check for advancement.</p>'+
 Object.entries(statsFor(a)).filter(([k])=>!(k in traits)&&k!=='san').map(([k,[n,v,i]])=>{
 const c=catalog[k],fav=s.favorites?.[k],mark=s.trained?.[k]
 return '<div class="lng-ability" data-grouping="'+(c?.category||'Custom')+'" data-fav="'+!!fav+'" data-train="'+!!mark+'" title="'+esc(c?.description||n)+'">'+b('check',n,i,k)+num(c?'skills.'+k:'extra.'+k+'.value',v,1,99)+'<small>'+thresholds(v).join(' / ')+'</small>'+b('favorites','Favorite','star',k,fav?'icon-only active':'icon-only')+b('trained','Mark advancement','check',k,mark?'icon-only active':'icon-only')+(c?'':b('delSkill','Remove','trash',k,'icon-only'))+'</div>'
 }).join('')
}
function tactics(a){
 return '<div class="lng-row">'+Object.entries({aim:'Aim',cover:'Take cover',retreat:'Retreat',...(game.user.isGM?{bleed:'Tick bleed',stabilize:'Stabilize',end:'End turn'}:{})}).map(([k,n])=>b('tactical',n,'',k)).join('')+Object.entries(a.system.effects||{}).map(([k,v])=>b('expire',v.name+(v.expires?' · R'+v.expires:'')+' ×','',k)).join('')+'</div>'
}
function psychePage(a){
 return '<p>Private history and secrets are stored in the restricted journal. Use the GM check for confidential rolls.</p><div class="lng-row">'+b('private','History & secrets','lock')+b('check','Test Sanity','brain','san')+(game.user.isGM?b('psyche','GM check')+b('group','Selected tokens')+b('recover','Recovery'):'')+'</div>'
}
function powerFields(s){
 return '<div class="lng-two"><label>Required skill<select name="system.skill">'+skillOptions(s.skill)+'</select></label><label>Difficulty<select name="system.difficulty">'+options([[1,'Regular'],[2,'Hard'],[5,'Extreme']],s.difficulty)+'</select></label>'+numbers(s,{cost:['Focus',99],sanityCost:['Sanity'],rounds:['Duration in rounds'],cooldown:['Cooldown in rounds']})+rawText(s,{distance:'Range',duration:'Duration',target:'Target',healing:'Healing dice',failure:'Failure',backlash:'Backlash',critical:'Critical effect'})+'</div>'
}
function firingFields(s,key){
 const firearm=ranged(s[key])
 return `<div class="lng-config">
 <div class="lng-two"><label>Attack skill<select name="system.${key}">${skillOptions(s[key])}</select></label>${field('damage',s.damage,'Damage · e.g. 1d6+1')}</div>
 ${firearm?`<div class="lng-parameters"><label>Loaded${num('ammo',s.ammo,0,s.capacity)}</label>
 <label>Capacity${num('capacity',s.capacity,1)}</label><label>Spare rounds${num('reserve',s.reserve,0,9999)}</label>
 <label>Range (ft)${num('range',s.range,1,9999)}</label></div>`:
 `<label>Reach (ft)${num('reach',s.reach,1,100)}</label>`}
 <details><summary>Weapon properties</summary><div class="lng-two">${rawText(s,{category:'Category',damageType:'Damage type',special:'Special properties'})}${numbers(s,{attacks:['Attacks per turn',12,1],penetration:['Penetration'],...(firearm?{maxRange:['Max ft (0 = 4×)',39996],reloadCost:['Reload actions',12,1],malfunction:['Jam on',100,1]}:{})})}${firearm?check('jammed','Jammed',s.jammed):''}${key==='skill'?check('equipped','Equipped',s.equipped):field('weaponImage',s.weaponImage,'Weapon image path')}</div></details></div>`
}
function inventory(a,type){
 return a.items.filter(i=>i.type===type).map(i=>{
  const w=i.system,shot=type==='weapon'&&ranged(w.skill)
  const desc=type==='power'?w.cost+' Focus':type==='weapon'?w.damage+' · '+(shot?w.ammo+'/'+w.capacity+' loaded · '+w.reserve+' spare':w.reach+' ft reach'):'× '+w.quantity
  return `<div class="lng-item"><img src="${esc(i.img)}" alt=""><div><strong>${esc(i.name)}</strong><small>${esc(desc)}</small></div>
  ${shot?b('reload','Reload','rotate-right',i.id,'icon-only'):''}
  ${b('use',type==='weapon'?(shot?'Shoot':'Fight'):type==='power'?'Channel':'Use','dice-d20',i.id)}${b('open','Edit','pen',i.id,'icon-only')}${b('delete','Delete','trash',i.id,'icon-only')}</div>`
 }).join('')
}
function actions(a){
 const s=a.system,shot=ranged(s.attack),w=readyWeapon(a,'fight')
 return `${tactics(a)}<div class="lng-sheet-fight"><div><small>Signature ${shot?'firearm':'attack'}</small><h3>${esc(s.weapon)}</h3></div>
 ${b('attack',shot?'Shoot':'Fight',shot?'crosshairs':'hand-fist','main','primary')}
 ${shot?b('reload','Reload','rotate-right','main'):''}${w?.id!=='main'&&w?.id!=='fists'?b('attack',w.name,'hand-fist',w.id):''}
 ${s.weapon.toLowerCase()!=='unarmed'?b('attack','Unarmed','hand-fist','fists'):''}</div>
 <details><summary>Signature weapon settings</summary>${field('weapon',s.weapon,'Weapon or attack')}
 ${firingFields(s,'attack')}</details>
 <div class="lng-row">${b('check','Dodge','shield-halved','dodge')}${b('check','First Aid','kit-medical','aid')}${b('adjust','Damage / heal','heart-pulse')}</div>
 <h3>Weapons</h3>${inventory(a,'weapon')}<div class="lng-row">${b('create','Add firearm','plus','weapon')}${b('create','Add close weapon','plus','close')}</div>
 <div class="lng-row">${['parry','block','grapple','disarm','counter'].map(k=>b('check',skills[k][0],'',k)).join('')}</div>`
}
function magic(a){
 return `<p>Channeling ${a.system.skills.channel}% · Spend Focus on every attempt.</p>${Object.entries(powers).map(([k,p])=>`<article>${b('power',p.name+' · '+p.cost+' FP','wand-magic-sparkles',k)}<p>${esc(p.desc)} ${esc(p.damage||'')}<br><small>${esc([p.distance,p.target,p.duration,p.cooldown+' round cooldown',p.critical,p.backlash].join(' · '))}</small></p></article>`).join('')}<h3>Learned powers</h3>${inventory(a,'power')}${b('create','New power','plus','power')}`
}
const setup={classes:['lng-window'],position:{width:860,height:750},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false}}
const parts={main:{template:ROOT+'sheet.hbs',scrollable:['.lng-scroll']}}
export class Dossier extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2){
 static DEFAULT_OPTIONS=setup
 static PARTS=parts
 page='bio'
 async _prepareContext(opts){
 const ctx=await super._prepareContext(opts),a=this.actor,s=a.system
 const tabs={bio:['Overview',bio],skills:['Skills',skillsTab],combat:['Combat',actions],inventory:['Inventory',a=>inventory(a,'weapon')+inventory(a,'gear')+b('create','Add equipment','plus','gear')+area('pack',s.pack,'Inventory notes')]}
 Object.assign(tabs,{psych:['Psychology',psychePage],journal:['Journal',a=>area('notes',s.notes,meta[a.type][2]+' · '+meta[a.type][3])+prose(s,{clues:'Clues and evidence',links:'Relationships'})+b('private','Personal secrets','lock')],background:['Background',()=>prose(s,history)],token:['Token',tokenPage]})
 if(gifted(a))tabs.powers=['Abilities',magic]
 if(!tabs[this.page])this.page='bio'
 const call=a.type==='agent'?`<select name="system.calling" aria-label="Agent class">${options(['Investigator','Medium','Enforcer','Scholar','Physician','Scout'].map(k=>[k,k]),s.calling)}</select>`:`<span>${esc(s.occupation||meta[a.type][2])}</span>`
 ctx.body=`<section class="lng-frame ${a.type}"><div class="lng-id">${portrait(a)}<div><small>Ladies &amp; Gentlemen &nbsp; ◆ &nbsp; ${roles[a.type]}</small>${title(a)}${call}</div>${b('adjust','Adjust','sliders','','icon-only')}</div>
 <div class="lng-attrs">${track(a,'health','Hit points')}${track(a,'sanity',a.type==='entity'?'Stability':'Sanity')}${track(a,'focus','Focus')}</div>
 <div class="lng-tabs">${Object.entries(tabs).map(([k,[n]])=>b('tab',n,'',k,k===this.page?'active':'')).join('')}</div>
 <div class="lng-scroll">${tabs[this.page][1](a)}</div></section>`
 return ctx
 }
 async _processSubmitData(e,form,data,opts){
 const s=data.system
 if(s?.capacity!=null&&s.ammo!=null)s.ammo=Math.min(s.ammo,s.capacity)
 if(s?.damage&&!damageOK(s.damage))return warn('Use damage such as 1d8 or 2d6+1.')
 for(let k of ['health','sanity','focus'])if(s?.[k])s[k].value=Math.min(+s[k].value,+s[k].max)
 return super._processSubmitData(e,form,data,opts)
 }
 async _onRender(ctx,opts){
 await super._onRender(ctx,opts)
 const el=this.element.querySelector('.lng-sheet')
 el.querySelectorAll('[data-lng=tab]').forEach(t=>t.disabled=false)
 el.querySelectorAll('[data-prop]').forEach(t=>t.onchange=e=>{e.stopPropagation();safe(()=>prop(this.actor,t))})
 const q=el.querySelector('[data-find]'),g=el.querySelector('[data-group]')
 if(q){
  q.value=this.search||'';g.value=this.filterBy||'All'
  const filter=()=>{this.search=q.value;this.filterBy=g.value
   for(const row of el.querySelectorAll('[data-grouping]')){
    row.hidden=!row.textContent.toLowerCase().includes(q.value.toLowerCase())||!(g.value==='All'||g.value===row.dataset.grouping||g.value==='Favorites'&&row.dataset.fav==='true'||g.value==='Marked'&&row.dataset.train==='true')
   }}
  q.oninput=g.onchange=filter;filter()
 }
 el.onclick=e=>{const key=e.target.closest('[data-lng]')?.dataset;if(key)safe(()=>this.doAction(key.lng,key.arg))}
 }
 async doAction(cmd,k){
 const a=this.actor
 if(cmd==='tab'){this.page=k;return this.render()}
 if(cmd==='open')return a.items.get(k).sheet.render({force:true})
 if(!this.isEditable||!a.isOwner)return warn('You need permission to edit this sheet.')
 if(cmd==='bridge')return bridge(a)
 if(cmd==='book')return book()
 if(['art','portrait','token','preview','resetToken','sync','syncAll'].includes(cmd))return tokenAction(a,cmd)
 if(cmd==='private')return confidential(a)
 if(['group','recover','psyche'].includes(cmd))return psyche(a,cmd==='group',cmd==='recover')
 if(cmd==='tactical')return tactical(a,k)
 if(cmd==='expire')return a.update({['system.effects.-='+k]:null})
 if(['import','export'].includes(cmd))return transfer(a,cmd==='export')
 if(['trained','favorites'].includes(cmd))return a.update({['system.'+cmd+'.'+k]:!a.system[cmd]?.[k]})
 if(cmd==='stats'&&game.user.isGM){
 const f=await input('GM adjustments','<p>Clear a field to restore its formula.</p>'+Object.entries(measures).map(([k,n])=>'<label>'+n+'<input type="number" name="'+k+'" value="'+esc(a.system.overrides?.[k]??'')+'"></label>').join(''))
 if(f)return a.update(Object.fromEntries(Object.keys(measures).map(k=>['system.overrides.'+k,f[k]??''])))
 }
 if(cmd==='adopt'&&game.user.isGM&&await dialogs().confirm({window:{title:'Adopt new limits?'},content:'Current points above a new maximum will be reduced. Dodge becomes base Dodge.'})){
 const d=derive(a.system,a.items),p={'system.skills.dodge':Math.max(1,Math.min(99,d.dodgeBase))}
 for(const [k,v] of Object.entries({health:d.hp,focus:d.fp,sanity:d.san})){p['system.'+k+'.max']=v;p['system.'+k+'.value']=Math.min(v,a.system[k].value)}
 return a.update(p)
 }
 if(cmd==='adjust')return adjust(a)
 if(cmd==='check')return roll(a,k)
 if(cmd==='power')return roll(a,'channel',{power:k})
 if(cmd==='reload')return reload(a,k)
 if(cmd==='attack')return attack(a,{id:k,quick:false})
 if(cmd==='use')return a.items.get(k)?.type==='weapon'?attack(a,{id:k,quick:false}):useItem(a,k)
 if(cmd==='create'){
 const close=k==='close'
 const [item]=await a.createEmbeddedDocuments('Item',[{type:close?'weapon':k,name:{weapon:'New firearm',close:'New close weapon',gear:'New equipment',power:'New power'}[k],system:close?{skill:'fight',damage:'1d6'}:{}}])
 if(item?.type==='weapon')equip(a,close?'fight':'shoot',item.id)
 return item?.sheet.render({force:true})
 }
 if(cmd==='delete'&&await dialogs().confirm({window:{title:'Remove item'},content:'<p>Remove '+esc(a.items.get(k).name)+'?</p>',rejectClose:false}))return a.deleteEmbeddedDocuments('Item',[k])
 if(cmd==='addSkill'){
 let f=await input('New skill','<label>Name<input name="label" maxlength="40" required></label><label>Rating<input type="number" name="rating" min="1" max="99" value="40" required></label>','Add')
 if(f?.label?.trim()&&+f.rating>=1&&+f.rating<=99)return a.update({['system.extra.custom'+foundry.utils.randomID()]:{name:f.label.trim(),value:Math.round(+f.rating)}})
 }
 if(cmd==='delSkill'&&/^custom[a-z0-9]+$/i.test(k))return a.update({['system.extra.-='+k]:null})

 }
}
export class PropertySheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2){
 static DEFAULT_OPTIONS={...setup,position:{width:500,height:560}}
 static PARTS=parts
 async _prepareContext(opts){
 const ctx=await super._prepareContext(opts),i=this.item,s=i.system
 ctx.body=`<div class="lng-scroll"><div class="lng-id">${portrait(i)}<div><small>${i.type}</small>${title(i)}</div></div>
 ${i.type==='weapon'?firingFields(s,'skill'):''}
 ${i.type==='power'?powerFields(s):''}
 ${i.type==='gear'?numbers(s,{quantity:['Quantity'],protection:['Protection']})+check('equipped','Equipped',s.equipped):i.type==='power'?field('damage',s.damage,'Damage formula · optional'):''}
 ${area('desc',s.desc,'Effect and notes')}</div>`
 return ctx
 }
 async _processSubmitData(e,form,data,opts){
 if(data.system?.capacity!=null&&data.system.ammo!=null)data.system.ammo=Math.min(data.system.ammo,data.system.capacity)
 if((data.system?.damage||this.item.type==='weapon')&&!damageOK(data.system?.damage))return warn('Use damage such as 1d6+2.')
 return super._processSubmitData(e,form,data,opts)
 }
}

