import {bindDossier,binderMarkup,fileHeading,pager} from './binder.mjs'
import {readNotes,inks,strokePath} from './notebook.mjs'
import {loadsFor,loadName,pools,defenses,poolName,gearPool,tierName} from './defense.mjs'
import {relicMark} from './relic-marks.mjs'
import {emblem} from './insignia.mjs'
import {gear,itemFor,keyFor,shelfFor,equipmentShelves,professions,index,career,talentFor,recommendations} from './library.mjs'
import {branches,byCode,profile} from './branches.mjs'
import {pace,setPace,clearCondition} from './combat.mjs'
import {traits,identity,history,groups,catalog,measures,derive,thresholds,ranged} from './ledger.mjs'
import {tokenPage,tokenAction,prop} from './tokens.mjs'
import {confidential,psyche,tactical,transfer,book,bridge} from './operations.mjs'
import {formOf,loaded,relicOf} from './relics.mjs'
import {attack,reload,equip,readyWeapon,changeForm} from './combat.mjs'
import {ROOT,roles,skills,powers,gifted,powerStatus,esc,button as b,options,icon,dialogs,warn,safe,input,statsFor,damageOK} from './rules.mjs'
import {roll,adjust,usePackItem} from './actions.mjs'
const {api,sheets}=foundry.applications
const num=(k,v,min=0,max=999,label='')=>`<input type="number"${label?' aria-label="'+esc(label)+'"':''} name="system.${k}" data-dtype="Number" value="${Number(v)}" min="${min}" max="${max}" required>`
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
 return `<div class="lng-track ${k}"><span class="lg-stat-title"><i class="lg-mark" aria-hidden="true"></i>${n}</span><div>${num(k+'.value',t.value,0,999,n)} / ${num(k+'.max',t.max,1,999,'Maximum '+n)}</div><meter aria-label="${n}" value="${Math.min(t.max,t.value)}" min="0" max="${t.max}"></meter></div>`
}
const skillOptions=v=>options(Object.entries(skills).map(([k,[n]])=>[k,n]),v)
const check=(k,t,v)=>'<label class="lng-flag"><input type="checkbox" name="system.'+k+'" '+(v?'checked':'')+'>'+t+'</label>'
const numbers=(s,defs)=>Object.entries(defs).map(([k,[n,hi=999,lo=0]])=>'<label>'+n+num(k,s[k]??lo,lo,hi)+'</label>').join('')
const rawText=(s,defs)=>Object.entries(defs).map(([k,n])=>field(k,s[k],n)).join('')
const prose=(s,defs)=>Object.entries(defs).map(([k,n])=>area('bio.'+k,s.bio?.[k],n)).join('')
function filedNotes(s){
 const notes=readNotes(s.bio)
 if(!notes.length)return ''
 return '<h3>Field notes</h3>'+notes.map(note=>'<details><summary>'+esc(note.title||'Untitled field note')+
  '</summary><p style="white-space:pre-wrap">'+esc(note.body)+'</p>'+
  (note.lines.length?'<svg role="img" aria-label="Field sketch" style="width:100%;background:#f3e7c9" viewBox="0 0 800 380">'+
    note.lines.map(line=>'<path fill="none" stroke="'+inks[line[0]]+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="'+strokePath(line)+'"/>').join('')+'</svg>':'')+'</details>').join('')
}
function bio(a){
 const s=a.system,[org,job,,,feature]=meta[a.type],d=derive(s,a.items)
 return fileHeading(a)+'<h3 class="lg-rule">'+(a.type==='agent'?'Personal details':'Identification')+'</h3><div class="lng-two">'+(a.type==='agent'?'<label>Branch<select data-office>'+options([['',s.group||'Choose a branch'],...branches.map(x=>[x.code,x.country+' · '+x.city])],s.bio.branch)+'</select></label>'+field('bio.department',s.bio.department,'Department')+field('bio.specialty',s.bio.specialty,'Specialty'):'')+field('group',s.group,org)+field('occupation',s.occupation,job)+field('feature',s.feature,feature)+field('condition',s.condition,'Condition')+Object.entries(identity).map(([k,n])=>field('bio.'+k,s.bio?.[k],n)).join('')+'</div>'+
 '<h3 class="lg-rule">Characteristics</h3><div class="lng-attrs">'+Object.entries(traits).map(([k,n])=>'<div title="'+n+' · '+thresholds(s[k]).join(' / ')+'">'+b('check',k.toUpperCase(),'dice-d20',k)+num(k,s[k],1,99,n)+'</div>').join('')+'</div>'+
 '<h3 class="lg-rule">Calculated values</h3>'+'<div class="lng-stat">'+Object.entries(measures).map(([k,n])=>'<div>'+n+'<strong>'+d[k]+'</strong></div>').join('')+'</div>'+
 '<div class="lng-row lng-file-tools">'+b('book','Rulebook','book')+b('library','Compendium','book-open')+(a.type==='agent'?b('kit','Starter package','suitcase'):'')+b('bridge','Cloud transfer','cloud')+(game.user.isGM?b('stats','GM overrides','sliders')+b('adopt','Apply derived limits'):'')+'</div>'
}
function skillsTab(a){
 const s=a.system,suggested=recommendations(a)
 return '<div class="lng-row lng-find"><input type="search" data-find placeholder="Find a skill" aria-label="Search skills"><select data-group aria-label="Skill filter">'+options(['All',...(suggested.length?['Calling']:[]),'Favorites','Marked',...Object.keys(groups),'Custom'].map(n=>[n,n]),'All')+'</select>'+b('addSkill','Add skill','plus')+'</div><p>Regular / Hard / Extreme · Roll the skill name. Star to pin. Check to review after the case.</p>'+
 Object.entries(statsFor(a)).filter(([k])=>!(k in traits)&&k!=='san').map(([k,[n,v,i]])=>{
 const c=catalog[k],fav=s.favorites?.[k],mark=s.trained?.[k]
 return '<div class="lng-ability" data-calling="'+suggested.includes(k)+'" data-grouping="'+(c?.category||'Custom')+'" data-fav="'+!!fav+'" data-train="'+!!mark+'" title="'+esc(c?.description||n)+'">'+b('check',n,i,k)+num(c?'skills.'+k:'extra.'+k+'.value',v,1,99,n)+'<small class="lng-breakdown">'+thresholds(v).map((n,j)=>'<span><em>'+['Reg','Hard','Ext'][j]+'</em>'+n+'</span>').join('')+'</small>'+b('favorites',(fav?'Unpin ':'Pin ')+n,'star',k,fav?'icon-only active':'icon-only')+b('trained',(mark?'Clear advancement for ':'Mark advancement for ')+n,'check',k,mark?'icon-only active':'icon-only')+(c?'':b('delSkill','Remove','trash',k,'icon-only'))+'</div>'
 }).join('')+'<p data-no-skills role="status" hidden>No matching skills. Clear the search or choose All.</p>'
}
function tactics(a){
 return '<div class="lng-row">'+Object.entries({aim:'Aim',cover:'Take cover',retreat:'Retreat',...(game.user.isGM?{bleed:'Tick bleed',stabilize:'Stabilize'}:{})}).map(([k,n])=>b('tactical',n,'',k)).join('')+Object.entries(a.system.effects||{}).map(([k,v])=>b('expire',v.name+(v.expires?' · R'+v.expires:'')+' ×','',k)).join('')+'</div>'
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
 ${firearm?`<div class="lng-parameters"><label>${s.relic==='regulators'?'Mother':'Loaded'}${num('ammo',s.ammo,0,s.capacity)}</label>
 ${s.relic==='regulators'?'<label>Father'+num('partnerAmmo',s.partnerAmmo,0,7)+'</label>':''}
 <label>Capacity${s.relic==='regulators'?'7 each':num('capacity',s.capacity,1)}</label><label>Spare rounds${num('reserve',s.reserve,0,9999)}</label>
 <label>Range (ft)${num('range',s.range,1,9999)}</label></div>`:
 `<label>Reach (ft)${num('reach',s.reach,1,100)}</label>`}
 <details><summary>Weapon properties</summary><div class="lng-two">${rawText(s,{category:'Category',damageType:'Damage type (Energy tests shields)',special:'Special properties'})}${firearm&&!s.relicLoad?'<label>Default ammunition<select name="system.ammoType">'+options(loadsFor(s[key]).map(n=>[n,loadName(n)]),s.ammoType)+'</select></label>':''}${numbers(s,{attacks:['Attacks per turn',12,1],...(firearm?{maxRange:['Max ft (0 = 4×)',39996],reloadCost:['Reload actions',12,1],malfunction:['Jam on',100,1]}:{})})}${firearm?check('jammed','Jammed',s.jammed):''}${key==='skill'?check('equipped','Equipped',s.equipped):field('weaponImage',s.weaponImage,'Weapon image path')}</div></details></div>`
}
function inventory(a,type){
 return Array.from(a.items).filter(i=>type?i.type===type:i.type!=='power').sort((a,b)=>a.sort-b.sort).map(i=>{
 const s=i.system,w=i.type==='weapon',p=i.type==='power',shot=w&&ranged(s.skill)
 const relic=relicOf(s),mode=formOf(s),key=keyFor(i),entry=gear[key]
 const reusable=entry?.category==='Gadgets'||entry?.activation||entry?.category==='Artifacts'||entry?.category==='Weapons'&&!w
 const armor=gearPool(i)
 const desc=p?s.cost+' Focus':w?s.damage+' · '+(statsFor(a)[s.skill]?.[1]||0)+'% · '+(shot?loaded(s)+'/'+s.capacity+' · '+(relic?.reload&&s.relic!=='regulators'?relic.reload:s.reserve+' spare')+' · '+s.range+' ft':s.reach+' ft reach'):relic?.rites?'Reusable scripture':armor?poolName(armor)+' · '+tierName(Math.min(s.protection,2))+' · '+(Math.min(2,s.protection)*5)+' charges':reusable?'Reusable · '+entry.facts.Skill:entry?.recovery?entry.facts.Recovery+' · '+entry.facts.Skill+' · × '+s.quantity:'× '+s.quantity
 return '<section class="lng-cargo" title="'+esc(s.desc||desc)+'" draggable="true" data-cargo="'+i.id+'" data-type="'+(relic||entry?.category==='Weapons'?'weapon':i.type)+'" data-shelf="'+esc(entry?shelfFor(entry):'')+'" data-equipped="'+s.equipped+'" data-star="'+s.favorite+'"><div class="lng-item">'+
 (i.img&&!i.img.startsWith('icons/svg/')?'<img src="'+esc(i.img)+'" alt="">':key?relicMark(key,relic?.order):emblem(w?'Weapons':p?'Abilities':'Equipment'))+'<div><strong>'+esc(i.name)+(mode?' · '+esc(mode.label)+(s.relicLoad?' · '+esc(s.relicLoad):''):'')+'</strong><small>'+esc(desc)+(s.equipped&&!p?' · Equipped':'')+'</small></div>'+
 (armor&&(!entry?.activation||!s.equipped)||w&&!s.equipped?'':b('use',w?'Attack':p?'Channel':relic?.rites?'Invoke':entry?.supply?'To reserve':reusable?'Check':'Use','dice-d20',i.id))+(shot&&s.equipped?b('reload','Reload','rotate-right',i.id):'')+
 (!p?b('dress',s.equipped?'Unequip':'Equip','',i.id):'')+b('pin','Favorite','star',i.id,s.favorite?'icon-only active':'icon-only')+'</div>'+
 (relic?'<div class="lng-row lng-relic">'+(mode?b('form','Change form','arrows-rotate',i.id):'')+
 '<small>'+esc(relic.order+' · '+(s.relic==='regulators'?'Mother '+s.ammo+'/7 · Father '+s.partnerAmmo+'/7 · ':'')+relic.rule)+'</small></div>':'')+
 '<details><summary>Inspect · '+s.weight+' lb each</summary><p>'+esc(s.desc||'Add details with Edit.')+'</p><div class="lng-row">'+b('open','Edit','pen',i.id)+(!w&&!p&&!relic?b('stack','Add one','plus',i.id):'')+b('delete','Remove','trash',i.id)+'</div></details></section>'
 }).join('')
}
function chargeTracks(a){
 const guard=defenses(a.system,a.items)
 return '<div class="lng-two lg-tracks">'+pools.map(k=>{
  const {left,max,tier}=guard[k]
  return '<div><strong>'+poolName(k)+' · '+tierName(tier)+'</strong> · '+(k==='shield'?'Energy':'Physical')+
   (max?'<meter min="0" max="'+max+'" value="'+left+'" aria-label="'+poolName(k)+' charges"></meter><span>'+left+' / '+max+' charges</span>':'<p>Equip a matching item.</p>')+'</div>'
 }).join('')+'</div><details><summary>Manage charges</summary><p>Record charges spent with GM approval. Set spent to 0 to restore. Changing equipment keeps the count.</p><div class="lng-two">'+numbers(a.system,{armorSpent:['Armor spent',10],shieldSpent:['Shield spent',10]})+'</div></details>'
}
function actions(a){
 const s=a.system,shot=ranged(s.attack)
 const lbs=Array.from(a.items).reduce((m,i)=>m+i.system.weight*(i.type==='gear'?i.system.quantity:1),0)
 return chargeTracks(a)+'<div class="lng-row"><strong>'+esc(s.weapon)+'</strong> · '+esc(s.damage)+' · '+(statsFor(a)[s.attack]?.[1]||0)+'% · '+(shot?s.ammo+'/'+s.capacity+' · '+s.range+' ft':s.reach+' ft')+b('attack','Attack','crosshairs','main','primary')+(shot?b('reload','Reload','rotate-right','main'):'')+b('check','Dodge','shield-halved','dodge')+'</div>'+
 '<details><summary>Signature weapon &amp; tactics</summary>'+field('weapon',s.weapon,'Weapon or attack')+firingFields(s,'attack')+
 '<div class="lng-row">'+(s.weapon.toLowerCase()==='unarmed'?'':b('attack','Unarmed','hand-fist','fists'))+b('pace','Quick attacks')+b('pace','Tactical attacks','','tactical')+b('check','First Aid','kit-medical','aid')+'</div>'+tactics(a)+'</details>'+
 '<div class="lng-row lng-find"><input type="search" data-pack aria-label="Search inventory" placeholder="Find equipment"><select data-sort aria-label="Inventory filter">'+options([['','All items'],['weapon','Weapons'],['gear','Gear'],['star','Favorites'],['equipped','Equipped'],...Object.keys(equipmentShelves).filter(g=>g!=='Weapons').map(g=>[g,g])],'')+'</select>'+b('supply','Add from catalog','plus')+'</div>'+
 '<small>Pack · '+Number(lbs.toFixed(2))+' / '+derive(s,a.items).carry+' lb · Edit to reorder or remove items</small>'+
 (inventory(a)||'<p>Your pack is empty. Add equipment from the catalog.</p>')+'<details><summary>Custom items &amp; notes</summary><div class="lng-row">'+b('create','Firearm','plus','weapon')+b('create','Close weapon','plus','close')+b('create','Gear','plus','gear')+'</div>'+area('pack',s.pack,'Inventory notes')+'</details>'
}
function calling(a){
 const t=talentFor(a)
 const talent=t?'<h3>'+esc(t.key)+' · optional class talent</h3>'+
  b('talent',t.name+' · '+catalog[t.skill].name+' '+t.rating+'%','star')+
  '<p>'+esc(t.description)+' '+esc(t.detail)+'</p><p>Passive · '+esc(t.facts.Passive)+'</p>':''
 return talent+(gifted(a)?magic(a):(t?'':'<p>Use Skills to roll this subject’s specializations. Record unusual abilities in Notes.</p>'))
}
function giftButton(a,k,p){
 const state=powerStatus(a,k)
 const button=b('power',p.name+' · '+p.cost+' FP · '+(state.reason||state.after+' FP after cost'),'wand-magic-sparkles',k)
 return state.ready?button:button.replace('<button','<button disabled')
}
function magic(a){
 return `<p>Channeling ${a.system.skills.channel}% · ${Object.keys(powers).filter(k=>powerStatus(a,k).ready).length} of ${Object.keys(powers).length} gifts ready · Spend Focus on every attempt.</p>${Object.entries(powers).map(([k,p])=>`<article>${giftButton(a,k,p)}<p>${esc(p.desc)} ${esc(p.damage||'')}<br><small>${esc([p.distance,p.target,p.duration,p.cooldown?p.cooldown+' round cooldown':'',p.critical,p.backlash].filter(Boolean).join(' · '))}</small></p></article>`).join('')}<h3>Learned powers</h3>${inventory(a,'power')}${b('create','New power','plus','power')}`
}
const setup={classes:['lng-window'],position:{width:860,height:750},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false}}
const parts={main:{template:ROOT+'sheet.hbs',scrollable:['.lng-scroll']}}
function serviceLog(a){
 const marked=Object.entries(statsFor(a)).filter(([k])=>a.system.trained?.[k]).map(([,v])=>esc(v[0])+' '+v[1]+'%')
 return '<h3 class="lg-rule">After the case</h3><p class="lng-review">'+(marked.length?'Marked for review · '+marked.join(' · '):'Mark skills for review with the check beside a roll.')+'</p>'+
 '<div class="lng-two">'+prose(a.system,{advancement:'Experience and skill changes',talentLog:'Talents earned'})+'</div>'
}
export class Dossier extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2){
 static DEFAULT_OPTIONS={...setup,position:{width:960,height:810}}
 static PARTS=parts
 page='bio'
 editing=false
 file={open:false,focus:{tab:'bio'}}
 async _onClose(options){
  this.binding?.destroy()
  this.binding=null
  this.file={open:false,focus:{tab:'bio'}}
  this.page='bio'
  this.editing=false
  await super._onClose(options)
 }
 async _prepareContext(opts){
 if(typeof document!=='undefined')this.turning??=await import('./binder-turn.mjs')
 const ctx=await super._prepareContext(opts),a=this.actor,s=a.system,guard=defenses(s,a.items)
 const tabs={bio:['Overview',bio],skills:['Skills',skillsTab],inventory:['Inventory',actions],powers:['Abilities',calling],journal:['Notes',()=>filedNotes(s)+area('notes',s.notes,meta[a.type][2]+' · '+meta[a.type][3])+'<div class="lng-two">'+prose(s,{clues:'Clues and evidence',links:'Contacts',allies:'Allies',rivals:'Rivals',affiliations:'Affiliations',psyche:'Condition history'})+'</div>'+(a.type==='agent'?serviceLog(a):'')+'<details><summary>Background</summary>'+prose(s,{...history,motivation:'Motivation',experience:'Encounters',assignment:'Assignment'})+'</details>'+psychePage(a)],token:['Token',tokenPage]}
 if(!tabs[this.page])this.page='bio'
 const call=a.type==='agent'?`<select name="system.calling" aria-label="Agent class">${options(['Investigator','Medium','Enforcer','Scholar','Physician','Scout'].map(k=>[k,k]),s.calling)}</select>`:`<span>${esc(s.occupation||meta[a.type][2])}</span>`
 ctx.body=`<section class="lng-frame lng-bound ${a.type}" data-mode="${this.editing?'edit':'play'}"><div class="lng-id">${this.editing?portrait(a):'<img class="lng-photo" src="'+esc(a.img)+'" alt="'+esc(a.name)+'">'}
 <div class="lng-profile"><small>Ladies &amp; Gentlemen &nbsp; ◆ &nbsp; ${roles[a.type]}</small>${title(a)}
 <div class="lng-post">${call}${s.group?'<span title="'+esc(s.group)+'">'+esc(s.group)+'</span>':''}${s.condition?b('conditions',s.condition,'heart-pulse'):''}</div></div>
 <div class="lng-credentials"><div class="lng-luck"><i class="lg-clock" aria-hidden="true"></i><span>Luck <strong>${s.luck}</strong></span></div>
 <div>${this.isEditable&&a.isOwner?b('mode',this.editing?'Done':'Edit sheet',this.editing?'check':'pen','','lng-mode'):''}${b('adjust','Adjust','sliders','','icon-only')}</div></div></div>
 <div class="lng-attrs">${track(a,'health','Hit points')}${track(a,'sanity',a.type==='entity'?'Stability':'Sanity')}${track(a,'focus','Focus')}</div>
 <div class="lg-guard-line"><b>Armor Rating ${guard.armor.tier}</b><span>Armor ${guard.armor.left} / ${guard.armor.max}</span><span>Shield ${guard.shield.left} / ${guard.shield.max}</span></div>
 <div class="lng-tabs">${Object.entries(tabs).map(([k,[n]])=>b('tab',n,'',k,k===this.page?'active':'')).join('')}</div>
 <div class="lng-strip">${pager}
 <span>${this.editing?'Editing':'Play view'}</span>
 ${a.isOwner&&!a.isToken?b('export','Export JSON','download')+b('import','Import JSON','upload'):''}
 ${a.isToken?'<small>Open the world Actor to transfer a dossier.</small>':''}
 ${game.modules?.get?.('lng-salon')?.api?b('salon','Effects','wand-magic-sparkles'):''}
 ${b('guide','Play guide','book-open','roleplay')}</div>
 ${binderMarkup(a,tabs)}</section>`
 return ctx
 }
 async _processSubmitData(e,form,data,opts){
 if(!this.editing)return
 const s=data.system
 if(s?.capacity!=null&&s.ammo!=null)s.ammo=Math.min(s.ammo,s.capacity)
 if(s?.damage&&!damageOK(s.damage))return warn('Use damage such as 1d8 or 2d6+1.')
 for(let k of ['health','sanity','focus'])if(s?.[k])s[k].value=Math.min(+s[k].value,+s[k].max)
 return super._processSubmitData(e,form,data,opts)
 }
 async _onRender(ctx,opts){
 this.binding?.destroy()
 await super._onRender(ctx,opts)
 const el=this.element.querySelector('.lng-sheet')
 if(!this.editing){
  el.querySelectorAll('input[name],select[name],textarea[name],[data-office],[data-prop]').forEach(t=>{
   if(t.matches('textarea,input:not([type=checkbox])'))t.readOnly=true
   else t.disabled=true
  })
  el.querySelectorAll('[data-cargo]').forEach(row=>row.draggable=false)
  for(const cmd of ['create','open','delete','addSkill','delSkill','stack','stats','adopt','portrait','token','resetToken','square','art','sync','syncAll']){
   el.querySelectorAll('[data-lng="'+cmd+'"]').forEach(t=>t.hidden=true)
  }
 }
 el.querySelectorAll('[data-lng=tab],[data-binding],[data-folio],[data-edge],[data-find],[data-group],[data-pack],[data-sort],[data-lng=guide]').forEach(t=>t.disabled=false)
 el.querySelectorAll('[data-prop]').forEach(t=>t.onchange=e=>{e.stopPropagation();safe(()=>prop(this.actor,t))})
 const q=el.querySelector('[data-find]'),g=el.querySelector('[data-group]')
 if(q){
  q.value=this.search||'';g.value=this.filterBy||'All'
  if(!g.value)g.value='All'
  const filter=()=>{this.search=q.value;this.filterBy=g.value
   for(const row of el.querySelectorAll('[data-grouping]')){
    row.hidden=!(row.textContent+' '+row.title+' '+row.dataset.grouping).toLowerCase().includes(q.value.trim().toLowerCase())||!(g.value==='All'||g.value===row.dataset.grouping||g.value==='Calling'&&row.dataset.calling==='true'||g.value==='Favorites'&&row.dataset.fav==='true'||g.value==='Marked'&&row.dataset.train==='true')
   }
   el.querySelector('[data-no-skills]').hidden=!!el.querySelector('[data-grouping]:not([hidden])')
  }
  q.oninput=g.onchange=e=>{filter();this.binding.reflow(e.target)};filter()
 }
 const office=el.querySelector('[data-office]')
 if(office)office.onchange=e=>{e.stopPropagation();const b=byCode[office.value];if(this.isEditable)safe(()=>this.actor.update({'system.bio.branch':office.value,'system.group':b?profile(b).alias:''}))}
 const finder=el.querySelector('[data-pack]'),order=el.querySelector('[data-sort]')
 if(finder){
 finder.value=this.findKit||'';order.value=this.kitSort||''
 const rows=Array.from(el.querySelectorAll('[data-chapter=inventory] [data-cargo]'))
 const filter=()=>{this.findKit=finder.value;this.kitSort=order.value
 for(const row of rows)row.hidden=!(row.textContent+' '+row.dataset.shelf).toLowerCase().includes(finder.value.toLowerCase())||!!order.value&&order.value!==row.dataset.type&&order.value!==row.dataset.shelf&&row.dataset[order.value]!=='true'}
 finder.oninput=order.onchange=e=>{filter();this.binding.reflow(e.target)};filter()
 if(this.isEditable&&this.editing)for(const row of rows){
 row.ondragstart=e=>{this.dragged=row.dataset.cargo;e.dataTransfer.setData('text/plain',this.dragged);e.stopPropagation()}
 row.ondragover=e=>{if(this.dragged)e.preventDefault()}
 row.ondragend=()=>{this.dragged=null}
 row.ondrop=e=>{if(!this.dragged)return;e.preventDefault();e.stopPropagation()
 const list=rows.map(x=>x.dataset.cargo),idx=list.indexOf(this.dragged),end=list.indexOf(row.dataset.cargo)
 this.dragged=null;if(idx<0||idx===end)return
 list.splice(end,0,...list.splice(idx,1));safe(()=>this.actor.updateEmbeddedDocuments('Item',list.map((_id,i)=>({_id,sort:(i+1)*10000}))))}
 }}
 if(this.file.focus.tab!==this.page)this.file={open:true,focus:{tab:this.page}}
 if(this.editing)this.file.open=true
 this.binding=bindDossier(el,this.file,tab=>this.page=tab,this.turning)
 el.onclick=e=>{const key=e.target.closest('[data-lng]')?.dataset;if(key)safe(()=>this.doAction(key.lng,key.arg))}
 }
 async doAction(cmd,k){
 const a=this.actor
 if(cmd==='tab')return this.binding.go(k)
 if(cmd==='guide')return window.open(ROOT+'rulebook.html#rules/guide/'+encodeURIComponent(k),'_blank','noopener')
 if(cmd==='salon')return game.modules?.get?.('lng-salon')?.api?.run('effects')
 if(cmd==='open')return a.items.get(k).sheet.render({force:true})
 if(!this.isEditable||!a.isOwner)return warn('You need permission to edit this sheet.')
 if(cmd==='mode'){this.editing=!this.editing;return this.render({force:true})}
 if(cmd==='library')return window.open(ROOT+'rulebook.html#compendium','_blank','noopener')
 if(cmd==='pace'){setPace(k);return ui.notifications.info('Attack mode · '+pace())}
 if(cmd==='conditions'){
 const names=a.system.condition.split(',').map(x=>x.trim())
 const f=await input('Active conditions',names.map(n=>'<p><strong>'+esc(n)+'</strong> · '+esc(index.find(x=>x.group==='Conditions'&&x.name.toLowerCase()===n.toLowerCase())?.description||'Agree on the effect with your GM.')+'</p>').join('')+'<select name="action"><option value="">Close</option><option value="break">Escape grapple</option><option value="recover">Recover weapon</option></select>','Confirm')
 if(f?.action)return clearCondition(a,f.action)
 return}
 if(cmd==='kit'&&a.type==='agent'&&Object.hasOwn(professions,a.system.calling)){
 const kit=career(a.system.calling),patch={}
 for(const [id,v] of Object.entries(kit.ratings))if(a.system.skills[id]===catalog[id].base){
  patch['system.skills.'+id]=v
  if(a.system.favorites?.[id]==null)patch['system.favorites.'+id]=true
 }
 if(await dialogs().confirm({window:{title:'Apply starter package?'},content:'Raise only unmodified recommended skills, pin new skills to Favorites and add missing equipment for this calling. For new Agents with GM permission.'})){
 if(Object.keys(patch).length)await a.update(patch)
 return a.createEmbeddedDocuments('Item',kit.items.filter(v=>!a.items.some(x=>x.name===v.name)).map(({name,type,system})=>({name,type,system})))}
 return}
 if(cmd==='supply'){
 const data=await input('Field catalog','<label>Equipment<select name="item">'+Object.entries(equipmentShelves).map(([shelf,keys])=>'<optgroup label="'+esc(shelf)+'">'+options(keys.map(key=>[key,gear[key].name]),'lamp')+'</optgroup>').join('')+'</select></label>','Add')
 if(!data?.item)return
 const {name,type,system}=itemFor(data.item)
 return a.createEmbeddedDocuments('Item',[{name,type,system}])}
 if(['dress','pin','stack'].includes(cmd)){
 const item=a.items.get(k),s=item.system
 return item.update(cmd==='pin'?{'system.favorite':!s.favorite}:cmd==='dress'?{'system.equipped':!s.equipped}:{'system.quantity':Math.min(999,s.quantity+1)})}
 if(cmd==='bridge')return bridge(a)
 if(cmd==='book')return book()
 if(['art','portrait','token','preview','resetToken','square','sync','syncAll'].includes(cmd))return tokenAction(a,cmd)
 if(cmd==='private')return confidential(a)
 if(['group','recover','psyche'].includes(cmd))return psyche(a,cmd==='group',cmd==='recover')
 if(cmd==='tactical')return tactical(a,k)
 if(cmd==='expire')return a.update({['system.effects.-='+k]:null})
 if(['import','export'].includes(cmd))return transfer(a,cmd==='export')
 if(['trained','favorites'].includes(cmd))return a.update({['system.'+cmd+'.'+k]:!a.system[cmd]?.[k]})
 if(cmd==='stats'&&game.user.isGM){
 const f=await input('GM adjustments','<p>Clear a field to restore its formula.</p>'+Object.entries(measures).filter(([k])=>!pools.includes(k)&&k!=='armorRating').map(([k,n])=>'<label>'+n+'<input type="number" name="'+k+'" value="'+esc(a.system.overrides?.[k]??'')+'"></label>').join(''))
 if(f)return a.update(Object.fromEntries(Object.keys(measures).filter(k=>!pools.includes(k)&&k!=='armorRating').map(k=>['system.overrides.'+k,f[k]??''])))
 }
 if(cmd==='adopt'&&game.user.isGM&&await dialogs().confirm({window:{title:'Adopt new limits?'},content:'Current points above a new maximum will be reduced. Dodge becomes base Dodge.'})){
 const d=derive(a.system,a.items),p={'system.skills.dodge':Math.max(1,Math.min(99,d.dodgeBase))}
 for(const [k,v] of Object.entries({health:d.hp,focus:d.fp,sanity:d.san})){p['system.'+k+'.max']=v;p['system.'+k+'.value']=Math.min(v,a.system[k].value)}
 return a.update(p)
 }
 if(cmd==='adjust')return adjust(a)
 if(cmd==='talent')return roll(a,null,{talent:true})
 if(cmd==='check')return roll(a,k)
 if(cmd==='power')return roll(a,'channel',{power:k})
 if(cmd==='form')return changeForm(a,k)
 if(cmd==='reload')return reload(a,k)
 if(cmd==='attack')return attack(a,{id:k})
 if(cmd==='use'){ return usePackItem(a,k)
 }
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
 ${i.type==='gear'?numbers(s,{quantity:['Quantity']})+'<label>Defense<select name="system.defenseType">'+options([['Armor','Armor · Physical'],['Shield','Shield · Energy']],s.defenseType||poolName(gearPool(i)))+'</select></label><label>Tier<select data-dtype="Number" name="system.protection">'+options([[0,'None'],[1,'I · 5 charges'],[2,'II · 10 charges']],Math.min(2,s.protection))+'</select></label>'+check('equipped','Equipped',s.equipped):i.type==='power'?field('damage',s.damage,'Damage formula · optional'):''}
 <label>Weight (lb per unit)<input type="number" min="0" max="9999" step="0.01" name="system.weight" value="${s.weight}"></label>${area('desc',s.desc,'Effect and notes')}</div>`
 return ctx
 }
 async _processSubmitData(e,form,data,opts){
 if(data.system?.capacity!=null&&data.system.ammo!=null)data.system.ammo=Math.min(data.system.ammo,data.system.capacity)
 if((data.system?.damage||this.item.type==='weapon')&&!damageOK(data.system?.damage))return warn('Use damage such as 1d6+2.')
 return super._processSubmitData(e,form,data,opts)
 }
}

