import {reading,tables} from './book.mjs'
import {esc,powers,resolve} from './rules.mjs'
import {fold} from './branches.mjs'
import {professions,gear} from './library.mjs'
import {relicMark} from './relic-marks.mjs'
import {ammoTypes,loadName,shells,hitResult,checkFor,defenseFor,poolName} from './defense.mjs'
import {plan,checkOutcome,settle} from './exchange.mjs'

const num=n=>String(n).padStart(2,'0')
const die=sides=>1+Math.floor(Math.random()*sides)
const jump=(n,s,page=0)=>'<a href="#rules/'+n+(page?'/p'+(page+1):'')+'">'+s+'</a>'
const sections={0:'Getting started',7:'Fieldwork',13:'Survival',16:'Beyond the Veil',19:'The agency',23:'Reference'}
const captions=['','An invitation','The branch office','Playing a scene','A new dossier','Reading a sheet','Your calling','Training','The percentile die','Following a clue','The interview','On the road','Armor & shields','One exchange','Injuries','The cost of fear','The gifts','A ritual','In play','The debrief','Agency territories','Field medicine','Behind the screen','At the table','Field tables']
const plates=['','watch','kit','journal','coat','firstkit','kit','journal','coin','camera','gramophone','compass','watchglass','service','dressing','journal','watchglass','candle','kit','journal','compass','watchglass','journal','service','kit']
const slips={
 1:['The first lead','What changed in the room when the clock struck thirteen?'],
 2:['At the desk','Tell the branch what you found, what remains uncertain and what you need next.'],
 3:['A turn at the table','Name your goal → Agree on the stakes → Roll if needed → Describe the change.'],
 4:['Before you leave','Pick a calling → Assign scores → Train five skills → Check your kit.'],
 5:['Track three resources','HP measures injury. Sanity records the cost of horror. Focus fuels gifts.'],
 7:['A trained eye','A rating of 60 gives targets of 60, 30 and 12 at Regular, Hard and Extreme.'],
 9:['In the register','A signature appears twice. Photograph the page, then look for the second guest.'],
 10:['A question for the clerk','“You wound the clock yourself. When did you notice the extra hand?”'],
 11:['Chart a route','Choose the destination, agree on a travel risk and decide who leads.'],
 14:['Before the next turn','Record lost HP, check the wound threshold and decide who can help.'],
 15:['After the sighting','Pause the scene. Check in with the other players before describing a reaction.'],
 17:['Before the rite','Agree on the price and the risk of an interruption before lighting the first candle.'],
 18:['Keep a record','Note the cause, the effect and when to clear each condition.'],
 20:['Branch register','An office in a Critical Zone can still take cases. Check the territory before departure.'],
 21:['Field note','Record the patient, supply spent and recovery roll. Treat each wound once.'],
 22:['Prepare a lead','Choose a fact the players need. Give them two different ways to uncover it.'],
 23:['Before the session','Open your Agent, check the active token and confirm your equipped weapon.']
}
const topLinks=[[4,'Create an Agent'],[6,'Classes'],[8,'Checks'],[12,'Armor & ammo'],[13,'Combat'],[16,'Abilities'],[24,'Tables']]
const firstCounts={0:0,6:2,8:2,12:4,13:2,16:2,19:2,21:3}
function paginate([title,...lines],n){
 const spreads=[]
 if(n in firstCounts)spreads.push([lines.splice(0,firstCounts[n]),{lab:n}])
 while(lines.length){
  const pair=[]
  // Balance the two facing pages, leaving whole paragraphs together.
  let len=0
  const limit=n===0&&spreads.length===1?Math.ceil(lines.length/2):Infinity
  while(lines.length&&pair.length<limit&&(pair.length<2||len+lines[0].length<1450)){
   len+=lines[0].length+24
   pair.push(lines.shift())
  }
  if(lines.length===1&&pair.length>2){
   const tail=pair.pop()
   lines.unshift(tail)
   len-=tail.length+24
  }
  let cut=1,sum=pair[0].length+24
  while(cut<pair.length-1&&sum+(pair[cut].length+24)/2<len/2)sum+=pair[cut++].length+24
  spreads.push([pair.slice(0,cut),pair.slice(cut)])
 }
 if(n===24){
  const leaves=[]
  for(const [head,...rows] of tables){
   for(let i=0;i<rows.length;i+=12)leaves.push({head,rows:rows.slice(i,i+12)})
  }
  while(leaves.length)spreads.push(leaves.splice(0,2))
 }
 return spreads
}
const volume=reading.map(paginate)
const starts=volume.map((_,i)=>volume.slice(0,i).reduce((a,p)=>a+p.length,0))
const tracks=(now,max)=>'<span class="fl-pips" aria-hidden="true">'+Array.from({length:max},(_,i)=>'<i'+(i<now?' class="full"':'')+'></i>').join('')+'</span>'
const select=(key,label,choices)=>'<label>'+label+'<select name="'+key+'">'+choices.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('')+'</select></label>'
const plate=key=>'<div class="fl-plate">'+(relicMark(key)||relicMark('kit'))+'</div>'
const fields=(...s)=>'<div class="fl-fields">'+s.join('')+'</div>'
const example=(title,body)=>'<aside class="fl-note"><b>'+esc(title)+'</b>'+esc(body)+'</aside>'
const callouts=(n,web)=>'<div class="fl-more">'+({
 0:web?'<a href="#create">Create your Agent →</a>':'<a href="#rules/guide">Play guide →</a>',
 4:web?'<a href="#create">Create your Agent →</a>':jump(6,'Compare callings →'),
 6:'<a href="#compendium/Callings">All classes ↗</a>',
 7:jump(8,'Try a check →'),8:'<a href="#compendium/Skills">Skills ↗</a>',
 12:'<a href="#compendium/Armor">Armor ↗</a><a href="#compendium/Ammunition">Ammunition ↗</a><a href="#compendium/Weapons/holy">Holy ↗</a><a href="#compendium/Weapons/unholy">Unholy ↗</a>',
 13:jump(12,'Test your armor →')+'<a href="#rules/guide/combat">Combat guide ↗</a>',
 16:'<a href="#rules/guide/spells">Spells guide ↗</a>',19:'<a href="#rules/guide/leveling">Leveling guide ↗</a>',
 21:'<a href="#compendium/Gadgets">Gadgets ↗</a><a href="#compendium/Healing%20items">Medical supplies ↗</a>',
 20:'<a href="#compendium/Locations/safe-zones">Safe Zones ↗</a><a href="#compendium/Locations/critical-zones">Critical Zones ↗</a><a href="#map/zones">World Atlas ↗</a>'
}[n]||'')+'</div>'
function laboratory(n){
 const opening=[[0,'Your first ten minutes',1],[4,'Create an Agent'],[8,'Roll a skill check'],[12,'Armor & ammunition'],[13,'Combat & reactions'],[16,'Abilities & spells'],[19,'Advance a skill']]
 const lead=(title,summary)=>'<h3>'+title+'</h3><p>'+summary+'</p>'
 switch(n){
 case 0:return '<h3>At the table</h3><div class="fl-index">'+opening.map(([k,t,p])=>jump(k,'<i>'+num(k)+'</i><span>'+t+'</span><b>›</b>',p)).join('')+'</div><div class="fl-more"><a href="#rules/guide">Play guide ↗</a><a href="#map">World Atlas ↗</a></div>'
 case 8:return '<h3>Test a skill</h3><fieldset class="practice"></fieldset><div class="fl-chance" aria-hidden="true"></div>'
 case 12:return '<h3>Resolve a hit</h3><div class="fl-lab">'+fields(
  select('type','Incoming hit',[['Physical','Physical'],['Energy','Energy']]),
  select('tier','Defense',[[1,'Tier I · 5'],[2,'Tier II · 10'],[0,'None']]),
  select('ammo','Ammunition',ammoTypes.map(t=>[t,loadName(t)])),
  '<label>Damage<input type="number" min="1" max="999" value="7" name="damage" required></label>')+
  '<div data-pool></div><small data-shell hidden></small><div class="fl-chance"></div><div class="fl-ctrl"><button data-roll class="fl-prime">Roll</button><button data-same>Try 62</button><button data-reset>Refill</button></div><output aria-live="polite"></output><small>Default odds · Practice only</small></div>'
 case 13:return lead('Play an exchange','Fire once at 20 ft. Choose the defender’s reaction to see which hit reaches armor.')+'<div class="fl-lab"><div class="fl-ctrl"><button data-evade="90">Failed Dodge</button><button data-evade="32">Dodge tie</button><button data-evade="10">Hard Dodge</button></div><div class="fl-flow" aria-live="polite"></div></div>'
 case 16:return '<h3>Channel a gift</h3><div class="fl-lab">'+select('power','Medium · Channeling 65%',Object.entries(powers).map(([k,p])=>[k,p.name]))+'<div data-gift></div><div class="fl-ctrl"><button class="fl-prime" data-roll>Roll 1d100</button><button data-reset>Reset Focus</button></div><output aria-live="polite"></output></div>'
 case 6:return '<h3>Find your calling</h3><div class="fl-lab">'+select('calling','Agent class',Object.keys(professions).map(k=>[k,k]))+'<div data-career aria-live="polite"></div></div>'
 case 21:return '<h3>Try a field check</h3><div class="fl-lab">'+select('supply','Supply or gadget',Object.entries(gear).filter(([,g])=>g.recovery||g.category==='Gadgets').map(([k,g])=>[k,g.name]))+'<div data-supply></div><label>Skill rating<input name="ability" type="number" min="1" max="99" value="55" required></label><div class="fl-ctrl"><button data-roll class="fl-prime">Roll 1d100</button></div><output aria-live="polite">Practice only. Your dossier stays unchanged.</output></div>'
 case 19:return lead('At the debrief','Research 55 was marked during the case. Try one improvement check.')+'<div class="fl-lab">'+plate('journal')+'<button data-roll class="fl-prime">Roll for advancement</button><output aria-live="polite">Roll above 55 to improve.</output></div>'
 }
}
function meter(el,n){
 el.innerHTML='<span style="width:'+n+'%"></span><b>'+n+'%</b>'
}
function runLab(root,n,skill,practice){
 const q=s=>root.querySelector(s),val=k=>q('[name="'+k+'"]').value
 const out=q('output'),roll=q('[data-roll]'),reset=q('[data-reset]')
 if(n===8){
  practice(q('.practice'),skill)
  const update=()=>meter(q('.fl-chance'),Math.max(0,Math.min(100,Math.floor(+val('rating')/val('difficulty')))))
  root.oninput=update
  update()
 }
 if(n===12){
  const remaining={armor:5,shield:5}
  const key=()=>defenseFor(val('type')),check=()=>checkFor(val('ammo'))
  function draw(){
   const k=key(),max=5*val('tier'),left=remaining[k],c=check()
   q('[data-pool]').innerHTML='<b>'+poolName(k)+' · '+left+' / '+max+' charges</b>'+tracks(left,max)
   const shell=shells[c.type]
   q('[data-shell]').hidden=!shell
   q('[data-shell]').textContent=shell?'Shotguns · '+shell.dice+' · '+shell.effect:''
   meter(q('.fl-chance'),c.percent)
   roll.textContent=left?'Roll 1d'+c.sides:'Apply hit'
   q('[data-same]').hidden=c.sides===2||!left
   out.textContent=left?'Half on '+(c.sides===2?'1':'01–'+c.threshold)+' (−2 charges). Otherwise full (−3 charges).':'No active '+k+'. Full damage without a roll.'
  }
  function test(fixed){
   if(!q('input').reportValidity())return
   const k=key(),c=check(),start=remaining[k],h=hitResult(+val('damage'),start,c,fixed||die(c.sides))
   remaining[k]=h.left
   draw()
   out.textContent=(h.roll?'Rolled '+h.roll:'No roll')+' · '+(h.half?'Half':'Full')+' damage. Lose '+h.loss+' HP. '+poolName(k)+' '+start+' → '+h.left+' (−'+h.cost+').'
  }
  root.oninput=e=>{
   if(e.target.name==='tier')reset.click()
   else draw()
  }
  roll.onclick=()=>test()
  q('[data-same]').onclick=()=>test(62)
  reset.onclick=()=>{remaining.armor=remaining.shield=5*val('tier');draw()}
  draw()
 }
 if(n===13){
  const p=plan({name:'Service revolver',kind:'shoot',skill:'firearms',ammo:6,attacks:2,damage:'1d8',rating:60})
  const hit={...checkOutcome(p,[44]),damage:7}
  function play(v){
   const reaction=resolve(45,1,0,[v])
   const win=settle({plan:p,hits:[hit]},{action:'dodge',result:reaction})
   const result=hitResult(win.damage,5,checkFor('Standard'),1)
   const stages=[['Attack','44 against 60 · '+hit.label],['Dodge',v+' against 45 · '+reaction.label],
    ['Armor',win.damage?'7 damage · 1d2 rolls 1 → 4 damage':'Dodge wins. No defense roll.'],
    ['Record','HP 12 → '+(12-result.loss)+' · Charges 5 → '+result.left+' · Rounds 6 → '+p.left]]
   root.querySelectorAll('[data-evade]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.evade===v)))
   q('.fl-flow').innerHTML=stages.map(([title,s],i)=>'<div style="--step:'+i+'"><i>'+num(i+1)+'</i><span><b>'+title+'</b>'+s+'</span></div>').join('')
  }
  root.querySelectorAll('[data-evade]').forEach(b=>b.onclick=()=>play(+b.dataset.evade))
  play(90)
 }
 if(n===16){
  let focus=10
  function render(){
   const p=powers[val('power')]
   q('[data-gift]').innerHTML='<p>'+esc(p.desc)+'</p><b>Focus · '+focus+' / 10</b>'+tracks(focus,10)+'<small>'+esc([p.cost+' Focus per attempt',p.distance,p.duration,p.damage].filter(Boolean).join(' · '))+'</small>'
   roll.disabled=p.cost>focus
   out.textContent=roll.disabled?'Reset Focus to try this gift.':'Focus is spent even if the check fails.'
  }
  q('select').onchange=render
  roll.onclick=()=>{
   const p=powers[val('power')],r=resolve(65,1,0,[die(100)])
   focus-=p.cost
   render()
   out.textContent='Rolled '+r.n+' · '+r.label+' · −'+p.cost+' Focus. '+(r.success?'Apply the gift with your GM.':p.failure||'The gift fails.')
  }
  reset.onclick=()=>{focus=10;render()}
  render()
 }
 if(n===6){
  const view=()=>{
   const [stats,spec,name,action,passive]=professions[val('calling')]
   q('[data-career]').innerHTML='<p>'+esc(stats)+' · '+esc(spec)+'</p>'+example(name,action)+example('Passive',passive)
  }
  q('select').onchange=view
  view()
 }
 if(n===21){
  const show=()=>{
   const g=gear[val('supply')]
   q('[data-supply]').innerHTML='<p>'+esc(g.brief)+'</p>'+example(g.facts.Check,g.facts.Requires+' · '+g.facts.Time)
   out.textContent='Practice only. Your dossier stays unchanged.'
  }
  if([...q('select').options].some(o=>o.value===skill))q('select').value=skill
  q('select').onchange=show
  roll.onclick=()=>{
   if(!q('input').reportValidity())return
   const g=gear[val('supply')],r=resolve(+val('ability'),1,0,[die(100)])
   const result=g.recovery||g.rollEffect
   let note=g.recovery?'No recovery.':g.facts.Failure
   if(r.success&&result){
    const [,faces,bonus]=/^1d(\d+)(?:\+(\d+))?$/.exec(result.dice)
    const amount=die(+faces)+Number(bonus||0)
    note=result.dice+' → '+amount+' '+result.track+'.'
   }else if(r.success)note=g.facts.Effect
   out.textContent='Rolled '+r.n+' · '+r.label+'. '+note+(g.recovery?' One use spent.':' Device kept.')
  }
  show()
 }
 if(n===19)roll.onclick=()=>{
  const d=die(100),gain=d>55?die(6):0
  out.textContent='Rolled '+d+'. '+(gain?'Gain '+gain+' on 1d6. Research 55 → '+(55+gain)+'.':'Research stays at 55.')+' Clear the mark.'
  roll.textContent='Try a fresh example'
 }
}

function pageTurn(old,book,back){
 if(!old||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(matchMedia('(max-width: 800px)').matches){
  const leaf=old.cloneNode(true)
  leaf.querySelectorAll('.fl-turn,.fl-phone-turn').forEach(node=>node.remove())
  leaf.removeAttribute('data-number')
  for(const x of leaf.querySelectorAll('*'))for(const a of x.getAttributeNames())if(a.startsWith('data-')||a==='name'||a==='id')x.removeAttribute(a)
  leaf.setAttribute('aria-hidden','true')
  leaf.inert=true
  leaf.className='fl-phone-turn'+(back?' reverse':'')
  book.append(leaf)
  leaf.onanimationend=e=>{if(e.target===leaf)leaf.remove()}
  setTimeout(()=>leaf.remove(),850)
  return
 }
 const overlay=document.createElement('div')
 overlay.setAttribute('aria-hidden','true')
 overlay.inert=true
 overlay.className='fl-turn'+(back?' reverse':'')
 const from=back?0:1,to=1-from
 const leaf=document.createElement('div')
 leaf.className='fl-leaf'
 leaf.append(old.children[from].cloneNode(true),book.children[to].cloneNode(true))
 overlay.append(old.children[to].cloneNode(true),leaf)
 for(const x of overlay.querySelectorAll('*')){
  for(const a of x.getAttributeNames())if(a.startsWith('data-')||a==='name'||a==='id')x.removeAttribute(a)
 }
 book.append(overlay)
 leaf.onanimationend=e=>{if(e.target===leaf)overlay.remove()}
 setTimeout(()=>overlay.remove(),950)
}

let clearKeys
export function leaveBook(){
 clearKeys?.()
 clearKeys=null
}
export function ledgerBook(el,route,web,{linked,practice,getPref,put,toggle}){
 const n=Math.max(0,Math.min(24,parseInt(route[1],10)||0)),spreads=volume[n]
 const page=Math.max(0,Math.min(spreads.length-1,Number(/^p(\d+)$/.exec(route[2])?.[1]||1)-1))
 const offset=starts[n]+page,title=reading[n][0],old=el.querySelector('.fl-book')
 const get=s=>el.querySelector(s),resume=Number(getPref('progress',0)),last=Number(getPref('leaf',0))||0
 const marks=getPref('marks',[]),finished=getPref('chapters',[]).filter(v=>Number.isInteger(v)&&v>0&&v<=24)
 let paper=getPref('light',true),size=getPref('size',18),savedOnly=false
 const first=n===0&&page===0,hasLab=spreads[page][1]?.lab!=null
 // Capture the reading position before removing either leaf. Shorter spreads
 // must not lower the document's scroll limit below that position.
 const position=old?window.scrollY:null
 const prev=page?jump(n,'‹　Back',page-1):n?jump(n-1,'‹　Back',volume[n-1].length-1):'<span></span>'
 const next=page+1<spreads.length?jump(n,first?'Begin　›':'Turn page　›',page+1):n===24?jump(0,'Start again　›'):jump(n+1,'Next chapter　›')
 const resumeLink=(resume||last)&&!route[1]&&reading[resume]?jump(resume,'Resume · '+num(resume),last):''
 function leaf(side,data){
  let body=''
  const folio=offset*2+side+1
  if(!data)body=plate('kit')+jump(0,'Return to the beginning')
  else if(data.head)body='<h3>'+esc(data.head[0])+'</h3><table><thead><tr>'+data.head.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+data.rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  else if(data.lab!=null)body=laboratory(n)
  else if(first)body='<div class="fl-title"><div class="fl-kicker">Ladies &amp; Gentlemen</div><h2>The Field Ledger</h2><div class="fl-flourish">◆</div><div class="fl-inn" role="img" aria-label="An engraving of the manor at Blackwood"></div><p>“At midnight, the foyer clock struck thirteen.”</p><div class="fl-kicker">Blackwood　·　1932</div></div>'
  else{
   const head=side?'':page?'<h3>'+esc(n?title:'Your first ten minutes')+'</h3>':'<div class="fl-kicker">Chapter '+num(n)+'</div><h2>'+esc(n===12?'Armor & equipment':title)+'</h2>'
   const copy=data.map((line,i)=>{
    const pieces=line.split(' · ')
    const label=pieces.length>1&&pieces[0].length<=34?'<strong>'+esc(pieces.shift())+' · </strong>':''
    return '<p'+(!i&&!label&&!side&&!page?' class="fl-initial"':'')+'>'+label+linked(pieces.join(' · '))+'</p>'
   }).join('')
   body=head+(side&&!page&&slips[n]&&data.join('').length<570?plate(plates[n]):'')+copy
   if(side&&!page&&slips[n])body+=example(...slips[n])
   if(!side&&!page&&hasLab&&data.join('').length<490)body+=plate(plates[n])
   if(!side&&(!page||n===0))body+=callouts(n,web)
  }
  return '<section class="fl-page '+(side?'fl-right':'fl-left')+'"><div class="fl-running">'+(side?hasLab&&!first?'Practice　/　'+captions[n]:n?captions[n]:'Agent’s handbook':'Ladies &amp; Gentlemen')+'</div><div class="fl-body">'+body+'</div><div class="fl-foot"><span>◆</span>'+num(folio)+'<span>◆</span></div></section>'
 }
 const spread=spreads[page]
 el.innerHTML='<div class="fl-desk">'+
  '<div class="fl-tools"><button data-fold aria-expanded="false">☰　Contents</button><input type="search" placeholder="Find a rule…" aria-label="Search the rulebook">'+resumeLink+
  '<button data-mark></button><button data-saved></button><div class="fl-utils"><button data-light></button><button data-font="-1" aria-label="Smaller type">A−</button><button data-font="1" aria-label="Larger type">A+</button><button data-print>Print</button><a href="Field-Manual.pdf" download>PDF ↓</a></div></div>'+
  '<div class="fl-nav"><a href="#rules">Title page</a>'+topLinks.map(([i,s])=>jump(i,s)).join('')+'<a href="#rules/guide">Play guide ↗</a></div>'+
  '<div class="read-columns"><nav aria-label="Chapters" class="contents" hidden></nav>'+
  '<article class="fl-binding" aria-label="'+esc(title)+'"><div class="fl-book" data-number="'+offset+'">'+leaf(0,spread[0])+leaf(1,spread[1])+'</div></article></div>'+
  '<div class="fl-bottom">'+prev+'<div><span aria-live="polite">'+esc(first?'Rulebook':title)+'　·　'+(page+1)+' / '+spreads.length+'</span><div class="fl-status"><span data-progress></span>'+(n?'<button data-complete></button>':'')+'</div></div>'+next+'</div></div>'
 const desk=get('.fl-desk'),book=get('.fl-book'),toc=get('.contents'),q=get('input[type=search]')
 get('.fl-nav a[href="#rules'+(n?'/'+n:'')+'"]')?.setAttribute('aria-current','page')
 if(hasLab)runLab(get('.fl-right .fl-body'),n,route[2],practice)
 if(route[1]){put('progress',n);put('leaf',page)}
 function open(yes){
  toc.hidden=!yes
  get('[data-fold]').setAttribute('aria-expanded',String(yes))
 }
 function menu(){
  const term=fold(q.value)
  toc.innerHTML=reading.map(([title,...lines],i)=>{
   if(savedOnly&&!marks.includes(i))return ''
   const j=volume[i].findIndex(pair=>pair.some(leaf=>Array.isArray(leaf)?leaf.some(line=>fold(line).includes(term)):leaf.rows&&fold([leaf.head,...leaf.rows].flat().join(' ')).includes(term)))
   if(term&&j<0&&!fold(title+' '+captions[i]).includes(term))return ''
   return (!term&&!savedOnly&&sections[i]?'<span class="kicker">'+sections[i]+'</span>':'')+
    '<a href="#rules/'+i+(j>0?'/p'+(j+1):'')+'" aria-current="'+(n===i?'page':'false')+'"><em>'+num(i)+'</em>'+esc(title)+(marks.includes(i)?' ★':'')+'</a>'
  }).join('')||(savedOnly?'<p>Save a chapter to keep it here.</p>':'<p>No chapters match. Try “Dodge”.</p>')
  get('[data-progress]').textContent=finished.length+' of 24 read'
  get('[data-saved]').textContent=savedOnly?'All chapters':'Bookmarks · '+marks.length
  if(n){
   get('[data-complete]').textContent=finished.includes(n)?'✓ Read':'Mark as read'
   get('[data-complete]').setAttribute('aria-pressed',String(finished.includes(n)))
  }
  get('[data-mark]').textContent=marks.includes(n)?'★ Saved':'☆ Save'
  get('[data-mark]').setAttribute('aria-pressed',String(marks.includes(n)))
  get('[data-light]').textContent=paper?'Dark':'Paper'
  desk.classList.toggle('fl-night',!paper)
  desk.style.setProperty('--fl-size',size+'px')
 }
 q.oninput=()=>{savedOnly=false;open(true);menu()}
 q.onkeydown=e=>{if(e.key==='Enter')toc.querySelector('a')?.click()}
 el.onclick=e=>{
  const t=e.target.closest('button'),d=t?.dataset
  if(!e.target.closest('.fl-tools,.contents'))open(false)
  if(e.target.closest('.contents a'))open(false)
  if(!d||t.closest('.fl-page'))return
  if('complete' in d&&n){toggle(finished,n);put('chapters',finished)}
  if('saved' in d){savedOnly=!savedOnly;q.value='';open(true)}
  if('fold' in d){savedOnly=false;q.value='';open(toc.hidden)}
  if('print' in d)window.print()
  if('mark' in d){toggle(marks,n);put('marks',marks)}
  if('light' in d)put('light',paper=!paper)
  if(d.font)put('size',size=Math.max(15,Math.min(26,size+Number(d.font))))
  menu()
 }
 function key(e){
  if(!desk.isConnected){leaveBook();return}
  if(e.key==='Escape'&&!toc.hidden){open(false);get('[data-fold]').focus();return}
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!toc.hidden||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea,[contenteditable]'))return
  const a=e.key==='ArrowLeft'?get('.fl-bottom>a:first-child'):e.key==='ArrowRight'?get('.fl-bottom>a:last-child'):null
  if(a){e.preventDefault();a.click()}
 }
 document.addEventListener('keydown',key)
 clearKeys=()=>document.removeEventListener('keydown',key)
 menu()
 if(position!==null){
  const missing=Math.ceil(position+innerHeight-document.documentElement.scrollHeight)
  // Extend the paper itself, keeping the controls within reach on shorter spreads.
  if(missing>0)book.style.setProperty('--turn-height',Math.ceil(book.getBoundingClientRect().height+missing)+'px')
  if(window.scrollY!==position)window.scrollTo({top:position,behavior:'instant'})
  if(Number(old.dataset.number)!==offset)pageTurn(old,book,Number(old.dataset.number)>offset)
 }
}
