// Exercise the production build in a disposable Chrome profile. All cloud reads are stubbed.
import {createServer} from 'node:http'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join,resolve,sep,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {moderation} from './admin-browser.mjs'
import {journals} from './journal-browser.mjs'

if(process.argv.includes('--ci')&&!process.env.GITHUB_ACTIONS)process.exit(0)
const chrome=[process.env.CHROME_PATH,process.env.CHROME_BIN,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome','/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>f&&existsSync(f))
if(!chrome){
  if(process.env.GITHUB_ACTIONS)throw Error('A browser is required for the release checks.')
  console.log('To run the portal checks set CHROME_PATH to Chrome.')
  process.exit(0)
}
const root=fileURLToPath(new URL('../website/dist/',import.meta.url))
const system=fileURLToPath(new URL('../foundry-system/',import.meta.url))
const base='/ladies-and-gentlemen/'
const types={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.html':'text/html'}
function exercise(){
 const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 // The host may disable animations. Exercise both motion preferences in
 // this disposable frame without changing what the release does for users.
 const deviceMedia=window.matchMedia.bind(window)
 const motion=new EventTarget()
 const setDevice=value=>{motion.matches=value;motion.dispatchEvent(new Event('change'))}
 setDevice(true)
 window.matchMedia=query=>/prefers-reduced-motion:\s*reduce/.test(query)?motion:deviceMedia(query)
 // Existing visitor with the old Reduce motion switch unchecked on Windows.
 localStorage.setItem('lng.listening-room.1',JSON.stringify({quiet:false,mute:true}))
 const setMotion=value=>{
  const preference=q('.quiet-switch select')
  preference.value=value
  preference.dispatchEvent(new Event('change',{bubbles:true}))
 }
 const original=window.fetch.bind(window)
 window.fetch=(url,opts)=>{
  const address=String(url?.url||url)
  if(address.includes('supabase.co'))return Promise.resolve(Response.json([]))
  if(address.includes('.api.radio-browser.info'))return Promise.resolve(Response.json(address.includes('countrycode=PH')?[
   {name:'Manila News',tags:'news,talk',countrycode:'PH',url_resolved:'https://station.example.org/live',hls:0,codec:'MP3',lastcheckok:1}
  ]:[]))
  return original(url,opts)
 }
 const checkpoint=msg=>original('/__test-progress__',{method:'POST',body:JSON.stringify({checkpoint:location.hash+' · '+msg})}).catch(()=>{})
 const progress=()=>{
  const active=q('.turn-layer .paper-turn')
  if(!q('.binder-tools'))return ''
  const position=q('.paper-track')?.style.transform
  return ' (page '+q('.leaf-number select')?.value+', '+(active?active.dataset.direction+' '+position:'resting')+')'
 }
 const wait=async(fn,msg)=>{
  checkpoint(msg)
  for(let i=0;i<120;i++){
   if(fn())return
   if(i%5===0&&q('.binder-tools'))checkpoint(msg+progress())
   await new Promise(r=>setTimeout(r,35))
  }
  throw Error('Waiting for '+msg+progress())
 }
 const check=(pass,msg)=>{if(!pass)throw Error(msg)}
 const button=label=>all('button').find(b=>b.textContent.trim()===label)
 const route=async(hash,selector)=>{
  location.hash=hash
  await wait(()=>q(selector),selector)
 }
 const fits=stage=>{
  const w=document.documentElement.scrollWidth
  if(w>innerWidth+2){
   const culprit=all('main *').find(n=>n.getBoundingClientRect().right>innerWidth+5)
   throw Error(stage+' has horizontal scroll at '+innerWidth+'px. Content '+w+'px, first excess at '+culprit?.tagName+'.'+culprit?.className)
  }
 }
 const read=k=>JSON.parse(localStorage.getItem(k))
 const capture={}
 const click=HTMLAnchorElement.prototype.click
 HTMLAnchorElement.prototype.click=function(){
  if(this.download){capture[this.download.slice(-3)]=this.href;return}
  return click.call(this)
 }
 let done=false
 function finish(reason){
  if(done)return
  done=true
  parent.postMessage({width:innerWidth,error:reason||''},location.origin)
 }
 addEventListener('error',e=>{if(e.message)finish(e.message+' '+location.hash)})
 addEventListener('unhandledrejection',e=>finish(String(e.reason)+' '+location.hash))
 addEventListener('load',async()=>{
  try{
   await wait(()=>q('.wizard .chapter input'),'first chapter')
   check(document.documentElement.dataset.motion==='full'&&q('.quiet-switch select').value==='full','Respect the old unchecked motion switch')
   check(all('.steps button').length===6,'Expected six chapters')
   const field=q('.chapter .fields input')
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,'Agent Vale')
   field.dispatchEvent(new Event('input',{bubbles:true}))
   await wait(()=>q('.live-file').textContent.includes('Agent Vale'),'preview name')
   const creator=q('.intake-board').getBoundingClientRect()
   for(let i=0;i<6;i++){
    await wait(()=>q('.steps button[aria-current="step"]')===all('.steps button')[i],'chapter '+(i+1))
    if(i===1){
     q('.branch-pick').click()
     await wait(()=>q('.office-search input'),'office search')
     const el=q('.office-search input')
     Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'Vyer')
     el.dispatchEvent(new Event('input',{bubbles:true}))
     await wait(()=>all('.office-matches button').length===1&&q('.office-matches button').textContent.includes('Elba'),'Elba by custodians')
     fits('Office search')
     el.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
     await wait(()=>!q('.office-search'),'close office search')
    }
    if(i===3){
     check(all('.training-row').length===5,'Five distinct slots')
     check(q('.training').textContent.includes('Medium'),'Medium training')
    }
    fits('Chapter '+(i+1))
    const current=q('.intake-board').getBoundingClientRect()
    check(current.width===creator.width&&current.height===creator.height,'Same creator size on every step')
    check(i===5?!!q('.file-index')&&!q('.intake-board .board-clip'):!!q('.intake-board>.board-clip'),'Clipboard first and personnel file last')
    if(i===2){
     q('[aria-label="Decrease Strength"]').click()
     await wait(()=>q('.chapter-advance .gold').disabled,'Finish spending the pool')
     q('[aria-label="Increase Constitution"]').click()
     await wait(()=>q('[aria-label="Increase Constitution"]').disabled&&!q('.chapter-advance .gold').disabled,'Point pool settled')
     button('Restore defaults').click()
    }
    window.scrollTo(0,80)
    const position=window.scrollY
    const go=q('.chapter-advance .gold')
    check(go&&!go.disabled,'Cannot proceed past chapter '+(i+1))
    go.click()
    if(i<5){
     await wait(()=>all('.steps button')[i+1].hasAttribute('aria-current'),'Turn creator page')
     check(window.scrollY===position,'Creator stays at the same viewport position')
    }
   }
   const stamped=label=>q('.filed-imprint strong')?.textContent.startsWith(label)&&q('.filed-imprint .office-seal')&&
    q('.filed-imprint').getAnimations().some(a=>a.animationName==='ink-press')
   await wait(()=>stamped('Checked'),'Press the branch seal before filing')
   await wait(()=>q('.dossier.view-mode[data-phase=open]')&&button('Save sheet'),'read mode')
   fits('Dossier')
   const board=()=>q('.dossier .file-board').getBoundingClientRect()
   const originalSize=board()
   const pageControl=()=>q('.binder-tools .leaf-number select')
   const sameSize=()=>board().width===originalSize.width&&board().height===originalSize.height
   const printed=()=>q('.file-board>.file-leaf>.leaf-paper').getBoundingClientRect()
   const tabs=()=>q('.binder-tools>.tabs').getBoundingClientRect()
   const startY=tabs().y
   check(originalSize.height<=850&&printed().height>380,'Room for entries on a compact board')
   check(q('.leaf-controls')&&all('.binder-tools>.leaf-controls').length===1,'One page navigator')
   check(tabs().height<=90,'Section tabs fit in at most two rows')
   check(q('.identity-band').getBoundingClientRect().bottom<originalSize.top&&tabs().bottom<originalSize.top,'Controls outside folder')
   const left=q('.inside-cover').getBoundingClientRect(),right=q('.file-board>.file-leaf').getBoundingClientRect()
   check(originalSize.bottom<=innerHeight&&originalSize.top>0&&left.height===right.height,'Binder fits on screen')
   check(innerWidth<=1010||Math.abs(left.width-right.width)<1,'Matching covers')
   check(right.height>right.width&&printed().height>printed().width,'Each half of the binder is portrait')
   check(innerWidth<=1010||tabs().bottom-q('.identity-band').getBoundingClientRect().top<=145,'Compact identity and controls')
   check(Math.abs(q('.rings').getBoundingClientRect().left+q('.rings').offsetWidth/2-right.left)<1,'Rings on spine')
   check(getComputedStyle(q('.personnel-title img')).filter.includes('grayscale'),'Monochrome identification copy')
   check(getComputedStyle(q('.identity-band .avatar')).filter==='none','Original portrait inside the file')
   const compact=innerWidth<=1010
   const settled=()=>!q('.turn-layer .paper-turn')&&q('.binder-tools')?.getAttribute('aria-busy')==='false'
   const live=side=>q('.file-board>.file-leaf>.leaf-paper[data-side="'+side+'"]')
   const visiblePages=()=>['left','right'].map(side=>live(side)?.dataset.page||'-').join('|')
   const selected=section=>settled()&&q('.binder-tools .leaf-number b').textContent===section
   const pages=()=>all('.paper-turn .turn-page').map(el=>getComputedStyle(el).transform).join('|')
   const pick=n=>{
    pageControl().value=String(n)
    pageControl().dispatchEvent(new Event('change',{bubbles:true}))
   }
   const checkFold=(n,reverse=false)=>{
    const stage=q('.paper-turn')
    check(stage.dataset.direction===(reverse?'previous':'next'),'Physical direction')
    check(+stage.dataset.front===n&&+stage.dataset.back===n+1,'Front and reverse of sheet '+n)
    const prints=all('.paper-turn .leaf-paper')
    const expected=[n-1,n,n+1,n+2].filter(p=>p>0)
    check(prints.length===expected.length&&expected.every(p=>prints.some(el=>+el.dataset.page===p&&+el.querySelector('.sheet-folio').textContent===p)),'Each printed side is present exactly once during fold '+n)
    for(const el of prints){
     const flow=el.querySelector('.leaf-flow')
     const column=+el.style.getPropertyValue('--column')
     const pitch=flow.offsetWidth+parseFloat(getComputedStyle(flow).columnGap)
     const offset=new DOMMatrixReadOnly(getComputedStyle(flow).transform).m41
     check(Math.abs(offset+pitch*column)<1+column,'Printed column aligns with its folio')
    }
   }
   check(visiblePages()==='-|1'&&pageControl().value==='1','Inside cover faces only page one')
   button('Next page ›').click()
   await wait(()=>q('.paper-turn[data-front="1"]'),'Opening sheet')
   checkFold(1)
   check(!q('.paper-turn .tabs,.paper-turn .file-vitals,.paper-turn .leaf-controls'),'Only the paper curls')
   check(Math.abs(tabs().y-startY)<1,'Tabs remain above the turn')
   check(pageControl().value==='1','Page number waits for the fold')
   await wait(()=>settled()&&pageControl().value==='2','First sheet lands on its reverse')
   check(visiblePages()===(compact?'-|2':'2|3'),'First spread has no page one')
   if(compact){
    checkpoint('First reverse visible')
    await new Promise(resolve=>requestAnimationFrame(resolve))
    checkpoint('Starting facing page slide')
    button('Next page ›').click()
    await wait(()=>q('.paper-turn.pan'),'Pan from the left face to the facing right page')
    await wait(()=>settled()&&visiblePages()==='-|3','Third page on phone')
   }else{
    check(live('left').getBoundingClientRect().right<right.left&&live('right').getBoundingClientRect().left>right.left,'Text frames straddle the spine')
    check(q('.leaf-number .page-picker').textContent.startsWith('02–03 /'),'Counter names the open spread')
   }
   document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}))
   await wait(()=>q('.paper-turn[data-front="3"]'),'Lift page 3 with keyboard')
   checkFold(3)
   const start=pages()
   await wait(()=>q('.paper-turn')&&pages()!==start,'Page curls between frames')
   fits('Moving the paper over the rings')
   await wait(()=>settled()&&visiblePages()===(compact?'-|4':'4|5'),'Only 4 and 5 remain on the second spread')
   q('.binder-tools .leaf-controls>button:first-of-type').click()
   await wait(()=>q('.paper-turn[data-direction=previous] .leaf-recto .leaf-flow'),'Return a printed page from the spine')
   checkFold(3,true)
   check(q('.paper-turn .turn-page')&&q('.turn-layer').inert&&sameSize(),'Previous uses a two-faced fold at the spine')
   await wait(()=>settled()&&visiblePages()===(compact?'-|3':'2|3'),'Return from the second spread')
   pick(1)
   await wait(()=>settled()&&visiblePages()==='-|1','Choose page one')
   button('Skills').click()
   await wait(()=>q('.turn-layer .paper-turn'),'Section jump curls')
   await wait(()=>selected('Skills'),'Multiple skill pages')
   const skillPage=()=>all('.file-board>.file-leaf [data-section=Skills]:not([inert]) .skill summary:not([inert])')
   const first=skillPage()[0],firstSkill=+pageControl().value
   check(first&&sameSize(),'The first skill is visible')
   button('Next page ›').click()
   await wait(()=>settled()&&+pageControl().value>firstSkill&&first.inert,'Second spread of skills')
   check(sameSize()&&skillPage().length>0,'Skills keep the same clipboard and expose new rows')
   if(!compact){
    const windowBox=q('.file-leaf [data-section=Skills] .leaf-window').getBoundingClientRect()
    const boxes=skillPage().map(el=>el.getBoundingClientRect())
    check(boxes.some(r=>r.left<right.left)&&boxes.some(r=>r.left>right.left),'Live skill rows fill both sides of the spread')
    check(boxes.every(r=>r.left>=windowBox.left-1&&r.right<=windowBox.right+1),'Active rows fit their printed columns')
    const names=skillPage().map(el=>el.textContent)
    check(names.length===new Set(names).size,'No duplicate skill rows across the binding')
   }
   pick(firstSkill)
   await wait(()=>settled()&&+pageControl().value===firstSkill&&!first.inert,'Return to the first skill')
   const search=q('.file-board>.file-leaf [aria-label="Search skills"]')
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(search,'Channeling')
   search.dispatchEvent(new Event('input',{bubbles:true}))
   await wait(()=>skillPage().some(s=>s.textContent==='Channeling'),'Filtering returns to visible results')
   await wait(()=>q('.file-board>.file-leaf [aria-label="Mark Channeling"]'),'skill flags')
   fits('Skill rows')
   button('Practice D100').click()
   await wait(()=>q('.quick-check[open]'),'Practice on the sheet')
   q('.quick-check .roll-check').click()
   await wait(()=>q('.quick-check .check-out [role=status]')?.textContent.includes('Rolled'),'Sheet skill result')
   fits('Sheet practice')
   q('[aria-label="Close practice"]').click()
   await wait(()=>!q('.quick-check'),'close practice')
   q('.file-board>.file-leaf [aria-label="Mark Channeling"]').click()
   check(!button('Journal')&&all('.binder-tools .tabs button').length===6,'Six sheet tabs without a Journal')
   button('Notes').click()
   await wait(()=>selected('Notes')&&q('.marked-list')?.textContent.includes('Channeling'),'review list')
   button('Edit sheet').click()
   await wait(()=>q('.case-review textarea'),'edit case notes')
   const note=q('.case-review textarea')
   Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(note,'Keep the brass key.')
   note.dispatchEvent(new Event('input',{bubbles:true}))
   await wait(()=>note.value==='Keep the brass key.','case notes update')
   button('Inventory').click()
   await wait(()=>selected('Inventory')&&q('.more-gear'),'catalog equipment')
   q('.more-gear').open=true
   for(const [key,name] of [['polestar','Polestar'],['tux','dinner jacket'],['pistolbox','Pistol rounds']]){
    const search=q('.more-gear input[type=search]'),count=all('.inventory-plate').length
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(search,name)
    search.dispatchEvent(new Event('input',{bubbles:true}))
    const choice=()=>q('.more-gear [data-stock="'+key+'"]')
    await wait(()=>choice()?.closest('article').querySelector('p').textContent,'description '+key)
    choice().click()
    await wait(()=>all('.inventory-plate').length===count+1,'inventory plate '+key)
   }
   const spent=q('.lg-tracks input[type=number]')
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(spent,'2')
   spent.dispatchEvent(new Event('input',{bubbles:true}))
   const ammo=all('.dossier select').find(x=>x.querySelector('option[value="HE"],option:nth-child(2)')?.textContent==='HE')
   ammo.value='HE'
   ammo.dispatchEvent(new Event('change',{bubbles:true}))
   const send=()=>q('.packet-options button')
   await wait(()=>send(),'transfer ammunition')
   const ask=window.confirm
   window.confirm=()=>false
   send().closest('details').open=true
   send().click()
   check(send()?.textContent.includes('14 + 7'),'cancel packet')
   fits('Ammunition transfer')
   window.confirm=()=>true
   send().click()
   window.confirm=ask
   await wait(()=>q('.packet-options')?.textContent.includes('No packets left'),'spend exactly one packet')
   button('View sheet').click()
   await wait(()=>q('.dossier.view-mode'),'view inventory')
   button('Save sheet').click()
   await wait(()=>!button('Save sheet')&&read('lng-v3-local')?.length===1,'save guest copy')
   await wait(()=>stamped('Saved'),'Press the revision stamp after saving')
   check(!read('lng-draft-guest'),'draft cleared on save')
   for(const section of ['Abilities','Notes','Token','Overview']){
    button(section).click()
    await wait(()=>selected(section),'Flip to '+section)
    check(sameSize(),section+' stays on the same size clipboard')
    if(section==='Token'){
     await wait(()=>q('.square-token[data-frame="Medium"] .frame-ink')?.naturalWidth===512,'Medium plate rendered')
     const tile=q('.square-token[data-frame="Medium"]')
     check(getComputedStyle(tile).borderRadius==='0px'&&Math.abs(tile.offsetWidth-tile.offsetHeight)<2,'Square token preview')
    }
   }
   button('Export JSON').click()
   await wait(()=>capture.son,'exported document')
   const sheet=await (await original(capture.son)).json()
   check(sheet.format==='lng-agent'&&sheet.schema===1&&sheet.system.calling==='Medium'&&sheet.system.bio.branch==='PH','Foundry JSON contract')
   check(sheet.system.armorSpent===2&&sheet.system.ammoType==='HE','Charge and load export')
   const received=k=>sheet.items.find(i=>i.system.catalogKey===k)?.system
   check(received('polestar')?.reserve===21&&received('polestar').ammo===7&&received('pistolbox')?.quantity===0&&received('tux')?.protection===1,'Export new equipment and packet transfer')
   check(sheet.system.trained.channel&&sheet.system.bio.advancement==='Keep the brass key.','Export review fields')
   q('.file-more summary').click()
   button('Service card').click()
   await wait(()=>q('.card-case[open]'),'service card')
   button('Download PNG').click()
   await wait(()=>capture.png?.startsWith('data:image/png'),'PNG')
   button('Close card').click()
   await route('characters','.agent-file .file-cover')
   check(getComputedStyle(q('.file-cover img')).filter.includes('grayscale'),'Monochrome file cover')
   const sideTab=(folder,button)=>{
    const el=q(folder+' .folder-tab'),tab=el.getBoundingClientRect(),face=q(folder).getBoundingClientRect()
    check(Math.abs(tab.left-face.right)<2&&tab.top>face.top&&tab.bottom<face.bottom&&tab.right<=innerWidth,'File tab fits the right edge of '+folder)
    check(getComputedStyle(el).writingMode==='vertical-rl'&&el.scrollHeight<=el.clientHeight,'Vertical file number fits on '+folder)
    const hit=document.elementFromPoint(tab.left+tab.width/2,tab.top+tab.height/2)
    check(hit?.closest(button)===q(button),'Clickable file tab on '+folder)
    return {tab,hit}
   }
   const chooseFolder=async()=>{
    q('.agent-file').scrollIntoView({block:'center',behavior:'instant'})
    const tile=q('.agent-file').getBoundingClientRect()
    check(tile.height>tile.width,'Register files are upright')
    sideTab('.agent-file','.file-cover').hit.click()
    await wait(()=>q('.dossier[data-phase=closed] .unseal-folder'),'Select a closed dossier')
    const cover=q('.folder-cover').getBoundingClientRect(),desk=q('.file-desk').getBoundingClientRect()
    const {tab,hit}=sideTab('.folder-cover','.unseal-folder')
    check(cover.height>cover.width&&Math.abs((cover.left+tab.right)/2-(desk.x+desk.width/2))<2,'Closed cover and side tab are centered together')
    check(getComputedStyle(q('.file-leaf')).visibility==='hidden'&&getComputedStyle(q('.binder-tools')).visibility==='hidden','No contents or sheet controls under a closed cover')
    check(!q('.folder-hinge').getAnimations().some(a=>a.playState==='running'),'No automatic opening')
    hit.click()
   }
   setMotion('system')
   await wait(()=>document.documentElement.dataset.motion==='quiet','Use reduced device setting')
   setMotion('full')
   await wait(()=>document.documentElement.dataset.motion==='full','Explicit full motion wins over device setting')
   await chooseFolder()
   const rotation=()=>q('.folder-hinge')?.getAnimations().find(a=>a.effect.getTiming().duration>700)
   await wait(rotation,'Click the closed cover to open')
   const opening=rotation()
   const coverTransform=()=>getComputedStyle(q('.folder-hinge')).transform
   check(sameSize()&&all('.rings i').length===4&&!q('.file-board .board-clip'),'Saved dossier is side bound')
   check(q('.inside-file').inert&&getComputedStyle(q('.inside-cover')).visibility==='hidden','Closed cover hides left side')
   await wait(()=>opening.currentTime>235&&q('.folder-hinge')&&coverTransform().startsWith('matrix3d'),'Opening cover is rotating')
   const firstAngle=coverTransform()
   await wait(()=>opening.currentTime>440&&q('.folder-hinge')&&coverTransform()!==firstAngle,'Printed folder moves through different angles')
   await wait(()=>q('.dossier[data-phase=open]'),'Open folder settles')
   setDevice(false)
   setMotion('system')
   await wait(()=>document.documentElement.dataset.motionMode==='system','Return to device control')
   // Grab a lifted corner away from its small button. Moving only the
   // vertical coordinate must change the crease on the very same leaf.
   {
    const paper=q('.file-board>.file-leaf>.leaf-paper'),rect=paper.getBoundingClientRect()
    const pointer=(target,type,x,y,kind='mouse')=>target.dispatchEvent(new PointerEvent(type,{
     pointerId:31,pointerType:kind,isPrimary:true,bubbles:true,cancelable:true,clientX:x,clientY:y
    }))
    const at=(type,x,y)=>pointer(paper,type,rect.right-x,rect.top+y)
    const current=()=>pageControl().value.padStart(2,'0')
    const ready=()=>!q('.turn-layer .paper-turn')
    const y=scrollY
    at('pointermove',76,65)
    const lifted=q('.turn-layer .paper-turn.held')
    check(lifted&&current()==='01','Printed corner lifts without advancing')
    at('pointerdown',76,65)
    at('pointermove',202,107)
    const angled=pages()
    at('pointermove',202,254)
    check(lifted===q('.turn-layer .paper-turn.held')&&pages()!==angled,'Same leaf follows a vertical drag')
    check(current()==='01'&&lifted.querySelector('.leaf-recto[data-page="3"]'),'Page three is ready underneath while page one is held')
    checkFold(1)
    check(lifted.querySelector('.turn-page .leaf-paper .record-photo img'),'Fold carries the printed record')
    at('pointerup',202,254)
    await wait(()=>ready()&&pageControl().value==='2'&&visiblePages()===(compact?'-|2':'2|3'),'Drop a diagonal pull')
    const leftSide=q('.file-board>.inside-cover')
    const back=(type,x)=>pointer(leftSide,type,leftSide.getBoundingClientRect().left+x,rect.bottom-22,'touch')
    back('pointerdown',19)
    back('pointermove',138)
    check(q('.paper-turn.held[data-direction=previous]'),'Touch can pull the left corner')
    back('pointercancel',138)
    await wait(()=>ready()&&current()==='02','Cancelled return restores the original page')
    back('pointerdown',19)
    back('pointermove',132)
    back('pointerup',132)
    await wait(()=>ready()&&current()==='01','Release touch to turn back')
    const photo=q('.file-board>.file-leaf .record-photo img')
    const box=photo.getBoundingClientRect()
    const pull=(type,x)=>pointer(photo,type,box.left+box.width/2-x,box.top+box.height/2)
    pull('pointerdown',0)
    pull('pointermove',87)
    check(q('.paper-turn.held'),'Can grab the identification photograph')
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true,bubbles:true}))
    await wait(()=>ready()&&current()==='01'&&q('.dossier[data-phase=open]'),'Escape puts the page back and leaves the folder open')
    // Even with motion reduced the physical paper follows a deliberate
    // drag. Verify the printed reverse actually intersects the viewport.
    async function visibleFold(page){
     const ink=q('.paper-turn.held [data-page="'+page+'"] > .leaf-paper')
     check(ink?.checkVisibility({opacityProperty:true,visibilityProperty:true}),'Reverse face '+page+' is displayed during the drag')
     let region
     const observer=new IntersectionObserver(([entry])=>{region=entry.intersectionRect})
     observer.observe(ink)
     try{await wait(()=>region,'Measure exposed print '+page)}finally{observer.disconnect()}
     check(region.width>5&&region.height>5,'Reverse face '+page+' is inside the visible fold')
     return ink.getBoundingClientRect()
    }
    setDevice(true)
    const grip=q('.grip-br')
    const dragCorner=(type,x,y)=>pointer(grip,type,rect.right-x,rect.bottom-y)
    dragCorner('pointerdown',14,14)
    dragCorner('pointermove',rect.width*.5,80)
    const curling=q('.paper-turn.held'),early=await visibleFold(2)
    dragCorner('pointermove',rect.width*.86,143)
    const later=await visibleFold(2)
    check(curling===q('.paper-turn.held')&&Math.abs(early.x-later.x)>8&&current()==='01','Pointer controls the visible back while the selection stays put')
    dragCorner('pointerup',rect.width*1.75,143)
    await wait(()=>q('.paper-turn:not(.held)')===curling&&current()==='01','Finish from the held sheet under reduced motion')
    const dropped=pages()
    await wait(()=>!ready()&&pages()!==dropped,'Released paper moves over multiple frames')
    await wait(()=>settled()&&current()==='02','Release reaches the first reverse')
    setDevice(false)
    setMotion('quiet')
    await wait(()=>document.documentElement.dataset.motion==='quiet','Site motion preference')
    back('pointerdown',19)
    back('pointermove',rect.width*.66)
    await visibleFold(1)
    back('pointercancel',rect.width*.66)
    await wait(()=>settled()&&current()==='02','Cancel a quiet touch drag')
    back('pointerdown',19)
    back('pointerup',rect.width*1.7)
    await wait(()=>q('.paper-turn[data-direction=previous]')&&current()==='02','A fast flick still shows the returning paper')
    await wait(()=>settled()&&current()==='01','Flick settles on page one')
    setMotion('system')
    await wait(()=>document.documentElement.dataset.motion==='full','Restore site motion preference')
    check(Math.abs(scrollY-y)<2&&sameSize(),'Grabbing a page keeps the binder fixed')
   }
   const corner=q('.grip-br')
   check(corner&&q('.grip-tr')&&!q('.grip-bl')&&parseFloat(getComputedStyle(corner,'::after').width)>20,'Visible folded corners point forward on the first sheet')
   corner.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse'}))
   await wait(()=>q('.turn-layer .paper-turn.held'),'Preview corner')
   corner.click()
   await wait(()=>q('.paper-turn[data-direction=next]:not(.held)'),'Open another page from the corner')
   await wait(()=>settled()&&q('.grip-bl'),'The turn settles')
   q('.grip-tl').click()
   await wait(()=>q('.paper-turn[data-direction=previous]'),'Turn back from the top left')
   await wait(()=>!q('.paper-turn')&&!q('.grip-tl'),'Return to the inside cover')
   button('Skills').click()
   await wait(()=>selected('Skills')&&q('.grip-bl'),'Section turn settles across the rings')
   q('.close-folder').click()
   await wait(()=>q('.dossier[data-phase=gathering] .inside-file')?.inert&&!q('.folder-motion'),'Gather before closing')
   await wait(()=>q('.dossier[data-phase=closing] .folder-hinge')&&!q('.paper-turn'),'Close over settled stack')
   await wait(()=>q('.agent-file .file-cover'),'Close folder')
   setDevice(true)
   await chooseFolder()
   await wait(()=>q('.dossier[data-phase=open] .swing-shut'),'Open inside cover')
   const lastPage=pageControl().options.length
   pick(lastPage)
   await wait(()=>settled()&&+pageControl().value===lastPage,'Open the last printed reverse')
   check(button('Next page ›').disabled&&!q('.grip-br')&&q('.grip-bl'),'No phantom next sheet')
   const lastFolio=pageControl().selectedOptions[0].textContent==='End of file'?'end':String(lastPage)
   check(visiblePages()===(compact?'-|'+lastFolio:lastFolio+'|-'),'Last verso faces the inside back cover')
   if(!compact)check(q('.rear-lining').getAttribute('aria-hidden')==='false','Rear lining is visible')
   pick(1)
   await wait(()=>settled()&&visiblePages()==='-|1','Back to the cover')
   q('.swing-shut').click()
   await wait(()=>q('.agent-file .file-cover'),'Shut the cover to return to the selector')
   await chooseFolder()
   await wait(()=>q('.dossier.view-mode[data-phase=open]')&&button('Notes'),'Reopen folder')
   button('Notes').click()
   await wait(()=>selected('Notes')&&q('.file-board>.file-leaf .note-commands'),'Notes section')
   check(!q('.folder-motion,.paper-turn')&&!q('.inside-file').inert,'Reduced motion opens a usable file and changes pages without a curl')
   setDevice(false)
   button('New note').click()
   await wait(()=>q('.file-board>.file-leaf .writing svg'),'Sketch on the sheet')
   const frame=q('.file-board>.file-leaf [data-section=Notes] .leaf-window').getBoundingClientRect()
   for(const el of all('.file-board>.file-leaf .writing :is(svg,textarea,button.gold)')){
    const area=el.getBoundingClientRect()
    check(area.left>=frame.left-1&&area.right<=frame.right+1&&area.bottom<=frame.bottom+1,'Write, draw and file on one page')
   }
   await route('dashboard','.field-desk')
   check(q('.desk-feature').textContent.includes('Agent Vale'),'Dashboard selection')
   fits('Dashboard')
   const before=localStorage.getItem('lng-v3-local')
   check(q('[aria-label="Practice skill"]').value==='channel','Use the saved pinned skills')
   all('.challenge button')[1].click()
   await wait(()=>q('.challenge button[aria-pressed=true]')?.textContent.includes('37%'),'Hard threshold')
   q('.roll-check').click()
   await wait(()=>q('.check-out [role=status]')?.textContent.includes('Rolled'),'Dashboard roll')
   button('Try a class').click()
   await wait(()=>q('[aria-label="Sample class"]')?.options.length===6,'six classes')
   button('My Agent').click()
   await wait(()=>q('.desk-feature h2')?.textContent==='Agent Vale','back to Agent')
   const files=new DataTransfer()
   files.items.add(new File([JSON.stringify({...sheet,name:'Visiting Agent'})],'visit.json',{type:'application/json'}))
   const fileInput=q('[aria-label="Import a dossier"]')
   fileInput.files=files.files
   fileInput.dispatchEvent(new Event('change',{bubbles:true}))
   await wait(()=>q('.import-preview[open] .changed')&&button('Open as a copy'),'matching ID preview')
   fits('Review import')
   q('.import-preview .review-buttons button:last-child').click()
   await wait(()=>!q('.import-preview'),'Cancel import')
   check(before===localStorage.getItem('lng-v3-local'),'Practice and a canceled import must preserve the roster')
   await route('characters','.file-cover')
   fits('My Dossiers')
   await chooseFolder()
   await wait(()=>q('.view-mode[data-phase=open]'),'reopen saved dossier')
   setMotion('full')
   await wait(()=>document.documentElement.dataset.motionMode==='full','Full library motion')
   setDevice(true)
   await route('compendium/Weapons/holy','[data-order="holy"][aria-pressed=true]')
   check(all('.volume-grid .relic-mark.holy').length===5,'Five Holy Weapons')
   fits('Holy collection')
   q('[data-order="unholy"]').click()
   check(all('.volume-grid .relic-mark.unholy').length===5,'Five Unholy Weapons')
   check(location.hash==='#compendium/Weapons/unholy','Shareable Unholy collection')
   const seek=q('[aria-label="Search the compendium"]')
   seek.value='20x102mm'
   seek.dispatchEvent(new Event('input',{bubbles:true}))
   check(q('.volume-grid strong')?.textContent.includes('Horned One'),'Find a weapon by its cartridge')
   seek.value='';seek.dispatchEvent(new Event('input',{bubbles:true}))
   q('[data-order="holy"]').click()
   all('.volume-grid .folio').find(n=>n.textContent.includes('Regulators')).click()
   const entry=q('.page-leaf[open]')
   check(entry.getAnimations().some(a=>a.animationName==='open-entry'),'Compendium entry unfolds with full motion')
   check(entry.querySelector('.case-exhibit')?.textContent.includes('tool chest')&&entry.querySelector('.case-lead'),'Regulators history and lead are present')
   const lifted=getComputedStyle(entry).transform
   await wait(()=>getComputedStyle(entry).transform!==lifted,'Compendium entry moves as it opens')
   check(all('.vault-forms>div').length===3&&q('.vault-forms').textContent.includes('The Son'),'All three forms')
   fits('Relic details')
   q('[data-pick]').click()
   await wait(()=>button('Agent Vale'),'add to an existing dossier')
   button('Agent Vale').click()
   await wait(()=>q('.dossier[data-phase=open] details[open] .relic-notes'),'new inventory entry')
   check(q('.relic-notes').textContent.includes('Mother 7/7 · Father 7/7'),'two loaded pistols')
   fits('Inventory checks')
   all('.relic-practice button').find(n=>n.textContent.includes('Constitution')).click()
   await wait(()=>q('.quick-check [aria-label="Practice skill"]')?.value==='con','practice combining')
   q('.quick-check .roll-check').click()
   await wait(()=>q('.quick-check [role=status]')?.textContent.includes('Rolled'),'practice Constitution result')
   q('[aria-label="Close practice"]').click()
   await wait(()=>!q('.quick-check'),'close Constitution practice')
   check(localStorage.getItem('lng-v3-local')===before,'Opening a relic must not change the saved record')
   button('Save sheet').click()
   await wait(()=>!button('Save sheet')&&read('lng-v3-local')[0].sheet.items.at(-1)?.system.relic==='regulators','save both pistols')
   capture.son=''
   button('Export JSON').click()
   await wait(()=>capture.son,'export a relic')
   const updated=await (await original(capture.son)).json()
   const pistols=updated.items.at(-1).system
   check(pistols.relicMode==='mother'&&pistols.partnerAmmo===7&&pistols.ammo===7,'Export loaded Regulators')
   await route('compendium/Weapons','.volume-grid .relic-mark.field')
   for(let i=0;i<2;i++){
    all('.volume-grid .folio')[i].click()
    q('[data-compare]').click()
    q('.page-leaf .shut').click()
   }
   q('[data-compare-now]').click()
   check(all('.contrast-table thead th').length===3,'Side-by-side comparison')
   fits('Comparison')
   await route('compendium/Skills/locks','.page-leaf a[href="#rules/8/locks"]')
   const entryText=q('.page-leaf').textContent
   check(entryText.includes('25 / 12 / 5')&&entryText.includes('The desk opens')&&entryText.includes('The desk stays locked'),'Worked Locksmith entry')
   fits('Skill reference')
   // Exercise a reduced-motion device as well as the regular desktop setting.
   setDevice(innerWidth<800)
   localStorage.setItem('lng4-pageAnimation','false')
   await route('rules','.closed-manual .manual-cover')
   await wait(()=>q('.manual-cover img').naturalWidth>0,'Golden monogram')
   check(q('.masthead nav a[href="#home"]')&&!q('.fl-index'),'Begin with the book closed')
   const closedSize=q('.manual-cover').getBoundingClientRect()
   const checkHinge=()=>{
    const front=q('.unbinding .manual-cover'),board=q('.fl-binding').getBoundingClientRect()
    const edge=front.getBoundingClientRect(),mobile=innerWidth<=800
    const faceWidth=mobile?board.width:board.width/2
    const faceHeight=mobile?(board.height-6+23)/2:board.height
    const same=(a,b)=>Math.abs(a-b)<1.1
    check(same(closedSize.width,faceWidth)&&same(closedSize.height,faceHeight),'Closed board matches a single bound leaf '+JSON.stringify({closedSize,faceWidth,faceHeight}))
    check(same(front.offsetWidth,faceWidth)&&same(edge.height,faceHeight)&&same(edge.top,board.top),'Cover stays within the binding while swinging')
    check(same(edge.left,board.right-faceWidth)||same(edge.right,board.right-faceWidth),'Cover pivots at the spine')
   }
   q('.manual-cover').click()
   await wait(()=>q('.unbinding .manual-cover')?.getAnimations().some(a=>a.animationName==='open-volume'),'Rulebook cover swings open')
   checkHinge()
   await wait(()=>q('.fl-index')&&!q('.unbinding'),'Open cover')
   check(q('.fl-nav a[href="#rules"]'),'Return to the cover')
   q('.fl-nav a[href="#rules"]').click()
   await wait(()=>q('.closing-manual .manual-cover'),'Closing reuses the open spread')
   checkHinge()
   await wait(()=>q('.closed-manual .manual-cover')&&!q('.fl-book'),'Close completely')
   q('.manual-cover').click()
   await wait(()=>q('.fl-index')&&!q('.unbinding'),'Reopen after closing')
   check(!q('[data-animation]'),'No page animation switch')
   const binding=()=>q('.fl-binding').getBoundingClientRect()
   const openSize=binding()
   function fixedSize(){
    check(binding().height===openSize.height&&binding().width===openSize.width,'Ledger binding stays the same size')
   }
   const turn=async(direction,marker)=>{
    const a=q('.fl-bottom>a:'+direction+'-child')
    a.scrollIntoView({block:'end',behavior:'instant'})
    const y=scrollY
    a.click()
    await wait(()=>q(marker),'turn '+direction)
    fixedSize()
    await wait(()=>q('.fl-turn .turn-page'),'Turn.js sheets')
    check(q('.fl-turn').inert&&!q('.fl-turn [name],.fl-turn [id]'),'Temporary leaves are inert')
    check(all('.fl-turn .turn-page').length===(innerWidth<=800?3:6),'Single or double page turn')
    check(Math.abs(scrollY-y)<2,'Book stays in place while turning')
    const transforms=()=>all('.fl-turn .turn-page').map(el=>getComputedStyle(el).transform).join('|')
    const firstFrame=transforms()
    await wait(()=>q('.fl-turn')&&transforms()!==firstFrame,'Paper actually moves between frames')
    await wait(()=>!q('.fl-turn'),'clean up turned leaves')
    fixedSize()
    check(Math.abs(scrollY-y)<2,'Book holds position on '+direction+' turn')
   }
   await turn('last','.fl-bottom>a:first-child')
   check(q('.fl-tl').hash===q('.fl-bottom>a:first-child').hash&&q('.fl-br').hash===q('.fl-bottom>a:last-child').hash,'Corner links follow page navigation')
   q('[data-font="1"]').click()
   fixedSize()
   q('[data-font="-1"]').click()
   await turn('first','.fl-index')
   window.matchMedia=deviceMedia
   {
    const book=q('.fl-book'),{right,bottom}=book.getBoundingClientRect()
    const before=location.hash,y=scrollY
    book.dispatchEvent(new PointerEvent('pointermove',{
     bubbles:true,pointerType:'mouse',clientX:right-78,clientY:bottom-76
    }))
    check(q('.fl-turn .turn-page')&&location.hash===before,'A corner lifts before a click')
    q('.fl-binding').dispatchEvent(new PointerEvent('pointerleave'))
    await wait(()=>!q('.fl-turn'),'Withdraw preview on exit')
    check(location.hash===before&&Math.abs(scrollY-y)<2,'Peeking keeps the current spread')
   }
   const dragPage=async(selector,dx,marker,hover=false)=>{
    const target=q(selector)
    const {left,top,width,height}=target.getBoundingClientRect()
    const y=scrollY
    const pointer=(type,delta)=>target.dispatchEvent(new PointerEvent(type,{
     pointerId:19,pointerType:'mouse',isPrimary:true,bubbles:true,cancelable:true,
     clientX:left+width/2+delta,clientY:top+height/2
    }))
    // Synthetic pointers have no native capture target in the browser.
    target.setPointerCapture=()=>{}
    try{
     if(hover)pointer('pointermove',0)
     const fold=q('.fl-turn')
     pointer('pointerdown',0)
     pointer('pointermove',dx)
     if(hover)check(fold&&q('.fl-turn')===fold,'Dragging resumes the lifted corner')
     pointer('pointerup',dx)
    }finally{delete target.setPointerCapture}
    await wait(()=>q(marker),'Drag from '+selector)
    await wait(()=>!q('.fl-turn'),'Settled drag')
    check(Math.abs(scrollY-y)<2,'Book holds position after drag')
   }
   await dragPage('.fl-inn',-95,'.fl-bottom>a:first-child')
   await dragPage('.fl-book>.fl-left p',95,'.fl-index')
   await dragPage('.fl-br',-96,'.fl-bottom>a:first-child',true)
   await dragPage('.fl-tl',96,'.fl-index',true)
   check(all('.fl-nav a').every(a=>a.scrollWidth<=a.clientWidth+1),'Chapter labels fit their links')
   await route('rules/3','.fl-book[data-number="4"]')
   check(q('.fl-book>.fl-left .fl-case').textContent.includes('Decide whether to roll')&&q('.fl-book>.fl-right .fl-case').textContent.includes('The latch rattles'),'Both halves of the witness scene')
   await route('rules/8/locks','.fl-book>.fl-right .fl-comparison tbody')
   {
    const right=q('.fl-book>.fl-right')
    const number=(key,value)=>{
     const input=right.querySelector('[name='+key+']')
     input.value=value
     input.dispatchEvent(new Event('input',{bubbles:true}))
    }
    const ruling=()=>right.querySelector('.fl-ruling').textContent
    const targetRows=right.querySelectorAll('.fl-comparison tbody tr')
    check([...targetRows].map(tr=>tr.cells[1].textContent).join('/')==='25/12/5'&&ruling().includes('The desk opens'),'Regular Locksmith target')
    number('difficulty',2)
    check(ruling().includes('stays locked')&&targetRows[1].classList.contains('selected'),'The same roll fails at Hard')
    number('result',12)
    check(ruling().includes('The desk opens')&&targetRows[1].cells[2].textContent==='Hard success','Exact Hard target succeeds')
    number('difficulty',5)
    number('rating',4)
    number('result',1)
    check(ruling().includes('Even 01 cannot pass'),'Zero threshold')
    number('rating',25)
    number('result',100)
    check(ruling().includes('key snaps')&&targetRows[2].cells[2].textContent==='Fumble','Fumble complication')
    number('result','')
    check(right.querySelector('.fl-ruling').hidden&&right.querySelector('output').textContent.includes('whole numbers'),'Invalid practice roll clears stale outcome')
   }
   q('[data-complete]').click();q('[data-mark]').click();q('[data-saved]').click()
   check(q('[data-progress]').textContent==='1 of 24 read'&&all('.contents a').length===1,'Manual reading progress and bookmark')
   await route('rules/12','[data-pool]')
   const chooseLoad=value=>{
    const field=q('.fl-lab [name=ammo]')
    field.value=value
    field.dispatchEvent(new Event('input',{bubbles:true}))
    q('[data-reset]').click()
    q('[data-same]').click()
    return q('.fl-lab output').textContent
   }
   check(chooseLoad('HE').includes('4 HP. Armor 5 → 3'),'Ledger HE exercise')
   check(chooseLoad('AP').includes('7 HP. Armor 5 → 2'),'Ledger AP exercise')
   const damageKind=q('.fl-lab [name=type]')
   damageKind.value='Energy'
   damageKind.dispatchEvent(new Event('input',{bubbles:true}))
   check(q('[data-pool]').textContent.includes('Shield · 5 / 5'),'Separate shield exercise')
   fits('Armor pages')
   await route('rules/13','[data-evade]')
   q('[data-evade="32"]').click()
   check(q('.fl-flow').textContent.includes('HP 12 → 12'),'Dodge prevents damage')
   q('[data-evade="90"]').click()
   check(q('.fl-flow').textContent.includes('HP 12 → 8'),'Armor applies after Dodge')
   await route('rules/16','[data-gift]')
   q('.fl-lab [data-roll]').click()
   check(q('[data-gift]').textContent.includes('8 / 10'),'Casting costs Focus on every attempt')
   await route('rules/19','[name=improve]')
   const marked=q('.fl-book>.fl-right [name=improve]')
   marked.value='97'
   marked.dispatchEvent(new Event('change',{bubbles:true}))
   q('.fl-book>.fl-right [data-roll]').click()
   check(q('.fl-book>.fl-right output').textContent.includes('Spot Hidden'),'Practice the marked skill')
   await route('rules/19/p3','.fl-book>.fl-left h3')
   await wait(()=>q('.fl-book>.fl-left').textContent.includes('Maritime Archives'),'Specialty example')
   check(q('.fl-book>.fl-right').textContent.includes('Before you file'),'Talent and filing record')
   await route('rules/21/porterkit','[data-supply]')
   check(q('.fl-lab [name=supply]').value==='porterkit','Medical item deep link')
   q('.fl-lab [data-roll]').click()
   check(q('.fl-lab output').textContent.includes('One use spent.'),'Field medicine practice')
   await route('rules/guide/checks','.lng-sample output')
   check(q('.lng-sample output').textContent.includes('Hard success'),'Practice in play guide')
   fits('Play guide')
   await route('rules/guide/leveling','.lng-guide a[aria-current=page][href="#rules/guide/leveling"]')
   check(q('.lng-sample output').textContent.includes('59'),'Advancement worked example')
   await route('compendium/Weapons/midnight','[data-order=midnight][aria-pressed=true]')
   check(all('.volume-grid .folio').length===12,'Midnight issue')
   const word=q('[aria-label="Search the compendium"]')
   word.value='Vesper';word.dispatchEvent(new Event('input'))
   check(all('.volume-grid .folio').length===1&&q('.folio strong').textContent.includes('Vesper'),'Collection filter')
   word.value='';word.dispatchEvent(new Event('input'))
   const sort=q('[data-sort-results]');sort.value='az';sort.dispatchEvent(new Event('change'))
   check(q('.folio strong').textContent.includes('Bellman'),'Title order')
   fits('Midnight collection')
   q('[data-reset]').click()
   check(all('.volume-grid .folio').length>30,'Reset weapon filters')
   q('[data-order=certified]').click()
   check(all('.volume-grid .relic-mark.certified').length===12,'Certified weapons and gadgets')
   fits('Certified cards')
   q('.volume-grid .folio').click()
   check(q('.page-leaf a[href="#compendium/Ammunition/pistolbox"]'),'Ammunition linked to pistol')
   q('.page-leaf a[href="#compendium/Ammunition/pistolbox"]').click()
   await wait(()=>q('.page-leaf[open] a[href="#compendium/Weapons/polestar"]'),'Matching weapons')
   q('.page-leaf .shut').click()
   for(const [key,count] of [['weapon',15],['tank',3],['artillery',3],['rockets',3]]){
    q('[data-order='+key+']').click()
    check(all('.volume-grid .relic-mark').length===count,'Ammunition family '+key)
    fits('Ammunition '+key)
    check(!q('[data-genre=Monsters],[data-genre=Spirits],[data-genre=Entities],[data-genre=Creatures]'),'Retired shelves')
   }
   await route('compendium/Rituals','[data-genre=Rituals][aria-pressed=true]')
   const plates=all('.volume-grid .relic-mark.field')
   check(plates.length===2&&!q('.volume-grid .catalog-plate'),'Rituals share the green kit plates')
   check(plates[0].querySelector('.relic-glyph').innerHTML!==plates[1].querySelector('.relic-glyph').innerHTML,'Rituals have different marks')
   for(const svg of plates){
    const box=svg.querySelector('.relic-glyph').getBBox()
    check(box.width>40&&box.height>40&&box.x>=-55&&box.x+box.width<=55&&box.y>=-56&&box.y+box.height<=56,'Ritual emblem fits inside the dial')
   }
   plates[1].closest('button').click()
   const exhibit=q('.page-leaf[open] .case-exhibit')
   check(exhibit.textContent.includes('Salt on the inside')&&exhibit.textContent.includes('Cebu'),'Salt boundary case history')
   check(q('.page-leaf .relic-glyph').innerHTML===plates[1].querySelector('.relic-glyph').innerHTML,'Card and entry show the same ritual emblem')
   exhibit.querySelector('summary').click()
   check(exhibit.scrollWidth<=exhibit.clientWidth+1,'Cross references fit the archive slip')
   exhibit.querySelector('a[href="#compendium/Equipment/salt"]').click()
   await wait(()=>q('.page-leaf[open] h2')?.textContent==='Sealed salt packets','Follow a related exhibit')
   q('.page-leaf .shut').click()
   const find=q('[aria-label="Search the compendium"]')
   find.value='Nora Vale';find.dispatchEvent(new Event('input'))
   check(q('.volume-grid .folio strong')?.textContent==='Return of a name','Find an entry through its case history')
   q('[data-reset]').click()
   const fieldFilter=q('[data-by]'),fileFilter=q('[data-what]')
   fieldFilter.value='Case file';fieldFilter.dispatchEvent(new Event('change'))
   fileFilter.value='Case 02 · Salt on the inside';fileFilter.dispatchEvent(new Event('change'))
   check(all('.volume-grid .folio').length===8&&q('.volume-grid').textContent.includes('Salt boundary'),'Filter one case across collections')
   fits('Case file filter')
   fileFilter.value='Case 23 · The lantern’s understudy';fileFilter.dispatchEvent(new Event('change'))
   check(all('.volume-grid .folio').length===4,'Three exhibits and the dispatching branch')
   await route('compendium/Cases','[data-genre=Cases][aria-pressed=true]')
   check(all('.volume-grid .folio').length===46,'Browse all case files')
   const byCountry=q('[data-by]'),country=q('[data-what]')
   byCountry.value='Country';byCountry.dispatchEvent(new Event('change'))
   country.value='Japan';country.dispatchEvent(new Event('change'))
   check(all('.volume-grid .folio').length===1&&q('.volume-grid .folio').textContent.includes('Kyoto'),'Find an assignment by country')
   q('.volume-grid .folio').click()
   const brief=q('.page-leaf[open] .case-brief')
   check(brief.querySelector('a[href="#map/JP"]')&&brief.querySelector('a[href="#compendium/Branches/JP"]')&&brief.querySelectorAll('details').length===3&&brief.querySelector('.case-choice'),'Dispatch, evidence and stakes')
   fits('Kyoto case')
   brief.querySelector('details[open] a').click()
   await wait(()=>q('.page-leaf[open] .case-exhibit h3 a[href="#compendium/Cases/23"]'),'Follow the lantern back to Kyoto')
   check(q('.page-leaf h2').textContent==='Oil lantern'&&q('.case-lead').textContent.includes('prompter'),'Keep the selected case on a shared item')
   q('.page-leaf .shut').click()
   await route('bestiary','[data-set] option[value="Field notes"]')
   q('[data-set]').value='Field notes'
   q('[data-set]').dispatchEvent(new Event('change',{bubbles:true}))
   check(q('.folio strong').textContent.includes('LG'),'Field note designation')
   q('.volume-grid .folio').click()
   check(!q('.page-leaf[open] .case-exhibit'),'Sealed bestiary notes stay sealed')
   q('.page-leaf .shut').click()
   await route('map/PH','.entry .branch-plate')
   check(q('.entry .stamp')?.textContent==='PH','Cebu branch')
   const chartRect=q('.map-space .terrain').getBoundingClientRect()
   check(chartRect.left<=1&&chartRect.top<=1&&chartRect.right>=innerWidth-1&&chartRect.bottom>=innerHeight-1,'Chart fills viewport without gutters')
   check(q('.map-instruments summary')&&q('.atlas-home'),'Floating instruments and Home')
   await wait(()=>q('.chart-ground[data-relief][data-lit]'),'Terrain and town lights')
   check(/AM|PM/.test(q('.chart-clock').textContent)&&q('.entry [data-local="Asia/Manila"]')&&Number(q('.chart-ground').dataset.lit)>0,'Sunlight, device time and branch time')
   check(all('.vehicle.sea').length>=5&&all('.vehicle.air').length>=5&&all('.pulse').length,'Sea lanes, air routes and radio')
   const travel=()=>q('.vehicle.air').getAttribute('transform'),position=travel()
   await wait(()=>travel()!==position,'Aircraft movement')
   check(!q('[data-pause]'),'Continuous traffic')
   check(q('.transport-row.sea svg')&&q('.transport-row.air svg')&&q('.transport-row .ports').textContent.includes('→'),'Transport icons and live endpoints')
   q('.manifest').open=true
   check(getComputedStyle(q('.transport-row .travel-advisory')).position==='static','Advisories stay in the relevant vehicle row')
   q('[data-fleet=air]').click()
   check(q('.transport-row.sea').hidden&&!q('.transport-row.air').hidden,'Filter to aircraft')
   q('[data-fleet=all]').click()
   q('.manifest').open=false
   check(!q('.map-admin')&&q('.radio-log li')&&q('.radio-log code').textContent.includes(' / '),'Public receiver and wireless log')
   const camera=q('.sphere').getAttribute('transform')
   q('[data-frequency=regular]').click()
   check(q('.agency-index').hidden&&q('.vehicle.rail')&&!q('[data-route*="Vesper"]'),'Separate public transport and directory')
   check(q('.sphere').getAttribute('transform')===camera,'Channel retains camera')
   check(q('.transport-row.rail svg')&&q('[data-country="PH"]')&&q('[data-country="UA"]'),'Modern national tuning areas and rail indicators')
   const dial=q('[aria-label="Radio country"]')
   dial.value='PH'
   dial.dispatchEvent(new Event('change',{bubbles:true}))
   await wait(()=>q('.receiver[data-state="ready"]'),'Philippine station available with sound off')
   check(!q('[aria-label="Radio station"]').hidden&&q('[aria-label="Radio station"]').textContent==='Manila News','Local station listing')
   fits('Atlas radio')
   dial.value='AQ'
   dial.dispatchEvent(new Event('change',{bubbles:true}))
   await wait(()=>q('.receiver[data-state="empty"]'),'Unavailable station has a fallback')
   q('[data-frequency=agents]').click()
   check(!q('.agency-index').hidden&&q('[data-route*="Vesper"]')&&!q('.vehicle.rail'),'Agency fleet restored')
   q('[data-band=air]').click()
   check(getComputedStyle(q('[data-channel=air]')).display==='none','Hide air routes')
   q('[data-band=air]').click()
   const query=q('.atlas-tools input')
   query.value='Osaka';query.dispatchEvent(new Event('input',{bubbles:true}))
   q('[data-town]').click()
   check(q('.entry h3').textContent==='Ōsaka','Find a town by its unaccented name')
   await route('map/A-01','.signals a[aria-current]')
   check(all('.signals a').length===3&&all('.echoes .unknown').length===3,'Three unknown Antarctic signals')
   await route('map/zones','.zone-file.safe')
   check(all('.zone-pin').length===21&&all('[data-zone]').length>=7,'All twenty-one zones and territorial shading')
   check(!q('[data-territory="RU"][data-zone],[data-territory="IT"][data-zone],[data-territory="BR"][data-zone]'),'No whole-country classification for regional pins')
   check(q('.antarctica[data-zone=critical]'),'Antarctica on the map')
   fits('World zones')
   q('.atlas-modes .safe').click()
   await wait(()=>all('.zone-pin').length===6,'Safe Zones filter')
   check(['AK','MG','IS'].every(k=>q('[data-territory="'+k+'"][data-zone="safe"]'))&&!q('[data-territory="US"][data-zone]'),'Safe region boundaries')
   const finder=q('[aria-label="Find a zone"]')
   finder.value='Vyer';finder.dispatchEvent(new Event('input',{bubbles:true}))
   check(all('.zone-pin').length===1&&q('.zone-file').textContent.includes('Fortress Monastery of Veyrus'),'Elba custodian lookup')
   q('[data-reset]').click()
   q('.branchlist [data-code=nepal]').click()
   check(q('.zone-file h3').textContent==='Nepal','Nepal sanctuary')
   q('.atlas-modes .unsafe').click()
   await wait(()=>all('.zone-pin').length===6&&q('[data-territory=GL][data-zone=unsafe]')&&q('[data-code="site-51"]'),'Site 51 is unsafe')
   check(!q('[data-territory="US"][data-zone]'),'Warning is limited to the site')
   q('.atlas-modes .critical').click()
   await wait(()=>all('.zone-pin').length===6&&q('.zone-file.critical')&&q('.branchlist [data-code=amazon]'),'Critical Zones filter')
   q('.branchlist [data-code=amazon]').click()
   check(q('.zone-file h3').textContent==='The Amazon','Amazon area')
   q('.zone-file a').click()
   await wait(()=>q('.page-leaf[open] h2')?.textContent==='Critical Zones','Location entry')
   check(q('.page-leaf a[href="#map/central-russia"]'),'Regional atlas link')
   q('.page-leaf .shut').click()
   await route('rules/20','.read-columns')
   check(q('article a[href="#compendium/Locations/safe-zones"]')&&q('article a[href="#compendium/Locations/critical-zones"]'),'Linked zone definitions')
   await route('bulletin','.opening-edition')
   fits('Gazette')
   q('.opening-edition a[href="#case/cebu"]').click()
   await wait(()=>q('.case-paper[data-file=cebu]'),'Open the Cebu case')
   check(q('.case-paper a[href="#map/PH"]')&&!q('.case-answer').open,'Cebu office chart and folded answer')
   fits('Case Files')
   q('.case-plate').click()
   await wait(()=>q('.plate-viewer[open] .plate-image img')?.naturalWidth>0,'Load the enlarged Glasshouse')
   check(q('.plate-viewer[open] #plate-title').textContent.includes('The Glasshouse'),'Name the enlarged scene')
   q('.plate-viewer[open] button[aria-pressed]').click()
   await wait(()=>q('.plate-image[data-zoom=true]'),'Zoom displayed scene')
   q('.plate-viewer[open] button[aria-label="Close scene"]').click()
   await wait(()=>!q('.plate-viewer[open]'),'Close scene')
   q('.case-trace input').click()
   await wait(()=>q('.lead-heading span').textContent.includes('1 / 2'),'Mark one lead')
   if(innerWidth<=830)q('.browse-dispatches').click()
   await wait(()=>q('.dispatch-find input')?.offsetWidth,'Open the case index')
   q('.dispatch-find button:last-of-type').click()
   await wait(()=>all('.dispatch-index a img').length===8,'Filter by Night Atlas III scene')
   fits('Case index')
   const caseQuery=q('.dispatch-find input')
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(caseQuery,'Kamo')
   caseQuery.dispatchEvent(new Event('input',{bubbles:true}))
   await wait(()=>all('.dispatch-index a').length===1,'Find the tea house')
   q('.dispatch-index a').click()
   await wait(()=>q('.case-paper[data-file=kyoto]'),'Open the Kyoto case')
   check(!q('.case-trace input').checked&&q('.case-paper a[href="#compendium/Branches/JP"]'),'Lead marks stay with the right case')
   await route('case/cebu','.case-paper[data-file=cebu]')
   check(q('.case-trace input').checked,'Remember the lead when returning to Cebu')
   await route('downloads','.install-zip')
   check(q('.lng-addon input')?.value.endsWith('/lng-salon/module.json')&&q('.lng-addon .install-zip').href.endsWith('/lng-salon.zip'),'Module download')
   check(q('.lng-addon small').textContent.includes('0.12.1')&&q('.lng-addon a.install-zip').download==='lng-salon.zip','Independent module version and folder-safe download')
   check(all('.fx-schools button').length===11&&q('.fx-stage canvas')&&all('.fx-picks button').length===5,'Effects library')
   all('.fx-schools button')[3].click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Quick draw','Gunslinger preview')
   all('.fx-picks button')[1].click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Fan the hammer','Animation preview')
   all('.fx-schools button').find(b=>b.textContent==='Medium').click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Telekinesis'&&all('.fx-picks button').length===10,'Medium gift previews')
   all('.fx-picks button').find(b=>b.textContent.includes('Kinetic Pulse')).click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Kinetic Pulse','Multi-stage effect')
   check(all('.fx-beats li').length===3&&q('.fx-macro input').value.includes('run("pulse")'),'Pulse layers and script')
   q('.fx-macro summary').click()
   const scrubber=q('.fx-seek input')
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(scrubber,'44')
   scrubber.dispatchEvent(new Event('input',{bubbles:true}))
   await wait(()=>q('.fx-seek output').textContent==='0.57s','Inspect a specific frame')
   fits('Effect controls')
   all('.fx-schools button').find(b=>b.textContent==='Callings').click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Reconstruct'&&all('.fx-picks button').length===6,'Class effects')
   await wait(()=>all('.fx-badge img').length===12&&all('.fx-badge img').every(i=>i.naturalWidth>0),'Six class plates and portraits')
   check(new Set(all('.fx-badge img:last-child').map(img=>img.src)).size===6,'Each class gets unique artwork')
   fits('Class border gallery')
   check(new Set(all('.fx-beats li span').map(b=>b.textContent)).size===3,'Three distinct packs for Reconstruct')
   all('.fx-schools button').find(b=>b.textContent==='GM only').click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Blood moon'&&all('.fx-picks button').length===9,'GM scene previews')
   all('.fx-picks button').find(b=>b.textContent.includes('Drifting fog')).click()
   await wait(()=>q('.fx-macro input')?.value.includes('run("fog")'),'GM fog macro')
   fits('Downloads')
   const manifest=await (await original('/systems/ladies-and-gentlemen/system.json')).json()
   check(q('.install-zip').textContent.includes(manifest.version)&&q('.install-manifest small').textContent.includes(manifest.version),'Download labels match Foundry')
   fits('Downloads')
   await route('compendium/Abilities/pulse','dialog[open] a[href="#downloads/effects/pulse"]')
   q('dialog[open] a[href="#downloads/effects/pulse"]').click()
   await wait(()=>q('.fx-caption h3')?.textContent==='Kinetic Pulse','Compendium to exact effect')
   check(q('[href="#journal"]'),'Journal navigation')
   await route('journal','.j-library')
   check(q('.j-shelf-links [href="#notebook"]'),'Loose notes remain available')
   await route('home','.hero')
   check(q('.welcome-back')?.textContent.includes('Agent Vale'),'Return to the last saved dossier')
   fits('Home page')
   const {exerciseTable}=await import('/table-browser.mjs')
   await exerciseTable(updated,check,wait)
   finish()
  }catch(e){finish(location.hash+' '+e.message+' '+(q('[role=alert]')?.textContent||''))}
 })
}
async function run(width,test=exercise){
 const dir=mkdtempSync(join(tmpdir(),'registry-')),id=randomUUID()
 const start=test===moderation?'#admin':test===journals?'#journal':'#create/Medium/PH'
 const entry=readFileSync(join(root,'index.html'),'utf8').replace('<head>','<head><script>('+test.toString()+')()</script>')
 let receive,timer,browser,stalled,checkpoint='browser startup'
 const complete=new Promise((resolve,reject)=>{
  receive=resolve
  const fail=()=>reject(Error('Timed out at '+width+'px during '+checkpoint))
  timer=setTimeout(fail,95000)
  stalled=setTimeout(fail,25000)
 })
 const server=createServer((request,response)=>{
  const path=new URL(request.url,'http://localhost').pathname
  const html=body=>{response.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});response.end(body)}
  if(path==='/')return html('<script>addEventListener("message",e=>{if(e.origin===location.origin)fetch("/'+id+'",{method:"POST",body:JSON.stringify(e.data)})})</script><iframe width="'+width+'" height="900" style="border:0" src="'+base+start+'"></iframe>')
  if((path==='/'+id||path==='/__test-progress__')&&request.method==='POST'){
   let result=''
   request.on('data',chunk=>result+=chunk)
   request.on('end',()=>{
    response.end('ok')
    if(path==='/__test-progress__'){checkpoint=JSON.parse(result).checkpoint;stalled.refresh()}
    else receive(result)
   })
   return
  }
  if(path===base)return html(entry)
  if(path==='/table-browser.mjs'){
   response.writeHead(200,{'Content-Type':'text/javascript'})
   return response.end(readFileSync(new URL('./table-browser.mjs',import.meta.url)))
  }
  const modulePath=/^\/systems\/ladies-and-gentlemen\/((?:assets\/|maps\/|vendor\/)?[\w.-]+\.(?:mjs|css|svg|json|png|woff2))$/.exec(path)
  if(modulePath&&existsSync(join(system,modulePath[1]))){
   response.writeHead(200,{'Content-Type':types[extname(path)]})
   return response.end(readFileSync(join(system,modulePath[1])))
  }
  const file=resolve(root,decodeURIComponent(path.slice(base.length)))
  if(path.startsWith(base)&&file.startsWith(resolve(root)+sep)&&existsSync(file)){
   response.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
   return response.end(readFileSync(file))
  }
  response.writeHead(404);response.end()
 })
 try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  browser=spawn(chrome,['--headless','--disable-gpu','--disable-background-networking','--disable-background-timer-throttling','--no-first-run','--no-default-browser-check','--user-data-dir='+dir,'--window-size=1500,1000','http://127.0.0.1:'+server.address().port+'/'],{stdio:'ignore'})
  const report=JSON.parse(await Promise.race([complete,once(browser,'exit').then(([code])=>{throw Error('Chrome exited '+code)})]))
  if(report.error||report.width!==width)throw Error(width+'px · '+(report.error||'Unexpected frame width '+report.width))
  if(test===journals)return console.log('Passed at '+width+'px · journal creation, ink, curls, photos, saves and character link')
  if(test===moderation)return console.log('Passed at '+width+'px · admin publication, item workflow, crisis alerts, all-clear, visibility and access checks')
  console.log('Passed at '+width+'px · creation, branch search, double-sided dossier spreads, visible drags in both motion modes, flicks and cancellations, skills, D100 practice, case notes, save, JSON and PNG, dashboard, import review, relics, collection, manual, bestiary, atlas, gazette, downloads, simulated Foundry sheet and HUD')
 }finally{
  clearTimeout(timer)
  clearTimeout(stalled)
  if(browser?.pid&&browser.exitCode===null&&browser.signalCode===null){const ended=once(browser,'exit');browser.kill();await ended}
  server.close();server.closeAllConnections()
  try{rmSync(dir,{recursive:true,force:true,maxRetries:6,retryDelay:100})}catch{console.warn('Chrome profile still closing in the temporary directory.')}
 }
}
if(!process.argv.includes('--admin'))for(const width of [375,1366])await run(width,journals)
if(!process.argv.includes('--journals')){
 for(const width of [375,1366])await run(width,moderation)
 if(!process.argv.includes('--admin'))for(const width of [375,1366])await run(width)
}
