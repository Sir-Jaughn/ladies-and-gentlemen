import {civicPosts,timetables,routeNotice,localClock,zoneReport,branchOrders} from './wire.mjs'
import {project,anomalies} from './sky.mjs'
import {chartBar,echoPins,livingChart} from './living.mjs'
import {south} from './maps/south.mjs'
import {zones,zoneByKey,designations,zoneByTerritory,zonesOf,zoneSearch,zoneText} from './zones.mjs'
import {emblem} from './insignia.mjs'
import {coast} from './earth.mjs'
import {period} from './maps/period.mjs'
import {profile,colors,statuses} from './branches.mjs'
const layers=['Political map','Organization','Regional headquarters','Active cases','Supernatural activity','Containment facilities','Restricted zones','Historical incidents','Antarctic signals','Unknown phenomena']
const offices=branches.map(b=>({...b,p:profile(b)}))
import {branches,byCode,fold} from './branches.mjs'
import {esc} from './rules.mjs'
import {catalog} from './ledger.mjs'

const regions=[...new Set(branches.map(x=>x.region))].sort()
const limit=(v,a,b)=>Math.min(b,Math.max(a,v))
const signals=key=>'<div class="signals"><h4>Unknown anomalies · Antarctica</h4>'+anomalies.map(a=>
 '<a href="#map/'+a.id+'" '+(a.id===key?'aria-current="location"':'')+'><small>'+a.id+'　·　'+Math.abs(a.lat)+'° S　'+Math.abs(a.lon)+'° '+(a.lon<0?'W':'E')+'</small><strong>'+esc(a.name)+'</strong>'+esc(a.note)+'</a>').join('')+'</div>'
// Split only the relevant subpaths of the period layer. A sanctuary in
// Alaska must never shade the contiguous US or the Hawaiian islands.
const boundaries=period.flatMap(([code,name,shape])=>{
 if(code!=='US'&&code!=='DK')return [[code,name,shape]]
 const mainland=[],local=[]
 for(const part of shape.split('M').slice(1)){
  const [x,y]=part.split(' ')[0].split(',').map(Number)
  const island=code==='DK'?x<565:y<111&&(x<175||x>1160)
  ;(island?local:mainland).push('M'+part)
 }
 const rows=mainland.length?[[code,name,mainland.join('')]]:[]
 if(local.length)rows.push([code==='DK'?'GL':'AK',code==='DK'?'Greenland':'Alaska',local.join('')])
 return rows
})
const modes=[['branches','Branches',branches.length],['zones','All zones',zones.length],...Object.keys(designations).map(id=>[id,designations[id].title,zonesOf(id).length])]
const zoneTone=z=>({safe:'#84edac',unsafe:'#ffbd54',critical:'#ff797a',monitored:'#75caff',restricted:'#dedacf',unknown:'#d59bff'})[z.kind]
const zoneIcon=z=>emblem(z.kind==='safe'?'Sanctuary':'Warning')
function zoneMarker(z){
 const label=esc(z.name)+' · '+designations[z.kind].label
 const icon=z.kind==='safe'?
  '<path d="M0 -15 Q9 -9 14 -10 V1 Q14 10 0 17 Q-14 10 -14 1 V-10 Q-8 -9 0 -15Z" fill="#113e31"/><path d="M0 -8 L2 -1 L8 1 L2 3 L0 10 L-2 3 L-8 1 L-2 -1Z" fill="currentColor" stroke="none"/>':
  '<path d="M0 -16 L16 0 L0 16 L-16 0Z" fill="'+(z.kind==='restricted'?'#090808':'#37282a')+'"/><path d="M0 -8 V2 M0 6 V8" stroke-width="3.5" stroke-linecap="round"/>'
 return '<g data-code="'+z.key+'" transform="translate('+z.x+' '+z.y+')"><g class="marker zone-pin" color="'+zoneTone(z)+'" stroke="currentColor" stroke-width="2"><title>'+label+'</title><circle fill="transparent" stroke="none" r="20"/>'+icon+'</g></g>'
}
function zoneFile(z,scope,signal){
 const kind=designations[z.kind],office=byCode[z.office]
 return '<div class="zone-seal '+z.kind+'">'+zoneIcon(z)+'</div><div class="zone-file '+z.kind+'"><span class="kicker">'+kind.label+'</span><h3>'+esc(z.name)+'</h3><span class="zone-area">'+esc(z.area)+'</span>'+localClock(office.code)+'<small>Reporting office · '+esc(office.city)+'</small>'+
  '<p>'+esc(z.note)+'</p>'+zoneReport(z)+'<p>'+esc(scope===z.kind?kind.detail:zoneText(z.kind))+'</p>'+(z.key==='antarctica'?signals(signal):'')+'<div class="links"><a href="#compendium/Locations/'+z.kind+'-zones">'+kind.title+' ↗</a><a href="#map/'+office.code+'">Branch file · '+esc(office.city)+' ↗</a></div></div>'
}
export function atlas(el,code,{web=false,timeZone,files={},editBranch,art='assets/',desk}={}){
 const echo=anomalies.find(a=>a.id===code)
 const startZone=zoneByKey(echo?'antarctica':code)
 const scope=startZone?'zones':modes.some(([id])=>id===code)?code:'branches'
 const zoning=scope!=='branches',pool=!zoning?branches:scope==='zones'?zones:zonesOf(scope)
 const lookup=id=>zoning?pool.find(z=>z.key===id):byCode[id]
 const idOf=b=>b.key||b.code
 let town=null,places=[],signal=echo
 let active=startZone||lookup(code)||(!zoning&&byCode.PH)||pool[0],zoom=1,cx=600,cy=290,drag=null,matched=pool
 let network='agents'
 const layersOn=['assets','routes','posts','threats','incidents','labels']
 const layouts={agents:new Set(layersOn),regular:new Set(layersOn)}
 const overlay=(id,name)=>'<button data-overlay="'+id+'" aria-pressed="true">'+name+'</button>'
 el.innerHTML=`<div class="atlas${web?' command-map':''}" data-network="agents">
 <div class="atlas-top">
 ${web?'<a class="hq-return" href="#dashboard" aria-label="Back to Headquarters">‹ Back</a><a class="atlas-home" href="#home">Home</a>':''}
 <h2>World Atlas</h2>
 <div class="frequencies"><button data-frequency="agents" aria-pressed="true">Agents Channel</button><button data-frequency="regular" aria-pressed="false">Regular Channel</button></div>
 <button type="button" data-drawer aria-expanded="true">Directory</button>
 </div>
 <div class="atlas-grid">
 <div class="plot">
 ${web?'<details class="map-instruments"><summary>Layers</summary>':''}
 ${chartBar}
 <div class="overlay-tools">${overlay('assets','Assets')+overlay('routes','Routes')+overlay('posts','Branches')+overlay('threats','Zones')+overlay('incidents','Incidents')+overlay('labels','Labels')}</div>
 ${web?'</details>':''}
 <div class="map-space"><div class="terrain">
 <canvas class="chart-ground" aria-hidden="true" width="2400" height="1160"></canvas>
 <svg viewBox="0 0 1200 580" class="planet" aria-label="Earth with ${zoning?'zone':'branch'} locations. Select a location in the directory." role="img">
 <defs><pattern id="ruling" width="50" height="50" patternUnits="userSpaceOnUse" y="30"><path d="M0 50V0H50" fill="none" stroke="#fff4cb" opacity=".35" stroke-width=".8" vector-effect="non-scaling-stroke"/></pattern>
 </defs>
 <g class="sphere"><path d="${coast}" fill="transparent" stroke="#1a394a" stroke-width=".55" vector-effect="non-scaling-stroke"/><path class="antarctica" data-territory="AQ" data-name="Antarctica" d="${south}" fill="transparent" stroke="#1a394a" stroke-width=".55" vector-effect="non-scaling-stroke"/><g class="politics">${boundaries.map(([k,n,d])=>'<path data-territory="'+k+'" data-name="'+esc(n)+'" d="'+d+'" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>').join('')}</g>
 <rect width="1200" height="580" pointer-events="none" fill="url(#ruling)"/><path d="M0 280H1200" stroke-dasharray="6 8" stroke="#cdaa75" opacity=".42" stroke-width=".9"/>
 <g class="oceans" pointer-events="none" text-anchor="middle"><text x="130" y="245">PACIFIC</text><text x="480" y="183">ATLANTIC</text><text x="853" y="351">INDIAN</text><text x="557" y="453">SOUTH ATLANTIC</text><text x="797" y="558">ANTARCTICA</text></g>
 <g class="risk-fields" pointer-events="none"></g><g class="routes" pointer-events="none"></g><g class="public-posts"></g><g class="dots"></g><g class="echoes">${echoPins}</g><g class="highlight" pointer-events="none"></g></g><g class="place-labels" pointer-events="none" font-family="Georgia,serif" font-weight="bold" stroke="#102431" stroke-linejoin="round" paint-order="stroke"></g></svg>
 <div class="hover" hidden></div>
 </div></div>
 <div class="atlas-foot"><div class="zoom"><button aria-label="Zoom in" data-z="2">+</button><button aria-label="Zoom out" data-z="0.5">−</button><button aria-label="Center selected location" data-z="focus">◎</button><button data-reset>Reset view</button><output data-magnification></output></div><span>Wheel or pinch to zoom · Drag to pan</span><span data-total></span>
 ${['branches','zones','critical'].includes(scope)?'<a class="signal-link" href="#map/antarctica">3 unknown signals · Antarctica ↗</a>':''}</div>
 <div class="wire-line"><strong>Wireless</strong><span class="wire-copy"></span></div>
 </div>
 <aside class="atlas-paper">
 <div class="regular-index" hidden></div>
 <div class="agency-index">
 <div class="count">October 1932　·　${branches.length} offices　·　${zones.length} zones</div>
 <div class="atlas-modes" role="group" aria-label="Map view">${modes.map(([id,title,num])=>'<a href="#map/'+id+'" class="'+id+'" '+(id===scope?'aria-current="page"':'')+'>'+(designations[id]?zoneIcon({kind:id}):'')+title+' <small>'+num+'</small></a>').join('')}</div>
 <div class="atlas-tools"><input type="search" placeholder="${zoning?'Find a zone or custodian…':'Find a country, city, town or branch…'}" aria-label="${zoning?'Find a zone':'Find a branch'}"><select aria-label="Region" ${zoning?'hidden':''}><option value="">All regions</option>${regions.map(n=>'<option>'+n+'</option>').join('')}</select></div>
 <div class="zone-hits"></div>
 ${zoning?'<div class="zone-intro">'+(scope==='zones'?'Shields mark sanctuaries. Amber marks unsafe sites. Red diamonds mark Critical Zones.':esc(designations[scope].description))+' <a href="#rules/20">Field manual ↗</a></div>':''}
 <details class="layerpick" ${zoning?'hidden':''}><summary>Map layers &amp; legend</summary><div>${layers.map((l,i)=>'<label><input type="checkbox" data-layer="'+i+'" '+(i<3||i===8?'checked':'')+'>'+l+'</label>').join('')}</div><div>${statuses.map((s,i)=>'<span><b style="background:'+colors[i]+'"></b>'+s+'</span>').join('')}</div><small>Symbols · headquarters ◆, cases +, activity ✧, containment □, restriction ×, incident ◷, unknown ?. The ship, aircraft and radio movements are simulated. Daylight and town lights follow the current UTC date. Sensitive campaign reports appear only with permission.</small></details>
 <div class="directory"><div class="listlabel">${zoning?'Zone register':'Branch directory'}</div><div class="branchlist"></div></div>
 <button class="up-directory">↑ Directory &amp; filters</button>
 <div class="entry" aria-label="Selected location"></div>
 ${zoning?'<p class="zone-key">Shading marks whole territories. Pins for islands and regions show approximate locations.</p>':''}
 </div>
 <details class="manifest"><summary>Transport register</summary><div></div></details>
 <details class="provenance"><summary>Chart notes</summary><p class="credit">Fictional agency · approximate October 1932 geography adapted from <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">Historical Basemaps</a> (1930 with selected corrections) and Natural Earth. Traffic and agency reports are simulated. City names use modern references. Sunlight follows the real UTC date. Period boundaries and political labels are approximate.</p></details>
 </aside></div></div>`
 const get=s=>el.querySelector(s),root=get('.atlas'),paper=get('.atlas-paper')
 const svg=get('.planet'),sphere=get('.sphere'),q=get('input'),region=get('select'),list=get('.branchlist'),hover=get('.hover'),highlight=get('.highlight')
 const viewport=get('.map-space'),instruments=get('.map-instruments')
 if(web){
  get('.atlas-top h2').after(get('.chart-clock'))
  instruments.open=matchMedia('(min-width: 860px) and (min-height: 660px)').matches
  instruments.ontoggle=()=>{if(instruments.open&&narrow())drawer(false)}
  // Keep the readout in the visible viewport even when the chart overfills it.
  viewport.append(hover)
 }
 const chart=livingChart(el,()=>{if(!zoning&&q.value)searchExtras(fold(q.value))},timeZone,desk)
 const shown=i=>get('[data-layer="'+i+'"]').checked
 const sound=detail=>window.dispatchEvent(new CustomEvent('lng-sound',{detail}))
 const narrow=()=>matchMedia('(max-width:850px)').matches
 function drawer(open){
  if(web&&narrow()&&open)instruments.open=false
  root.classList.toggle('chart-only',!open)
  get('[data-drawer]').setAttribute('aria-expanded',String(open))
  get('[data-drawer]').textContent=open?'Hide panel':'Directory'
 }
 get('[data-drawer]').onclick=()=>drawer(root.classList.contains('chart-only'))
 drawer(!web||!!code)
 function overlays(){
  const view=layouts[network]
  for(const button of el.querySelectorAll('[data-overlay]')){
   const id=button.dataset.overlay
   button.setAttribute('aria-pressed',String(view.has(id)))
   root.classList.toggle('without-'+id,!view.has(id))
   if(id==='posts')button.textContent=network==='regular'?'Stations':'Branches'
  }
  root.classList.toggle('zone-view',zoning)
  get('.wire-line').hidden=get('[data-band=radio]').getAttribute('aria-pressed')==='false'
 }
 get('.overlay-tools').onclick=e=>{
  const id=e.target.dataset.overlay,view=layouts[network]
  if(id){if(view.has(id))view.delete(id);else view.add(id);overlays()}
 }
 get('[data-band=radio]').addEventListener('click',overlays)
 get('.up-directory').onclick=()=>{paper.scrollTop=0;q.focus({preventScroll:true})}
 const states={}
 function tune(id){
  const regular=id==='regular'
  states[network]=Array.from(el.querySelectorAll('[data-band]'),b=>b.getAttribute('aria-pressed'))
  hover.hidden=true
  paper.scrollTop=0
  root.dataset.network=network=id
  root.querySelector('.planet').setAttribute('aria-label',regular?'Public shipping, rail, aviation and government stations':'Agency traffic and '+(zoning?'zone':'branch')+' locations')
  if(root.animate&&document.documentElement.dataset.motion!=='quiet')get('.routes').animate([{opacity:.1},{opacity:1}],{duration:350})
  for(const b of el.querySelectorAll('[data-frequency]'))b.setAttribute('aria-pressed',String(b.dataset.frequency===id))
  get('.agency-index').hidden=regular
  get('.regular-index').hidden=!regular
  get('.regular-index').innerHTML=regular?'<div class="count">Public service · October 1932</div><h3>Ports &amp; stations</h3>'+civicPosts.map(([place,note],i)=>'<button data-civic="'+i+'"><b>'+place+'</b><span>'+note+'</span></button>').join(''):''
  if(!desk)get('.manifest div').innerHTML=['sea','air','rail'].flatMap(type=>timetables[id][type].map(([name])=>{
   const warning=routeNotice(name,id)
   return '<p><b>'+type+'</b> · '+esc(name)+(warning?'<br><small class="route-advisory">'+esc(warning)+'</small>':'')+'</p>'
  })).join('')
  get('.public-posts').innerHTML=regular?civicPosts.map(([place,note,lon,lat],i)=>{
   const {x,y}=project(lon,lat)
   return '<g transform="translate('+x+' '+y+')" data-civic="'+i+'"><g class="marker"><rect x="-6" y="-6" width="12" height="12" fill="#ffdb84" stroke="#173448"/><title>'+place+'</title></g></g>'
  }).join(''):''
  chart.network(id)
  desk?.tune(id)
  for(const [i,b] of el.querySelectorAll('[data-band]').entries())if((states[id]?.[i]||'true')!==b.getAttribute('aria-pressed'))b.click()
  overlays()
  camera()
 }
 get('.frequencies').onclick=e=>{
  const id=e.target.dataset.frequency
  if(id&&id!==network){tune(id);sound('channel-'+id)}
 }
 function civic(i){
  const [,note,lon,lat]=civicPosts[i],p=project(lon,lat)
  zoomTo(Math.max(zoom,4),p.x,p.y)
  for(const b of el.querySelectorAll('.regular-index button'))b.setAttribute('aria-pressed',String(b.dataset.civic===String(i)))
  const station=get('.regular-index button[aria-pressed=true]')
  if(!narrow()){drawer(true);station.scrollIntoView({block:'nearest'})}
  get('.wire-copy').textContent=note
  if(narrow())drawer(false)
  desk?.station(i)
 }
 get('.regular-index').onclick=e=>{const b=e.target.closest('button[data-civic]');if(b)civic(b.dataset.civic)}
 const status=b=>files[b.code]?.status??profile(b).status
 const plotting=()=>{
 get('.echoes').style.display=(zoning?matched.some(z=>z.key==='antarctica'):shown(8))?'':'none'
 if(zoning){
  for(const path of sphere.querySelectorAll('[data-territory]')){
   const zone=zoneByTerritory(path.dataset.territory)
   if(matched.includes(zone))path.dataset.zone=zone.kind
   else delete path.dataset.zone
  }
  get('.dots').innerHTML=matched.map(zoneMarker).join('')
  return
 }
 get('.politics').style.display=shown(0)?'':'none'
 get('.dots').innerHTML=matched.map(b=>{
 const i=branches.indexOf(b),p=offices[i].p,v=status(b)
 const symbols=[shown(2)&&p.hq?'◆':'',shown(3)&&v===1?'+':'',shown(4)&&[2,3,4].includes(v)?'✧':'',shown(5)&&p.tier==='Containment facility'?'□':'',shown(6)&&files[b.code]?.zone?'×':'',shown(7)?'◷':'',shown(9)&&(v===5||files[b.code]?.unknown)?'?':''].join('')
 if(!symbols&&!shown(1))return ''
 return '<g transform="translate('+b.x+' '+b.y+')" data-code="'+b.code+'"><g class="marker"><circle r="8" fill="transparent" style="stroke:none"/><circle r="2.85" style="fill:'+colors[v]+'"/>'+(symbols?'<text x="2" y="-6">'+symbols+'</text>':'')+'</g></g>'
 }).join('')
 }
 function camera(){
 zoom=limit(zoom,1,64)
 get('[data-magnification]').textContent=+zoom.toFixed(1)+'×'
 svg.dataset.zoom=String(zoom)
 // Cover preserves the 1200 × 580 projection. Clamp to the visible
 // fraction, so even at 1× a portrait viewport can pan across the Earth.
 const halfX=600/zoom*(web?Math.min(1,viewport.clientWidth/(svg.clientWidth||1)):1)
 const halfY=290/zoom*(web?Math.min(1,viewport.clientHeight/(svg.clientHeight||1)):1)
 cx=limit(cx,halfX,1200-halfX);cy=limit(cy,halfY,580-halfY)
 sphere.setAttribute('transform','translate(600,290) scale('+zoom+') translate('+(-cx)+','+(-cy)+')')
 chart.view(zoom,cx,cy,network==='agents'&&matched.includes(active)&&!town&&!signal?active:null,network==='agents'?town||signal:null)
 sphere.querySelectorAll('.marker').forEach(t=>t.setAttribute('transform','scale('+1/zoom+')'))
 if(town||signal||network==='regular'){highlight.innerHTML='';return}
 const b=active,side=(b.x-cx)*zoom>370?-1:1,mobile=svg.clientWidth<560?1.55:1
 if(zoning){
  const color=zoneTone(b),offset=(b.y-cy)*zoom<-235?46:-32
  highlight.innerHTML=matched.includes(b)?'<g transform="translate('+b.x+' '+b.y+') scale('+1/zoom+')"><circle r="23" fill="none" stroke="'+color+'" stroke-width="1.5"/><text y="'+offset+'" text-anchor="middle" style="paint-order:stroke;stroke:#10242b;stroke-width:5px;fill:#fff0d0;font:600 20px Georgia">'+esc(b.name)+'</text></g>':''
  return
 }
 highlight.innerHTML=matched.includes(b)?`<g transform="translate(${b.x} ${b.y}) scale(${mobile/zoom})"><circle r="17" fill="#e3bc6440" stroke="#ffe09b"/><circle r="8" fill="#fff0c5" stroke="#52291a" stroke-width="2"/><path d="M0 -11V-25H${side*26}" stroke="#ffe4aa" fill="none"/><text x="${side*30}" y="-20" text-anchor="${side===1?'start':'end'}" style="paint-order:stroke;stroke:#10242b;stroke-width:5px;fill:#fff0d0;font:600 17px Georgia">${esc(b.city)}</text></g>`:''
 }
 function focus(z){zoom=z;cx=active.x;cy=active.y;camera()}
 function detail(){
 if(town){
  const branch=byCode[town.iso]
  get('.entry').innerHTML='<div><span class="kicker">Gazetteer · <span data-phase>'+chart.phase(town)+'</span></span><h3>'+esc(town.name)+'</h3><p>'+town.lat+'°, '+town.lon+'°</p>'+(branch?'<a href="#map/'+branch.code+'">'+esc(branch.country)+' · '+esc(branch.city)+' office ↗</a>':'')+'</div>'
  for(const button of list.querySelectorAll('button'))button.setAttribute('aria-pressed','false')
  return
 }
 if(!matched.length){get('.entry').innerHTML='<p>No matching locations. Clear your search or reset the map.</p>';return}
 for(const btn of list.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.code===idOf(active)))
 if(zoning){get('.entry').innerHTML=zoneFile(active,scope,signal?.id);return}
 const b=active,p=profile(b),v=status(b),file=files[b.code],related=zones.filter(z=>z.office===b.code)
 const plate=({GB:0,PH:1,US:2,EG:3,JP:4,IN:3,SG:1,AU:5})[b.code]??({Europe:0,Asia:4,Africa:3,'North America':2,'South America':5,Oceania:1})[b.region]??5
 get('.entry').innerHTML=matched.length?`<div class="stamp">${b.code}</div><div><span class="kicker">${esc(p.period)}　·　${esc(p.city)}　/　${p.role}</span><h3>${esc(p.alias)}</h3>${localClock(b.code)}<span class="status" style="border-color:${colors[v]}">Office · ${statuses[v]}</span>
 ${related.map(z=>'<a class="zone-ref '+z.kind+'" href="#map/'+z.key+'">'+zoneIcon(z)+esc(z.name)+' · '+designations[z.kind].label+' ↗</a>').join('')}
 ${b.code==='AQ'?signals():''}
 <div class="branch-plate" role="img" aria-label="Illustrative agency office" style="background-image:url(${art}offices.png);background-position:${(plate%2)*100}% ${Math.floor(plate/2)*50}%"></div>
 <p><strong>The ${esc(b.house)}</strong> · Est. ${p.year} · Director ${p.director}</p>
 ${file?'<p class="hint">Campaign dispatch · '+esc(file.note)+'</p>':''}
 ${editBranch?'<button data-manage>Manage campaign report</button>':''}
 <p>${b.desk} · The office operates behind ${b.front}.</p><p><strong>Case lead</strong>　${b.lead} ${b.clue}</p>${branchOrders(b,p)}<details><summary>Read the full branch file</summary>
 <p>Founded after ${p.founding}. ${p.incident} Local agents tell this story about the house. ${p.rumor}</p>
 <p><strong>${p.tier}</strong> · ${p.focus} · ${p.contact}. ${related.some(z=>z.kind==='safe'&&z.territory===b.code)?p.hazard:'Reported presence · '+p.hazard}.</p>
 <p>${p.kit}. ${p.lock} · Agent clearance for the front office, director approval for sealed holdings.</p>
 <a href="#map/${p.partner.code}">Partner office · ${esc(p.partner.city)} →</a></details><div class="links"><a href="#compendium/Skills/${b.skill}">${catalog[b.skill].name} ↗</a>${web?'<a href="#create//'+b.code+'">Create an Agent here →</a>':''}</div></div>`:'<p>No matching offices. Clear your search or select another region.</p>'
 if(get('[data-manage]'))get('[data-manage]').onclick=()=>editBranch(b)
 }
 function select(b,locate=true){
 if(!b)return
 town=signal=null
 active=b
 history.replaceState(null,'','#map/'+idOf(b))
 cancelAnimationFrame(frame)
 if(locate)focus(zoning?Math.max(b.zoom,zoom):Math.max(4,zoom));else camera()
 detail()
 const current=list.querySelector('[data-code="'+idOf(b)+'"]')
 if(current)list.scrollTop=current.offsetTop-list.offsetTop-list.clientHeight*.42
 }
 const zoneMatches=(z,query)=>fold(zoneSearch(z)+(z.key==='antarctica'?' Unknown anomalies '+anomalies.map(a=>a.id+' '+a.name).join(' '):'')).includes(query)
 function searchExtras(query){
 const hits=!zoning&&query.length>=3?zones.filter(z=>zoneMatches(z,query)):[]
 places=!zoning&&!region.value?chart.find(query):[]
 get('.zone-hits').innerHTML=hits.map(z=>'<a class="zone-ref '+z.kind+'" href="#map/'+z.key+'">'+zoneIcon(z)+esc(z.name)+' · '+designations[z.kind].label+' ↗</a>').join('')+
  places.map((t,i)=>'<button data-town="'+i+'">'+esc(t.name)+' · '+esc(t.iso)+'</button>').join('')
 }
 function filter(find=false){
 const query=fold(q.value)
 if(find)town=signal=null
 searchExtras(query)
 matched=zoning?pool.filter(z=>zoneMatches(z,query)):branches.filter(b=>(!region.value||region.value===b.region)&&fold([b.country,b.city,b.house,b.code,b.desk,profile(b).alias,profile(b).period,profile(b).city].join(' ')).includes(query))
 if(query&&!zoning)matched.sort((a,b)=>Number(fold(b.country).startsWith(query))-Number(fold(a.country).startsWith(query)))
 get('[data-total]').textContent=matched.length+' of '+pool.length
 plotting()
 list.innerHTML=matched.map(b=>zoning?'<button class="'+b.kind+'" data-code="'+b.key+'">'+zoneIcon(b)+'<span>'+esc(b.name)+'<small>'+designations[b.kind].label+'</small></span></button>':'<button data-code="'+b.code+'"><span>'+esc(b.country)+'<small>'+esc(b.city)+'</small></span><i>'+b.code+'</i></button>').join('')||'<p>No results.</p>'
 if(find&&matched.length)active=matched[0]
 if(find&&matched.length===1)select(active)
 else{if(find){cancelAnimationFrame(frame);zoom=1;list.scrollTop=0;history.replaceState(null,'','#map/'+scope)}camera();detail()}
 }
 get('.layerpick').onchange=()=>{plotting();camera()}
 function inspect(){
  drawer(true)
  paper.scrollTop+=get('.up-directory').getBoundingClientRect().top-paper.getBoundingClientRect().top-5
  sound(active.kind==='critical'?'distress':'branch')
 }
 get('.zone-hits').onclick=e=>{
  const pick=e.target.closest('[data-town]')
  if(!pick)return
  town=places[Number(pick.dataset.town)]
  history.replaceState(null,'','#map/branches')
  detail();inspect()
  zoomTo(9,town.x,town.y)
 }
 q.oninput=region.onchange=()=>filter(true)
 q.onkeydown=e=>{if(e.key==='Enter'){if(matched.length)select(matched[0]);else get('.zone-hits a, .zone-hits button')?.click()}}
 list.onclick=e=>{const t=e.target.closest('button');if(t){select(lookup(t.dataset.code));inspect()}}
 get('[data-reset]').onclick=()=>{
  cancelAnimationFrame(frame);zoom=1;cx=600;cy=290
  if(network==='agents'){town=signal=null;q.value='';region.value='';filter();select(active,false)}
  else camera()
 }
 get('.zoom').onclick=e=>{const z=e.target.dataset.z;if(z==='focus'){const b=town||signal||active;zoomTo(town?9:signal?4:zoning?active.zoom:6,b.x,b.y)}else if(z)zoomTo(zoom*+z)}
 let frame=0
 function zoomTo(z,x=cx,y=cy){
 cancelAnimationFrame(frame)
 const start=performance.now(),from=[cx,cy,zoom],dest=limit(z,1,64),duration=document.documentElement.dataset.motionMode!=='full'&&(document.documentElement.dataset.motion==='quiet'||matchMedia('(prefers-reduced-motion: reduce)').matches)?0:200
 function tick(time){
 const t=duration?1-Math.pow(1-Math.min(1,(time-start)/duration),3):1
 cx=from[0]+(x-from[0])*t;cy=from[1]+(y-from[1])*t;zoom=from[2]+(dest-from[2])*t;camera()
 if(t<1&&svg.isConnected)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 }
 svg.ondblclick=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(sphere.getScreenCTM().inverse());zoomTo(zoom*2,p.x,p.y)}
 const fingers=new Map()
 const coordinates=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse())
 function anchored(x,y,z){
  const next=limit(z,1,64)
  cx+=(x-600)*(1/zoom-1/next);cy+=(y-290)*(1/zoom-1/next);zoom=next;camera()
 }
 svg.addEventListener('wheel',e=>{
  e.preventDefault();cancelAnimationFrame(frame)
  const p=coordinates(e.clientX,e.clientY)
  anchored(p.x,p.y,zoom*Math.exp(-e.deltaY*(e.deltaMode ? .044 : .0018)))
 },{passive:false})
 function pair(){
  const [a,b]=fingers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function hit(target){
 const item=desk?.hit(target)
 if(item)return item
 if(network==='regular'){
  const id=target.closest('[data-civic]')?.dataset.civic
  return id!=null?{civic:id}:null
 }
 const id=target.closest('[data-echo]')?.dataset.echo
 if(id)return anomalies.find(a=>a.id===id)
 const pin=target.closest('[data-code]')?.dataset.code
 if(pin)return lookup(pin)
 const territory=target.dataset.territory
 return zoning?matched.find(z=>z.territory&&z.territory===territory):byCode[territory==='AK'?'US':territory]
 }
 svg.onpointerdown=e=>{
 cancelAnimationFrame(frame)
 if(e.button!==0)return
 fingers.set(e.pointerId,coordinates(e.clientX,e.clientY))
 const p=svg.getScreenCTM()
 drag={x:e.clientX,y:e.clientY,cx,cy,point:hit(e.target),scale:p.a*zoom,moved:false}
 svg.setPointerCapture(e.pointerId);hover.hidden=true
 }
 svg.onpointermove=e=>{
 if(fingers.size===2&&fingers.has(e.pointerId)){
  const before=pair()
  fingers.set(e.pointerId,coordinates(e.clientX,e.clientY))
  const after=pair()
  cx-=(after.x-before.x)/zoom;cy-=(after.y-before.y)/zoom
  drag=null;anchored(after.x,after.y,zoom*after.d/before.d);return
 }
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,coordinates(e.clientX,e.clientY))
 if(drag){
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>4)drag.moved=true
 if(drag.moved){cx=drag.cx-dx/drag.scale;cy=drag.cy-dy/drag.scale;camera()}
 }else{
 const b=hit(e.target)
 hover.hidden=!b
 if(b){hover.textContent=b.hint||(b.civic!=null?civicPosts[b.civic][0]:b.id?b.name+' · Unknown anomaly':zoning?b.name+' · '+designations[b.kind].label:(e.target.dataset.name||profile(b).period)+' · '+profile(b).city+' · '+statuses[status(b)])}
 }}
 svg.onpointerleave=()=>hover.hidden=true
 svg.onpointerup=e=>{
  fingers.delete(e.pointerId)
  const b=drag&&!drag.moved&&drag.point
  drag=null
  if(!b)return
  if(b.pick){b.pick();return}
  if(b.civic!=null){civic(b.civic);return}
  if(b.id){location.hash='#map/'+b.id;return}
  if(!matched.includes(b)){q.value='';region.value='';filter()}
  select(b);inspect()
 }
 svg.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null}
 get('.risk-fields').innerHTML=zones.filter(z=>!z.territory&&(!zoning||pool.includes(z))).map(z=>{
  const sizes={pacific:[119,52],bermuda:[24,22],'central-russia':[31,18],'russian-marches':[53,31],sahara:[74,23],amazon:[45,27]}
  const [rx,ry]=sizes[z.key]||[9,8],c=zoneTone(z)
  const oval=x=>'<ellipse cx="'+x+'" cy="'+z.y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" fill="'+c+'" fill-opacity=".13" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>'
  return oval(z.x)+(z.x<rx?oval(z.x+1200):'')
 }).join('')
 desk?.attach({root,drawer,zoomTo,narrow})
 tune('agents')
 filter()
 if(signal){cx=signal.x;cy=signal.y;zoom=4;camera()}
 else if(startZone||byCode[code])select(active)
 if((signal||startZone||byCode[code])&&web)inspect()
 const resize=new ResizeObserver(()=>camera())
 resize.observe(svg)
 if(web)resize.observe(viewport)
 return ()=>{resize.disconnect();chart.dispose();desk?.dispose();cancelAnimationFrame(frame)}
}

