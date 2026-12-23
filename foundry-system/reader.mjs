import {guide} from './guide.mjs'
import {designations,zonesOf,zones,elba} from './zones.mjs'
import {reading,tables} from './book.mjs'
import {catalog,groups} from './ledger.mjs'
import {branches,fold} from './branches.mjs'
import {certified,ammoFamilies} from './armory.mjs'
import {groupsOfBooks,bookGroups,index,career,gear} from './library.mjs'
import {esc,powers,resolve} from './rules.mjs'
import {relicMark} from './relic-marks.mjs'
import {emblem} from './insignia.mjs'
import {atlas} from './atlas.mjs'
const num=n=>String(n).padStart(2,'0')
const url=e=>'#compendium/'+encodeURIComponent(e.group)+'/'+encodeURIComponent(e.key)
const skill=(k,rating)=>'<a class="taglet" title="'+esc(catalog[k].description)+'" href="#compendium/Skills/'+k+'">'+esc(catalog[k].name)+' · '+(rating||catalog[k].base)+'%</a>'
const learn=['Make an Agent','Roll a check','Find a clue','Survive a fight','Use a power','Play in Foundry']
const starts=[4,8,9,13,16,23]
const parts={0:'Getting started',7:'Fieldwork',13:'Survival',16:'Beyond the Veil',19:'The agency',23:'Reference'}
function getPref(k,v){try{return JSON.parse(localStorage.getItem('lng4-'+k))??v}catch{return v}}
function put(k,v){try{localStorage.setItem('lng4-'+k,JSON.stringify(v))}catch{}}
function toggle(a,n){if(a.includes(n))a.splice(a.indexOf(n),1);else a.push(n)}
const facts=e=>'<dl>'+Object.entries(e.facts||{}).filter(([,v])=>v!=null).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'
const fields=['Type','Family','Slot','Protection','Range','Focus','Collection','Rarity','Availability','Price','Damage','Skill','Calling','Characteristics','Region','Threat','Classification','Clearance']
function values(e,k){
 if(k==='Region')return e.branch?.region
 if(k==='Calling')return e.group==='Callings'?e.name:e.power?'Medium':e.facts?.Class||e.facts?.Callings
 if(k==='Skill')return e.skills?.map(k=>catalog[k].name).join(', ')
 return e.facts?.[k]
}
const callInfo=e=>e.group==='Callings'
function visual(e,art){
 if(e.item||e.group==='Weapons')return relicMark(e.key,e.relic?.order||(e.facts?.Collection===certified?'certified':e.facts?.Collection==='Midnight issue'?'midnight':'field'))
 if(e.group==='Rituals')return '<span aria-hidden="true" class="catalog-plate" style="background-image:url('+art+'catalog.png);background-position:100% 100%"></span>'
 if(e.zoneKind)return emblem(e.zoneKind==='safe'?'Sanctuary':'Warning')
 return e.portrait===undefined?emblem(e.group):'<img src="'+art+'portrait-'+e.portrait+'.png" alt="">'
}
const related=e=>index.filter(i=>i!==e&&i.item&&i.skills.some(k=>e.skills?.includes(k)||e.group==='Skills'&&e.key===k)).slice(0,4).map(x=>'<a class="taglet" href="'+url(x)+'">'+esc(x.name)+'</a>').join('')
const labels=g=>g==='Callings'?'Classes':g==='Healing items'?'Medical & healing':g
function connections(e){
 const classes=bookGroups.Callings.filter(c=>e.group==='Skills'?c.skills.includes(e.key):e.group==='Abilities'&&c.key===(e.power?'Medium':e.key))
 const abilities=bookGroups.Abilities.filter(t=>callInfo(e)?t.key===e.key||e.name==='Medium'&&t.power:
  e.group==='Skills'&&(t.skills.includes(e.key)||t.power&&t.key===e.key))
 const links=items=>items.map(item=>'<a class="taglet" href="'+url(item)+'">'+esc(item.name)+'</a>').join('')
 return (classes.length?'<h4>Related classes</h4><div class="links">'+links(classes)+'</div>':'')+
  (abilities.length?'<h4>Talents and gifts</h4><div class="links">'+links(abilities)+'</div>':'')+
  (e.group==='Skills'&&abilities.some(t=>t.power)?'<p>Use Channeling to activate a gift and pay its Focus cost. A normal skill check does not activate it.</p>':'')
}
const orders={
 Weapons:[['','All weapons'],['certified',certified],['holy','Holy Weapons'],['unholy','Unholy Weapons'],['midnight','Midnight issue']],
 Ammunition:[['','All ammunition'],...ammoFamilies.map((name,i)=>[['weapon','tank','artillery','rockets'][i],name])]
}
function inOrder(e,value){
 if(!value)return true
 if(value==='certified')return e.facts?.Collection===certified
 if(value==='midnight')return e.facts?.Collection==='Midnight issue'
 if(e.group==='Ammunition')return e.facts?.Family===orders.Ammunition.find(([k])=>k===value)?.[1]
 return e.relic?.order.toLowerCase()===value
}
function compatible(e){
 if(!e.item)return ''
 const packets=gear[e.key]?.supply?.matches
 const links=packets?packets.map(k=>bookGroups.Weapons.find(row=>row.key===k)):bookGroups.Ammunition.filter(row=>gear[row.key].supply?.matches.includes(e.key))
 if(!links.length)return ''
 return '<h4>'+(packets?'Fits these weapons':'Compatible ammunition')+'</h4><div class="links">'+links.map(row=>'<a class="taglet" href="'+url(row)+'">'+esc(row.name)+'</a>').join('')+'</div>'
}
function relicDetails(e){
 const r=e.relic
 if(!r)return facts(e)
 const forms=r.forms?'<h4>Weapon forms</h4><div class="vault-forms">'+Object.values(r.forms).map(f=>'<div><b>'+esc(f.label)+'</b> <strong>'+esc(f.damage)+'</strong><small>'+esc([f.reach?f.reach+' ft reach':null,f.note].filter(Boolean).join(' · '))+'</small></div>').join('')+'</div>':''
 const detail=Object.fromEntries(Object.entries(e.facts).filter(([k])=>!['Checks','Price','Rarity','Availability','Type','Order'].includes(k)&&!(r.forms&&['Damage','Reach'].includes(k))))
 return forms+facts({facts:detail})
}
export function compendium(el,route,{web=false,art='assets/',pick,reports={},editThreat}={}){
 let group=groupsOfBooks.find(g=>g===route[1])||(route[0]==='bestiary'?'Monsters':'Callings')
 let current=bookGroups[group].find(e=>e.key===route[2])
 let order=orders[group]?.some(([key])=>key===route[2])?route[2]:''
 const page=route[0]==='bestiary',choices=page?['Monsters','Creatures','Spirits','Entities','Eldritch gods']:groupsOfBooks
 el.innerHTML=`<div class="ref-heading"><div><span class="kicker">The agency collection</span><h2>${page?'Bestiary':'Compendium'}</h2></div>
 <input type="search" aria-label="Search the compendium" placeholder="Search all entries, skills, cities…"></div>
 <div class="bookshelf"><div class="genres">${choices.map(g=>'<button data-genre="'+g+'">'+emblem(g)+labels(g)+'<small>'+bookGroups[g].length+'</small></button>').join('')}</div>
 <div class="volume"><select class="narrow-genre" aria-label="Category">${choices.map(g=>'<option value="'+g+'">'+labels(g)+' ('+bookGroups[g].length+')</option>').join('')}</select>
 <div class="sect-head"><h3></h3><select aria-label="Skill category"><option value="">All skills</option>${Object.keys(groups).map(g=>'<option>'+g+'</option>').join('')}</select></div>
 <div class="vault-tabs" role="group" hidden></div>
 <div class="links controlbar"><select aria-label="Layout" data-view><option>Cards</option><option>Compact</option><option>List</option></select><select aria-label="Collection" data-set><option>Browse</option><option>Bookmarks</option><option>Recent</option><option>Compare</option></select><select data-by aria-label="Filter by"><option value="">Filter by…</option>${fields.map(k=>'<option>'+k+'</option>').join('')}</select><select data-what hidden aria-label="Filter value"></select></div>
 <div class="lng-refine">
 <label>Look in<select data-scope aria-label="Search scope"><option value="all">All collections</option><option value="here">This collection</option></select></label>
 <label>Sort by<select data-sort-results aria-label="Sort results"><option value="">Best match</option><option value="az">Name · A to Z</option><option value="za">Name · Z to A</option></select></label>
 <button type="button" data-reset>Clear filters</button></div>
 <div class="collection-status" role="status"></div><div class="volume-grid"></div></div></div><dialog class="page-leaf"><button class="shut" aria-label="Close entry">×</button><section></section></dialog>`
 const get=s=>el.querySelector(s),dialog=get('dialog'),section=get('section'),q=get('input'),sub=get('.sect-head select'),which=get('.narrow-genre')
 const scope=get('[data-scope]'),sortBy=get('[data-sort-results]')
 if(order||page)scope.value='here'
 const starred=getPref('stars',[]),recent=getPref('recent',[]),compare=getPref('compare',[]),view=get('[data-view]'),set=get('[data-set]'),by=get('[data-by]'),what=get('[data-what]')
 view.value=getPref('view','Cards')
 let size=24
 const clues=getPref('sightings',{})
 const stage=e=>reports[e.key]?.stage||clues[e.key]||'Undiscovered'
 const sheet=e=>page&&set.value==='Field notes'&&stage(e)!=='Fully researched'
 const disclosed=e=>!sheet(e)?e:stage(e)==='Partially discovered'?
  {...e,detail:'Record further evidence to reveal the full report.',facts:{Designation:e.facts.Designation},skills:[],tag:'Partial sighting'}:
  {group:e.group,key:e.key,name:e.facts.Designation,description:reports[e.key]?.note||'Identify the subject during play.',detail:'The full file is sealed.',tag:stage(e)}
 if(page){
  set.add(new Option('Field notes','Field notes'))
  if(Object.keys(reports).length)set.value='Field notes'
 }
 function comparison(rows){
  const labels=[...new Set(rows.flatMap(r=>Object.keys(r.facts||{})))]
  return '<div class="contrast-table" tabindex="0"><table><caption>Compare selected entries</caption><thead><tr><th>Entry</th>'+rows.map(r=>'<th><button data-entry="'+index.indexOf(r)+'">'+esc(r.name)+'</button><button data-drop="'+index.indexOf(r)+'" aria-label="Remove '+esc(r.name)+'">×</button></th>').join('')+'</tr></thead><tbody>'+
   ['Description',...labels].map(k=>'<tr><th scope="row">'+esc(k)+'</th>'+rows.map(r=>'<td>'+esc(k==='Description'?r.description:r.facts?.[k]??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 const controls=()=>{get('[data-star]').textContent=starred.includes(url(current))?'★ Bookmarked':'☆ Bookmark';get('[data-compare]').textContent=compare.includes(url(current))?'Remove comparison':'Compare +'}
 function filters(){
 const pool=scope.value==='here'?bookGroups[group].filter(e=>inOrder(e,order)):index.filter(e=>choices.includes(e.group))
 const k=by.value,options=[...new Set(pool.flatMap(e=>String(values(e,k)||'').split(', ')).filter(Boolean))].sort()
 what.hidden=!k;what.innerHTML='<option value="">All values</option>'+options.map(v=>'<option>'+esc(v)+'</option>').join('')
 }
 by.onchange=scope.onchange=()=>{size=24;filters();draw()}
 sortBy.onchange=()=>{size=24;draw()}
 what.onchange=set.onchange=()=>{size=24;draw()}
 view.onchange=()=>{put('view',view.value);draw()}
 const remember=(key=order,category=group)=>history.replaceState(null,'','#'+(page?'bestiary':'compendium')+'/'+encodeURIComponent(category)+(key?'/'+encodeURIComponent(key):''))
 function open(source){
 const e=disclosed(source)
 const places=e.zoneKind?zonesOf(e.zoneKind):e.branch?zones.filter(z=>z.office===e.branch.code):[]
 current=source
 remember(e.key,e.group)
 put('recent',[url(e),...getPref('recent',[]).filter(k=>k!==url(e))].slice(0,24))
 const kit=callInfo(e)?career(e.name):null,p=e.power?powers[e.key]:null
 section.innerHTML=`<div class="item-art">${visual(e,art)}</div><span class="kicker">${esc(e.group)}　/　${esc(e.tag)}</span><h2>${esc(e.name)}</h2>
 <p>${esc(e.description)}</p><div class="hint">${e.relic||e.facts?.Collection===certified?'<b>At the table</b> · ':''}${esc(e.zoneKind?designations[e.zoneKind].detail:e.detail)}</div>
 ${e.item?pick?'<div class="links"><button data-pick>Add to an Agent</button></div>':'<p>On an Agent’s sheet, open Inventory → Add from catalog.</p>':''}
 ${places.length?'<h4>'+(e.zoneKind?'Known locations':'Related zone')+'</h4><div class="links">'+places.map(z=>'<a class="taglet" href="#map/'+z.key+'">'+esc(z.name)+(e.zoneKind?'':' · '+designations[z.kind].label)+' ↗</a>').join('')+'</div>'+(e.zoneKind==='safe'?'<p>'+esc(elba.note)+'</p>':''):''}
 ${e.skills?'<h4>'+(kit?'Suggested starting skills':'Related skills')+'</h4><div class="links">'+e.skills.map(k=>skill(k,kit?.ratings[k])).join('')+'</div>':''}
 ${kit?'<h4>Starter equipment</h4><div class="links">'+e.kit.map(k=>{const item=index.find(x=>x.key===k&&x.item);return '<a class="taglet" href="'+url(item)+'">'+esc(item.name)+'</a>'}).join('')+'</div><p>Optional career training adds 20 points to the first two skills and 10 to the next three, up to 99.</p>':''}
 ${p?'<h4>Channeling · Regular</h4><p>'+esc([p.failure,p.critical,p.backlash].join(' '))+'</p>':''}
 ${compatible(e)}${relicDetails(e)}
 ${!sheet(source)&&!kit&&related(e)?'<h4>Related equipment</h4><div class="links">'+related(e)+'</div>':''}
 ${sheet(source)?'':connections(e)}
 ${e.group==='Skills'?'<a href="#rules/8/'+e.key+'">Practice this check →</a>':''}
 ${source.facts?.Threat&&reports[source.key]?'<p class="hint">'+esc(stage(source))+' · '+esc(reports[source.key].note)+'</p>':''}
 ${page&&source.facts?.Threat&&!reports[source.key]?'<div class="links"><label>Discovery on this device <select data-discovery>'+['Undiscovered','Partially discovered','Fully researched'].map(k=>'<option '+(stage(source)===k?'selected':'')+'>'+k+'</option>').join('')+'</select></label></div>':''}
 ${e.power?'<p>Supernatural · Medium or Entity. Spend Focus on the attempt. Improve Channeling during advancement.</p>':''}
 <div class="links"><button data-star></button><button data-compare></button>${editThreat&&source.facts?.Threat?'<button data-report>Campaign notes</button>':''}</div>
  <div class="links endlinks">${e.zoneKind?'<a class="primary-link" href="#map/'+e.zoneKind+'">Show on the atlas →</a>':''}${e.branch?'<a class="primary-link" href="#map/'+e.key+'">Locate on Earth →</a>':''}
 ${kit&&web?'<a class="primary-link" href="#create/'+e.name+'">Create '+(e.name==='Enforcer'||e.name==='Investigator'?'an ':'a ')+e.name+' →</a>':''}
 <a href="#rules/'+(e.chapter??(kit?6:p?16:e.group==='Skills'?7:e.item?12:e.branch?20:e.group==='Conditions'?18:e.group==='Rituals'?17:e.group==='Abilities'?6:21))+'">Read related rules →</a></div>`
 const discovery=get('[data-discovery]')
 if(discovery)discovery.onchange=()=>{clues[source.key]=discovery.value;put('sightings',clues);draw();open(source)}
 controls()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 }
 function draw(){
 const term=fold(q.value)
 const collection={Recent:getPref('recent',[]),Bookmarks:starred,Compare:compare}[set.value]
 const tabs=get('.vault-tabs')
 const confined=scope.value==='here'
 tabs.hidden=(!confined&&(!!term||!!what.value))||!!collection||!orders[group]
 if(tabs.dataset.group!==group){
  tabs.dataset.group=group
  tabs.setAttribute('aria-label',group==='Weapons'?'Weapon collections':'Ammunition families')
  tabs.innerHTML=(orders[group]||[]).map(([key,label])=>'<button type="button" data-order="'+key+'">'+esc(label)+' <small>'+bookGroups[group].filter(e=>inOrder(e,key)).length+'</small></button>').join('')
 }
 for(const b of tabs.children)b.setAttribute('aria-pressed',String(order===b.dataset.order))
 const results=(collection?collection.map(path=>index.find(e=>url(e)===path)).filter(Boolean):term||what.value?index:bookGroups[group].filter(e=>inOrder(e,order))).filter(e=>choices.includes(e.group)&&(!confined||e.group===group&&inOrder(e,order)&&(group!=='Skills'||!sub.value||e.category===sub.value))&&(!what.value||String(values(e,by.value)).split(', ').includes(what.value))).map(e=>({source:e,shown:disclosed(e)})).filter(({shown:e})=>term?choices.includes(e.group)&&fold([e.group,e.key,e.name,e.description,e.tag,e.relic?e.relic.order+' Weapons '+(e.relic.cartridge||'').replaceAll('×','x'):'',e.detail,...Object.values(e.facts||{})].join(' ')).includes(term):collection||what.value||group!=='Skills'||!sub.value||e.category===sub.value).map(({source})=>source)
 if(sortBy.value)results.sort((a,b)=>disclosed(a).name.localeCompare(disclosed(b).name)*(sortBy.value==='za'?-1:1))
 else if(term)results.sort((a,b)=>+fold(disclosed(b).name).startsWith(term)- +fold(disclosed(a).name).startsWith(term))
 get('.volume-grid').className='volume-grid '+(set.value==='Compare'?'Compare':view.value)
 which.value=group;sub.hidden=(!confined&&(!!term||!!what.value))||!!collection||group!=='Skills'
 scope.options[1].textContent=order==='certified'?'Certified':order?orders[group].find(([key])=>key===order)[1]:labels(group)
 q.placeholder=confined?'Search '+scope.options[1].textContent+'…':'Search all entries, skills, cities…'
 el.querySelectorAll('[data-genre]').forEach(b=>b.setAttribute('aria-pressed',String((!term||confined)&&b.dataset.genre===group)))
 get('h3').textContent=(collection?set.value:(term||what.value)&&!confined?'Search results':order==='certified'?'Certified weapons':order?orders[group].find(([k])=>k===order)[1]:labels(group))+' · '+results.length
 const status=get('.collection-status')
 status.innerHTML=set.value==='Field notes'?'<p>Discover subjects as you play. Your marks stay on this device. Campaign reports take priority. Browse shows the published reference.</p>':compare.length?'<button data-compare-now>Compare entries · '+compare.length+'</button>':''
 if(set.value==='Compare'&&results.length){status.innerHTML='<button data-browse>← Browse catalogue</button>';get('.volume-grid').innerHTML=comparison(results);return}
 const limit=group==='Weapons'&&!term&&!what.value&&!collection?results.length:size
 get('.volume-grid').innerHTML=(group==='Branches'&&!term&&!collection&&!what.value?'<a href="#map" class="map-link">'+emblem('Branches')+' Explore the world map →</a>':'')+results.slice(0,limit).map(source=>{const e=disclosed(source);return `<button class="folio" data-entry="${index.indexOf(source)}"><div class="cover-art">${visual(e,art)}</div><div><span class="kicker">${esc(e.relic?e.tag:term||what.value?e.group:e.tag)}</span><strong>${esc(e.name)}</strong><span class="blurb">${esc(e.description)}</span>${e.relic?'<span class="rarity" data-level="'+e.relic.order+'">'+esc(e.relic.rites?'Reusable · Six rites':(e.relic.damage||Object.values(e.relic.forms)[0].damage)+' · '+e.facts.Skill)+'</span>':e.facts?.Rarity?'<span class="rarity" data-level="'+esc(e.facts.Rarity)+'">'+(e.facts.Rarity==='Certified'?esc(certified):esc(e.facts.Rarity)+' · '+esc(e.facts.Price))+'</span>':''}${page?'<span class="rarity">'+esc(stage(source))+'</span>':''}</div><i>↗</i></button>`}).join('')+(results.length>limit?'<button data-more>Show more · '+(results.length-limit)+' remaining</button>':'')+(!results.length?'<p>No entries here. Open an entry to bookmark or compare it, or clear your search.</p>':'')
 }
 function genre(g,filter=''){group=g;order=filter;if(order)scope.value='here';size=24;by.value='';filters();if(set.value!=='Field notes')set.value='Browse';q.value='';sub.value='';remember();draw()}
 q.oninput=sub.onchange=()=>{size=24;draw()}
 which.onchange=()=>genre(which.value)
 el.onclick=ev=>{
 const t=ev.target.closest('button,a')
 if(ev.target===dialog||t?.classList.contains('shut'))return dialog.close()
 if(!t)return
 const d=t.dataset
 if('reset' in d){scope.value='all';sortBy.value='';genre(group)}
 if('compareNow' in d){scope.value='all';q.value='';by.value='';filters();set.value='Compare';draw()}
 if('browse' in d){set.value='Browse';genre(group)}
 if('drop' in d){toggle(compare,url(index[d.drop]));put('compare',compare);if(!compare.length)set.value='Browse';draw()}
 if(d.genre)genre(d.genre)
 if('order' in d)genre(group,d.order)
 if(d.entry!==undefined)open(index[d.entry])
 if('more' in d){size+=36;draw()}
 if('pick' in d&&pick){dialog.close();pick(current.key)}
 if('star' in d||'compare' in d){const a='star' in d?starred:compare;toggle(a,url(current));put(a===starred?'stars':'compare',a);controls();draw()}
 if('report' in d&&editThreat){dialog.close();editThreat(current)}
 if(t.tagName==='A'&&dialog.open)dialog.close()
 }
 dialog.onclose=()=>{if(el.contains(dialog)&&!dialog.open&&location.hash===url(current).replace('#compendium',page?'#bestiary':'#compendium'))remember()}
 draw()
 if(current&&choices.includes(current.group))open(current)
}
const termIndex=new Map()
for(const e of index.filter(e=>!e.branch&&e.name.length>3).sort((a,b)=>b.name.length-a.name.length)){
 const k=e.name.toLowerCase()
 if(!termIndex.has(k)||e.group==='Abilities')termIndex.set(k,e)
}
const words=new RegExp('\\b('+Array.from(termIndex.keys()).filter(x=>!x.includes('.')).join('|')+')\\b','gi')
function linked(line){
 let out='',pos=0
 for(const hit of line.matchAll(words)){
 const e=termIndex.get(hit[0].toLowerCase())
 out+=esc(line.slice(pos,hit.index))+'<a href="'+url(e)+'">'+esc(hit[0])+'</a>'
 pos=hit.index+hit[0].length
 }
 return out+esc(line.slice(pos))
}
function practice(el,key){
 const skill=Object.hasOwn(catalog,key)?catalog[key]:null
 const rating=skill?.base||25
 el.innerHTML=`<legend>Practice a check · ${esc(skill?.name||'Locksmith')}</legend>
 <div><label>Skill rating<input type="number" name="rating" min="1" max="99" required value="${rating}"></label>
 <label>Difficulty<select name="difficulty"><option value="1">Regular</option><option value="2">Hard</option><option value="5">Extreme</option></select></label>
 <label>D100 result<input type="number" name="result" min="1" max="100" required value="${Math.max(1,rating-1)}"></label></div>
 <output aria-live="polite"></output><small>Change any number to see what would happen. This example leaves your sheet untouched.</small>`
 const [score,difficulty,result]=el.querySelectorAll('input,select'),out=el.querySelector('output')
 function update(){
  if(!score.validity.valid||!result.validity.valid){
   out.textContent='Use whole numbers from 1 to 99 for the rating and 1 to 100 for the result.'
   return
  }
  const r=resolve(score.valueAsNumber,+difficulty.value,0,[result.valueAsNumber])
  const target=+difficulty.value===1?'Target '+r.target:'Target '+r.target+' ('+score.value+' ÷ '+difficulty.value+', rounded down)'
  out.textContent=target+' · '+r.n+' '+(r.success?'≤':'>')+' '+r.target+' · '+r.label
 }
 el.oninput=update
 update()
}
export function manual(el,route,web){
 if(route[1]==='guide')return guide(el,route[2],web)
 const n=Math.max(0,Math.min(24,parseInt(route[1],10)||0))
 const [title,...lines]=reading[n],seen=+getPref('progress',0),marks=getPref('marks',[])
 const finished=getPref('chapters',[]).filter(v=>Number.isInteger(v)&&v>0&&v<=24)
 let savedOnly=false
 const nav=(i,s)=>'<a class="taglet" href="#rules/'+i+'">'+esc(s)+'</a>'
 el.innerHTML=`<div class="ref-heading"><div><span class="kicker">The field manual　/　24 chapters</span><h2>Rulebook</h2></div><input type="search" placeholder="Search the rulebook…" aria-label="Search the rulebook"></div>
 <div class="journeys"><a class="lng-play-link" href="#rules/guide">Play guide ↗</a>${learn.map((s,i)=>nav(starts[i],s)).join('')}${seen>0&&seen<=24&&!route[1]?nav(seen,'Resume · '+num(seen)):''}</div>
 <div class="read-columns"><div class="contents"></div><article>
 <div class="links controls"><button data-fold>Contents</button><button data-mark></button><button data-light>Paper / dark</button><button data-font="-1">A−</button><button data-font="1">A+</button><button data-print>Print</button><a href="Field-Manual.pdf" download>PDF ↓</a></div>
 <div class="read-tracker"><button data-saved>Bookmarks</button><span data-progress></span>${n?'<button data-complete></button>':''}</div>
 <div class="ruler"><div></div></div>
 <div class="bookplate">${emblem(n===20?'Branches':n===16?'Abilities':n===12?'Equipment':n===9?'Tools':'Book')}<span class="kicker">${n?'Chapter '+num(n)+' of 24':'New player guide'}</span></div>
 <h2>${esc(title)}</h2>${!n?'<div class="lng-reader-start"><a href="#rules/guide/roleplay">Your first scene →</a><a href="#rules/guide/combat">Combat →</a><a href="#rules/guide/spells">Spells →</a><a href="#rules/guide/leveling">Leveling →</a></div>':''}${lines.map((line,i)=>'<p class="'+(line.startsWith('House')?'house':line.startsWith('Example')?'example':i===0&&/^[A-Z]/.test(line)?'drop-cap':'')+'">'+linked(line)+'</p>'+(n===8&&i===0?'<fieldset class="practice"></fieldset>':'')).join('')}
 ${n===24?tables.map(([head,...rows])=>'<div class="tablewrap"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>').join(''):''}
 <div class="links">${web&&(n===0||n===4)?'<a href="#create">Create an Agent →</a>':''}<a href="#compendium/Callings">Compare classes ↗</a><a href="#map">World Atlas ↗</a>${n===12?'<a href="#compendium/Weapons/holy">Holy Weapons ↗</a><a href="#compendium/Weapons/unholy">Unholy Weapons ↗</a>':''}${n===20?'<a href="#map/zones">Zone register ↗</a>':''}</div>
 <div class="links chapter-nav">${n?nav(n-1,'← Previous'):''}${n<24?nav(n+1,'Next · '+reading[n+1][0]+' →'):nav(0,'Start Here')}</div></article></div>`
 const get=s=>el.querySelector(s),out=get('article'),toc=get('.contents'),q=get('input'),split=get('.read-columns')
 if(n===8)practice(get('.practice'),route[2])
 if(route[1])put('progress',n)
 let paper=getPref('light',true),size=getPref('size',18)
 function menu(){
 const term=fold(q.value)
 toc.innerHTML=reading.map(([title,...lines],i)=>{
 if(savedOnly&&!marks.includes(i))return ''
 const line=lines.find(x=>fold(x).includes(term))
 if(term&&!line&&!fold(title).includes(term)&&!(i===24&&fold(tables.flat(2).join(' ')).includes(term)))return ''
 return ((!term&&parts[i])?'<span class="kicker">'+parts[i]+'</span>':'')+'<a href="#rules/'+i+'" aria-current="'+(n===i?'page':'false')+'"><em>'+num(i)+'</em>'+esc(title)+(marks.includes(i)?' ★':'')+'</a>'
 }).join('')||(savedOnly?'<p>Save a chapter to keep it here.</p>':'<p>No chapters match. Try “Dodge”.</p>')
 get('[data-progress]').textContent=finished.length+' of 24 read'
 get('.ruler>div').style.width=(finished.length/24*100)+'%'
 get('[data-saved]').textContent=savedOnly?'All chapters':'Bookmarks · '+marks.length
 if(n){get('[data-complete]').textContent=finished.includes(n)?'✓ Read':'Mark as read';get('[data-complete]').setAttribute('aria-pressed',String(finished.includes(n)))}
 if(!term)toc.scrollTop=Math.max(0,(toc.querySelector('[aria-current=page]')?.offsetTop||0)-toc.clientHeight/2)
 get('[data-mark]').textContent=marks.includes(n)?'★ Saved':'☆ Save'
 out.classList.toggle('paper',paper);out.style.fontSize=size+'px'
 }
 split.classList.toggle('folded',matchMedia('(max-width:800px)').matches)
 q.oninput=()=>{savedOnly=false;split.classList.remove('folded');menu()}
 q.onkeydown=e=>{if(e.key==='Enter')toc.querySelector('a')?.click()}
 el.onclick=e=>{
 const t=e.target.closest('button');if(!t)return
 const d=t.dataset
 if('complete' in d&&n){toggle(finished,n);put('chapters',finished)}
 if('saved' in d){savedOnly=!savedOnly;q.value='';split.classList.remove('folded')}
 if('fold' in d)split.classList.toggle('folded')
 if('print' in d)window.print()
 if('mark' in d){toggle(marks,n);put('marks',marks)}
 if('light' in d)put('light',paper=!paper)
 if(d.font)put('size',size=Math.max(15,Math.min(26,size+Number(d.font))))
 menu()
 }
 menu()
}
export function mount(el,options={}){
 el.onclick=null
 const route=location.hash.slice(1).split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}})
 if(route[0]==='map')atlas(el,route[1],options)
 else if(['compendium','bestiary'].includes(route[0]))compendium(el,route,options)
 else manual(el,route,options.web)
}

