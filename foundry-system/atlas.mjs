import {coast} from './earth.mjs'
import {period} from './maps/period.mjs'
import {profile,colors,statuses} from './branches.mjs'
const layers=['Political map','Organization','Regional headquarters','Active cases','Supernatural activity','Containment facilities','Restricted zones','Historical incidents','Transportation','Unknown phenomena']
const offices=branches.map(b=>({...b,p:profile(b)}))
const routeFrom={GB:'US',US:'BR',EG:'IN',IN:'SG',SG:'PH',PH:'JP',JP:'AU',FR:'IT',DE:'RU',AU:'NZ',ZA:'EG'}
const travel=(x,y)=>'<path d="M'+x.x+' '+x.y+' Q'+(x.x+y.x)/2+' '+(Math.min(x.y,y.y)-26)+' '+y.x+' '+y.y+'" fill="none" stroke="#dbbf87" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"><title>'+x.city+' ↔ '+y.city+'</title></path>'
import {branches,byCode,fold} from './branches.mjs'
import {esc} from './rules.mjs'
import {catalog} from './ledger.mjs'

const regions=[...new Set(branches.map(x=>x.region))].sort()
const limit=(v,a,b)=>Math.min(b,Math.max(a,v))
const dial='<g stroke="#c4a87b" fill="none" opacity=".83" transform="translate(985 421)"><circle r="28"/><circle r="24"/><path d="M0 -39L5 -5L35 0L5 5L0 35L-5 5L-35 0L-5 -5Z"/><path d="M0 -39L0 0L-5 -5Z M35 0L0 0L5 -5Z M0 35L0 0L5 5Z M-35 0L0 0L-5 5Z" fill="#c4a87b"/><text y="-46" stroke="none" fill="#ead4ab" text-anchor="middle" font-size="13">N</text></g>'
export function atlas(el,code,{web=false,files={},editBranch,art='assets/'}={}){
 let active=byCode[code]||byCode.PH,zoom=1,cx=600,cy=275,drag=null,matched=branches
 el.innerHTML=`<div class="atlas">
 <div class="atlas-top"><div><span class="kicker">Ladies &amp; Gentlemen</span><h2>World branches</h2></div><span class="count">October 1932 · ${branches.length} offices</span></div>
 <div class="atlas-tools"><input type="search" placeholder="Find a country, city or branch…" aria-label="Find a branch"><select aria-label="Region"><option value="">All regions</option>${regions.map(n=>'<option>'+n+'</option>').join('')}</select><button data-reset>Reset map</button><button data-full>Fullscreen</button></div>
 <details class="layerpick"><summary>Map layers &amp; legend</summary><div>${layers.map((l,i)=>'<label><input type="checkbox" data-layer="'+i+'" '+(i<3?'checked':'')+'>'+l+'</label>').join('')}</div><div>${statuses.map((s,i)=>'<span><b style="background:'+colors[i]+'"></b>'+s+'</span>').join('')}</div><small>Symbols · headquarters ◆, cases +, activity ✧, containment □, restriction ×, incident ◷, unknown ?. Routes show fictional sea, rail and air connections. Sensitive campaign reports appear only with permission.</small></details>
 <div class="atlas-grid"><div class="plot"><div class="terrain">
 <svg viewBox="0 0 1200 550" class="planet" aria-label="Earth with branch locations. Use the search or directory to reach any branch." role="img">
 <defs><pattern id="ruling" width="50" height="50" patternUnits="userSpaceOnUse" y="30"><path d="M0 50V0H50" fill="none" stroke="#bfd3c5" opacity=".16" stroke-width=".8"/></pattern>
 <linearGradient id="landscape" x2="0" y2="1"><stop stop-color="#577970"/><stop offset=".5" stop-color="#36584f"/><stop offset="1" stop-color="#25453e"/></linearGradient></defs>
 <g class="sphere"><path d="${coast}" fill="url(#landscape)" stroke="#afa784" stroke-width=".9" vector-effect="non-scaling-stroke"/><g class="politics">${period.map(([k,n,d])=>'<path data-territory="'+k+'" data-name="'+esc(n)+'" d="'+d+'" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>').join('')}</g>
 <rect width="1200" height="510" pointer-events="none" fill="url(#ruling)"/><path d="M0 280H1200" stroke-dasharray="6 8" stroke="#cdaa75" opacity=".42" stroke-width=".9"/>
 <g class="oceans" fill="#b8c8bd" font-family="Georgia" font-size="12" letter-spacing="4" opacity=".65"><text x="53" y="249">PACIFIC</text><text x="411" y="166">ATLANTIC</text><text x="799" y="365">INDIAN</text></g>${dial}<g class="routes" pointer-events="none"></g><g class="dots"></g><g class="highlight" pointer-events="none"></g></g></svg>
 <div class="zoom"><button aria-label="Zoom in" data-z="2">+</button><button aria-label="Zoom out" data-z="0.5">−</button><button aria-label="Center selected branch" data-z="focus">◎</button></div><div class="hover" hidden></div></div>
 <div class="atlas-foot"><span>Drag to pan · Double-click to zoom</span><span data-total></span></div>
 <div class="entry" aria-live="polite"></div></div>
 <div class="directory"><div class="listlabel">Branch directory</div><div class="branchlist"></div></div></div>
 <p class="credit">Fictional agency · approximate October 1932 geography adapted from <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">Historical Basemaps</a> (1930 with selected corrections) and Natural Earth. Search uses modern aliases. Period boundaries and political labels are approximate.</p></div>`
 const get=s=>el.querySelector(s),svg=get('svg'),sphere=get('.sphere'),q=get('input'),region=get('select'),list=get('.branchlist'),hover=get('.hover'),highlight=get('.highlight')
 const shown=i=>get('[data-layer="'+i+'"]').checked
 const status=b=>files[b.code]?.status??profile(b).status
 const plotting=()=>{
 get('.politics').style.display=shown(0)?'':'none'
 get('.routes').innerHTML=shown(8)?Object.entries(routeFrom).map(([x,y])=>travel(byCode[x],byCode[y])).join(''):''
 get('.dots').innerHTML=matched.map(b=>{
 const i=branches.indexOf(b),p=offices[i].p,v=status(b)
 const symbols=[shown(2)&&p.hq?'◆':'',shown(3)&&v===1?'+':'',shown(4)&&[2,3,4].includes(v)?'✧':'',shown(5)&&p.tier==='Containment facility'?'□':'',shown(6)&&files[b.code]?.zone?'×':'',shown(7)?'◷':'',shown(9)&&(v===5||files[b.code]?.unknown)?'?':''].join('')
 if(!symbols&&!shown(1))return ''
 return '<g transform="translate('+b.x+' '+b.y+')" data-code="'+b.code+'"><g class="marker"><circle r="4" style="fill:'+colors[v]+'"/>'+(symbols?'<text x="2" y="-6">'+symbols+'</text>':'')+'</g></g>'
 }).join('')
 }
 function camera(){
 zoom=limit(zoom,1,32)
 cx=limit(cx,600/zoom,1200-600/zoom);cy=limit(cy,275/zoom,550-275/zoom)
 sphere.setAttribute('transform','translate(600,275) scale('+zoom+') translate('+(-cx)+','+(-cy)+')')
 get('.oceans').style.display=zoom>1?'none':''
 get('.dots').querySelectorAll('.marker').forEach(t=>t.setAttribute('transform','scale('+1/zoom+')'))
 const b=active,side=(b.x-cx)*zoom>370?-1:1
 highlight.innerHTML=matched.includes(b)?`<g transform="translate(${b.x} ${b.y}) scale(${1/zoom})"><circle r="17" fill="#e3bc6440" stroke="#ffe09b"/><circle r="8" fill="#fff0c5" stroke="#52291a" stroke-width="2"/><path d="M0 -11V-25H${side*26}" stroke="#ffe4aa" fill="none"/><text x="${side*30}" y="-20" text-anchor="${side===1?'start':'end'}" style="paint-order:stroke;stroke:#10242b;stroke-width:5px;fill:#fff0d0;font:600 17px Georgia">${esc(b.city)}</text></g>`:''
 }
 function focus(z){zoom=z;cx=active.x;cy=active.y;camera()}
 function detail(){
 const b=active,p=profile(b),v=status(b),file=files[b.code]
 const plate=({GB:0,PH:1,US:2,EG:3,JP:4,IN:3,SG:1,AU:5})[b.code]??({Europe:0,Asia:4,Africa:3,'North America':2,'South America':5,Oceania:1})[b.region]??5
 get('.entry').innerHTML=matched.length?`<div class="stamp">${b.code}</div><div><span class="kicker">${esc(p.period)}　·　${esc(p.city)}　/　${p.role}</span><h3>${esc(p.alias)}</h3><span class="status" style="border-color:${colors[v]}">${statuses[v]}</span>
 <div class="branch-plate" role="img" aria-label="Illustrative agency office" style="background-image:url(${art}offices.png);background-position:${(plate%2)*100}% ${Math.floor(plate/2)*50}%"></div>
 <p><strong>The ${esc(b.house)}</strong> · Est. ${p.year} · Director ${p.director}</p>
 ${file?'<p class="hint">Campaign dispatch · '+esc(file.note)+'</p>':''}
 ${editBranch?'<button data-manage>Manage campaign report</button>':''}
 <p>${b.desk} · The office operates behind ${b.front}.</p><p><strong>Case lead</strong>　${b.lead} ${b.clue}</p><details><summary>Read the full branch file</summary>
 <p>Founded after ${p.founding}. ${p.incident} Local agents tell this story about the house. ${p.rumor}</p>
 <p><strong>${p.tier}</strong> · ${p.focus} · ${p.contact}. Reported presence · ${p.hazard}.</p>
 <p>${p.kit}. ${p.lock} · Agent clearance for the front office, director approval for sealed holdings.</p>
 <a href="#map/${p.partner.code}">Partner office · ${esc(p.partner.city)} →</a></details><div class="links"><a href="#compendium/Skills/${b.skill}">${catalog[b.skill].name} ↗</a>${web?'<a href="#create//'+b.code+'">Create an Agent here →</a>':''}</div></div>`:'<p>No matching offices. Clear your search or select another region.</p>'
 if(get('[data-manage]'))get('[data-manage]').onclick=()=>editBranch(b)
 for(const btn of list.children)btn.setAttribute('aria-pressed',String(btn.dataset.code===b.code))
 }
 function select(b,locate=true){
 active=b
 history.replaceState(null,'','#map/'+b.code)
 cancelAnimationFrame(frame)
 if(locate)focus(Math.max(4,zoom));else camera()
 detail()
 const current=list.querySelector('[data-code="'+b.code+'"]')
 if(current)list.scrollTop=current.offsetTop-list.offsetTop-list.clientHeight*.42
 }
 function filter(find=false){
 const query=fold(q.value)
 matched=branches.filter(b=>(!region.value||region.value===b.region)&&fold([b.country,b.city,b.house,b.code,b.desk,profile(b).alias,profile(b).period,profile(b).city].join(' ')).includes(query))
 if(query)matched.sort((a,b)=>Number(fold(b.country).startsWith(query))-Number(fold(a.country).startsWith(query)))
 get('[data-total]').textContent=matched.length+' of '+branches.length
 plotting()
 list.innerHTML=matched.map(b=>'<button data-code="'+b.code+'"><span>'+esc(b.country)+'<small>'+esc(b.city)+'</small></span><i>'+b.code+'</i></button>').join('')||'<p>No results.</p>'
 if(find&&matched.length)active=matched[0]
 if(find&&matched.length===1)select(active)
 else{if(find){zoom=1;list.scrollTop=0}camera();detail()}
 }
 get('.layerpick').onchange=()=>{plotting();camera()}
 get('[data-full]').onclick=async e=>{const frame=get('.atlas');try{if(document.fullscreenElement)await document.exitFullscreen();else await frame.requestFullscreen()}catch{frame.classList.toggle('enlarged');e.target.textContent=frame.classList.contains('enlarged')?'Exit fullscreen':'Fullscreen'}}
 q.oninput=region.onchange=()=>filter(true)
 q.onkeydown=e=>{if(e.key==='Enter'&&matched.length)select(matched[0])}
 list.onclick=e=>{const t=e.target.closest('button');if(t)select(byCode[t.dataset.code])}
 get('[data-reset]').onclick=()=>{q.value='';region.value='';zoom=1;filter();select(active,false)}
 get('.zoom').onclick=e=>{const z=e.target.dataset.z;if(z==='focus')zoomTo(6,active.x,active.y);else if(z)zoomTo(zoom*+z)}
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
 svg.onpointerdown=e=>{
 cancelAnimationFrame(frame)
 if(e.button!==0)return
 const p=svg.getScreenCTM()
 drag={x:e.clientX,y:e.clientY,cx,cy,point:e.target.closest('[data-code]')?.dataset.code||e.target.dataset.territory,scale:p.a*zoom,moved:false}
 svg.setPointerCapture(e.pointerId);hover.hidden=true
 }
 svg.onpointermove=e=>{
 if(drag){
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>4)drag.moved=true
 if(drag.moved){cx=drag.cx-dx/drag.scale;cy=drag.cy-dy/drag.scale;camera()}
 }else{
 const b=byCode[e.target.closest('[data-code]')?.dataset.code||e.target.dataset.territory]
 hover.hidden=!b
 if(b){hover.textContent=(e.target.dataset.name||profile(b).period)+' · '+profile(b).city+' · '+statuses[status(b)]}
 }}
 svg.onpointerleave=()=>hover.hidden=true
 svg.onpointerup=()=>{if(drag&&!drag.moved&&byCode[drag.point]){if(!matched.includes(byCode[drag.point])){q.value='';region.value='';filter()}select(byCode[drag.point])};drag=null}
 svg.onpointercancel=()=>drag=null
 filter()
 if(code&&byCode[code])select(active)
}

