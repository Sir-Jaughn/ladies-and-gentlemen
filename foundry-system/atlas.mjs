import {anomalies} from './sky.mjs'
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
const zoneTone=z=>z.kind==='safe'?'#9fe1c0':z.kind==='unsafe'?'#ffcc64':'#ff9988'
const zoneIcon=z=>emblem(z.kind==='safe'?'Sanctuary':'Warning')
function zoneMarker(z){
 const label=esc(z.name)+' · '+designations[z.kind].label
 const icon=z.kind==='safe'?
  '<path d="M0 -15 Q9 -9 14 -10 V1 Q14 10 0 17 Q-14 10 -14 1 V-10 Q-8 -9 0 -15Z" fill="#113e31"/><path d="M0 -8 L2 -1 L8 1 L2 3 L0 10 L-2 3 L-8 1 L-2 -1Z" fill="currentColor" stroke="none"/>':
  '<path d="M0 -16 L16 0 L0 16 L-16 0Z" fill="#521f20"/><path d="M0 -8 V2 M0 6 V8" stroke-width="3.5" stroke-linecap="round"/>'
 return '<g data-code="'+z.key+'" transform="translate('+z.x+' '+z.y+')"><g class="marker zone-pin" color="'+zoneTone(z)+'" stroke="currentColor" stroke-width="2"><title>'+label+'</title><circle fill="transparent" stroke="none" r="20"/>'+icon+'</g></g>'
}
function zoneFile(z,scope,signal){
 const kind=designations[z.kind],office=byCode[z.office]
 return '<div class="zone-seal '+z.kind+'">'+zoneIcon(z)+'</div><div class="zone-file '+z.kind+'"><span class="kicker">'+kind.label+'</span><h3>'+esc(z.name)+'</h3><span class="zone-area">'+esc(z.area)+'</span>'+
  '<p>'+esc(z.note)+'</p><p>'+esc(scope===z.kind?kind.detail:zoneText(z.kind))+'</p>'+(z.key==='antarctica'?signals(signal):'')+'<div class="links"><a href="#compendium/Locations/'+z.kind+'-zones">'+kind.title+' ↗</a><a href="#map/'+office.code+'">Branch file · '+esc(office.city)+' ↗</a></div></div>'
}
export function atlas(el,code,{web=false,files={},editBranch,art='assets/'}={}){
 const echo=anomalies.find(a=>a.id===code)
 const startZone=zoneByKey(echo?'antarctica':code)
 const scope=startZone?'zones':modes.some(([id])=>id===code)?code:'branches'
 const zoning=scope!=='branches',pool=!zoning?branches:scope==='zones'?zones:zonesOf(scope)
 const lookup=id=>zoning?pool.find(z=>z.key===id):byCode[id]
 const idOf=b=>b.key||b.code
 let town=null,places=[],signal=echo
 let active=startZone||lookup(code)||(!zoning&&byCode.PH)||pool[0],zoom=1,cx=600,cy=290,drag=null,matched=pool
 el.innerHTML=`<div class="atlas">
 <div class="atlas-top"><div><span class="kicker">Ladies &amp; Gentlemen</span><h2>World Atlas</h2></div><span class="count">October 1932 · ${branches.length} offices · ${zones.length} known zones</span></div>
 <div class="atlas-modes" role="group" aria-label="Map view">${modes.map(([id,title,num])=>'<a href="#map/'+id+'" class="'+id+'" '+(id===scope?'aria-current="page"':'')+'>'+(designations[id]?zoneIcon({kind:id}):'')+title+' <small>'+num+'</small></a>').join('')}</div>
 <div class="atlas-tools"><input type="search" placeholder="${zoning?'Find a zone or custodian…':'Find a country, city, town or branch…'}" aria-label="${zoning?'Find a zone':'Find a branch'}"><select aria-label="Region" ${zoning?'hidden':''}><option value="">All regions</option>${regions.map(n=>'<option>'+n+'</option>').join('')}</select><button data-reset>Reset map</button><button data-full>Fullscreen</button></div>
 <div class="zone-hits"></div>
 ${zoning?'<div class="zone-intro">'+(scope==='zones'?'Shields mark sanctuaries. Amber marks unsafe sites. Red diamonds mark Critical Zones.':esc(designations[scope].description))+' <a href="#rules/20">Field manual ↗</a></div>':''}
 <details class="layerpick" ${zoning?'hidden':''}><summary>Map layers &amp; legend</summary><div>${layers.map((l,i)=>'<label><input type="checkbox" data-layer="'+i+'" '+(i<3||i===8?'checked':'')+'>'+l+'</label>').join('')}</div><div>${statuses.map((s,i)=>'<span><b style="background:'+colors[i]+'"></b>'+s+'</span>').join('')}</div><small>Symbols · headquarters ◆, cases +, activity ✧, containment □, restriction ×, incident ◷, unknown ?. The ship, aircraft and radio movements are simulated. Daylight and town lights follow the current UTC date. Sensitive campaign reports appear only with permission.</small></details>
 <div class="atlas-grid"><div class="plot">${chartBar}<div class="terrain">
 <canvas class="chart-ground" aria-hidden="true" width="2400" height="1160"></canvas>
 <svg viewBox="0 0 1200 580" class="planet" aria-label="Earth with ${zoning?'zone':'branch'} locations. Select a location in the directory." role="img">
 <defs><pattern id="ruling" width="50" height="50" patternUnits="userSpaceOnUse" y="30"><path d="M0 50V0H50" fill="none" stroke="#fff4cb" opacity=".35" stroke-width=".8" vector-effect="non-scaling-stroke"/></pattern>
 </defs>
 <g class="sphere"><path d="${coast}" fill="transparent" stroke="#1a394a" stroke-width=".55" vector-effect="non-scaling-stroke"/><path class="antarctica" data-territory="AQ" data-name="Antarctica" d="${south}" fill="transparent" stroke="#1a394a" stroke-width=".55" vector-effect="non-scaling-stroke"/><g class="politics">${boundaries.map(([k,n,d])=>'<path data-territory="'+k+'" data-name="'+esc(n)+'" d="'+d+'" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>').join('')}</g>
 <rect width="1200" height="580" pointer-events="none" fill="url(#ruling)"/><path d="M0 280H1200" stroke-dasharray="6 8" stroke="#cdaa75" opacity=".42" stroke-width=".9"/>
 <g class="oceans" pointer-events="none" text-anchor="middle"><text x="130" y="245">PACIFIC</text><text x="480" y="183">ATLANTIC</text><text x="853" y="351">INDIAN</text><text x="557" y="453">SOUTH ATLANTIC</text><text x="797" y="558">ANTARCTICA</text></g>
 <g class="routes" pointer-events="none"></g><g class="dots"></g><g class="echoes">${echoPins}</g><g class="highlight" pointer-events="none"></g></g><g class="place-labels" pointer-events="none" font-family="Georgia,serif" font-weight="bold" stroke="#102431" stroke-linejoin="round" paint-order="stroke"></g></svg>
 <div class="hover" hidden></div></div>
 <div class="atlas-foot"><div class="zoom"><button aria-label="Zoom in" data-z="2">+</button><button aria-label="Zoom out" data-z="0.5">−</button><button aria-label="Center selected location" data-z="focus">◎</button></div><span>Drag to pan · Double-click to zoom</span><span data-total></span>
 ${['branches','zones','critical'].includes(scope)?'<a class="signal-link" href="#map/antarctica">3 unknown signals · Antarctica ↗</a>':''}</div>
 ${zoning?'<p class="zone-key">Shading marks whole territories. Pins for islands and regions show approximate locations.</p>':''}
 <div class="entry" aria-live="polite"></div></div>
 <div class="directory"><div class="listlabel">${zoning?'Zone register':'Branch directory'}</div><div class="branchlist"></div></div></div>
 <p class="credit">Fictional agency · approximate October 1932 geography adapted from <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">Historical Basemaps</a> (1930 with selected corrections) and Natural Earth. Traffic and radio signals are simulated. City names use modern references. Sunlight follows the real UTC date. Period boundaries and political labels are approximate.</p></div>`
 const get=s=>el.querySelector(s),svg=get('.planet'),sphere=get('.sphere'),q=get('input'),region=get('select'),list=get('.branchlist'),hover=get('.hover'),highlight=get('.highlight')
 const chart=livingChart(el,()=>{if(!zoning&&q.value)searchExtras(fold(q.value))})
 const shown=i=>get('[data-layer="'+i+'"]').checked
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
 zoom=limit(zoom,1,32)
 cx=limit(cx,600/zoom,1200-600/zoom);cy=limit(cy,290/zoom,580-290/zoom)
 sphere.setAttribute('transform','translate(600,290) scale('+zoom+') translate('+(-cx)+','+(-cy)+')')
 chart.view(zoom,cx,cy,matched.includes(active)&&!town&&!signal?active:null,town||signal)
 get('.dots').querySelectorAll('.marker').forEach(t=>t.setAttribute('transform','scale('+1/zoom+')'))
 if(town||signal){highlight.innerHTML='';return}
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
 get('.entry').innerHTML=matched.length?`<div class="stamp">${b.code}</div><div><span class="kicker">${esc(p.period)}　·　${esc(p.city)}　/　${p.role}</span><h3>${esc(p.alias)}</h3><span class="status" style="border-color:${colors[v]}">Office · ${statuses[v]}</span>
 ${related.map(z=>'<a class="zone-ref '+z.kind+'" href="#map/'+z.key+'">'+zoneIcon(z)+esc(z.name)+' · '+designations[z.kind].label+' ↗</a>').join('')}
 ${b.code==='AQ'?signals():''}
 <div class="branch-plate" role="img" aria-label="Illustrative agency office" style="background-image:url(${art}offices.png);background-position:${(plate%2)*100}% ${Math.floor(plate/2)*50}%"></div>
 <p><strong>The ${esc(b.house)}</strong> · Est. ${p.year} · Director ${p.director}</p>
 ${file?'<p class="hint">Campaign dispatch · '+esc(file.note)+'</p>':''}
 ${editBranch?'<button data-manage>Manage campaign report</button>':''}
 <p>${b.desk} · The office operates behind ${b.front}.</p><p><strong>Case lead</strong>　${b.lead} ${b.clue}</p><details><summary>Read the full branch file</summary>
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
 if(locate)focus(zoning?b.zoom:Math.max(4,zoom));else camera()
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
 get('[data-full]').onclick=async e=>{const frame=get('.atlas');try{if(document.fullscreenElement)await document.exitFullscreen();else await frame.requestFullscreen()}catch{frame.classList.toggle('enlarged');e.target.textContent=frame.classList.contains('enlarged')?'Exit fullscreen':'Fullscreen'}}
 get('.zone-hits').onclick=e=>{
  const pick=e.target.closest('[data-town]')
  if(!pick)return
  town=places[Number(pick.dataset.town)]
  history.replaceState(null,'','#map/branches')
  detail()
  zoomTo(9,town.x,town.y)
 }
 q.oninput=region.onchange=()=>filter(true)
 q.onkeydown=e=>{if(e.key==='Enter'){if(matched.length)select(matched[0]);else get('.zone-hits a, .zone-hits button')?.click()}}
 list.onclick=e=>{const t=e.target.closest('button');if(t)select(lookup(t.dataset.code))}
 get('[data-reset]').onclick=()=>{town=signal=null;q.value='';region.value='';zoom=1;filter();select(active,false)}
 get('.zoom').onclick=e=>{const z=e.target.dataset.z;if(z==='focus'){const b=town||signal||active;zoomTo(town?9:signal?4:zoning?active.zoom:6,b.x,b.y)}else if(z)zoomTo(zoom*+z)}
 let frame=0
 function zoomTo(z,x=cx,y=cy){
 cancelAnimationFrame(frame)
 const start=performance.now(),from=[cx,cy,zoom],dest=limit(z,1,32),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:200
 function tick(time){
 const t=duration?1-Math.pow(1-Math.min(1,(time-start)/duration),3):1
 cx=from[0]+(x-from[0])*t;cy=from[1]+(y-from[1])*t;zoom=from[2]+(dest-from[2])*t;camera()
 if(t<1&&svg.isConnected)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 }
 svg.ondblclick=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(sphere.getScreenCTM().inverse());zoomTo(zoom*2,p.x,p.y)}
 function hit(target){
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
 const p=svg.getScreenCTM()
 drag={x:e.clientX,y:e.clientY,cx,cy,point:hit(e.target),scale:p.a*zoom,moved:false}
 svg.setPointerCapture(e.pointerId);hover.hidden=true
 }
 svg.onpointermove=e=>{
 if(drag){
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>4)drag.moved=true
 if(drag.moved){cx=drag.cx-dx/drag.scale;cy=drag.cy-dy/drag.scale;camera()}
 }else{
 const b=hit(e.target)
 hover.hidden=!b
 if(b){hover.textContent=b.id?b.name+' · Unknown anomaly':zoning?b.name+' · '+designations[b.kind].label:(e.target.dataset.name||profile(b).period)+' · '+profile(b).city+' · '+statuses[status(b)]}
 }}
 svg.onpointerleave=()=>hover.hidden=true
 svg.onpointerup=()=>{
  const b=drag&&!drag.moved&&drag.point
  drag=null
  if(!b)return
  if(b.id){location.hash='#map/'+b.id;return}
  if(!matched.includes(b)){q.value='';region.value='';filter()}
  select(b)
 }
 svg.onpointercancel=()=>drag=null
 filter()
 if(signal){cx=signal.x;cy=signal.y;zoom=4;camera()}
 else if(startZone||byCode[code])select(active)
 const resize=new ResizeObserver(()=>camera())
 resize.observe(svg)
 return ()=>{resize.disconnect();chart.dispose();cancelAnimationFrame(frame)}
}

