// Test the real guest IndexedDB shelf and use a stubbed player account for
// the other frame. No journal content goes to a remote server.
export function journals(){
 const narrow=innerWidth<751,cloud=!narrow
 const who='player',row={id:'casebook',version:1,sheet:{name:'Agent Vale',uid:'book-test',system:{}},owner:who}
 const rows=[],send=window.fetch.bind(window)
 localStorage.setItem('lng.listening-room.1',JSON.stringify({motion:'full',mute:true}))
 if(cloud)localStorage.setItem('lng-v3-session',JSON.stringify({
  user:{id:who,email:'player@example.invalid',app_metadata:{},user_metadata:{}},access_token:'fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+7200
 }))
 else localStorage.setItem('lng-v3-local',JSON.stringify([row]))
 window.fetch=async(input,options={})=>{
  const url=new URL(input.url||input,location.origin)
  if(url.origin===location.origin)return send(input,options)
  const table=url.pathname.split('/').pop()
  if(table==='roles')return Response.json({role:'player'})
  if(table==='characters')return Response.json([row])
  if(table!=='journals')return Response.json([])
  const reply=()=>{
   const single=new Headers(options.headers).get('Accept')==='application/vnd.pgrst.object+json'
   return Response.json(single?rows[0]:rows)
  }
  if(options.method==='POST'){
   const data=JSON.parse(options.body)
   if(data.owner!==who||rows.length)throw Error('Unowned or duplicate insert')
   rows.push({...data,id:'case-1',version:1,updated_at:new Date().toISOString()})
   return reply()
  }
  if(url.searchParams.get('owner')!=='eq.'+who)throw Error('Missing journal scope')
  if(options.method==='PATCH'){
   if('eq.'+rows[0].version!==url.searchParams.get('version'))throw Error('Stale journal')
   Object.assign(rows[0],JSON.parse(options.body))
   return reply()
  }
  return reply()
 }
 const q=s=>document.querySelector(s)
 const button=name=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===name)
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const wait=async fn=>{
  for(let i=0;i<180;i++){
   if(fn())return
   await new Promise(resolve=>setTimeout(resolve,30))
  }
  throw Error('Waiting for '+fn+' '+(q('[role=alert]')?.textContent||''))
 }
 const click=async name=>{
  await wait(()=>button(name)&&!button(name).disabled)
  button(name).click()
 }
 const set=(el,value)=>{
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,value)
  el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}))
 }
 const draw=(node,coords)=>{
  node.setPointerCapture=()=>{}
  const r=node.getBoundingClientRect()
  for(const [i,[x,y]] of coords.entries()){
   node.dispatchEvent(new PointerEvent(i===0?'pointerdown':i===coords.length-1?'pointerup':'pointermove',
    {bubbles:true,pointerId:8,pointerType:'mouse',isPrimary:true,clientX:r.left+x,clientY:r.top+y,button:0}))
  }
  delete node.setPointerCapture
 }
 const face=n=>q('.j-sides .j-face:not([inert]) [data-n="'+n+'"]')
 const fits=()=>check(document.documentElement.scrollWidth<=innerWidth+2,'Journal horizontal scroll at '+innerWidth)
 const finish=error=>parent.postMessage({width:innerWidth,error},location.origin)
 addEventListener('error',e=>finish(e.message))
 addEventListener('unhandledrejection',e=>finish(String(e.reason)))
 addEventListener('load',async()=>{
  try{
   await wait(()=>q('.j-empty')&&q('.j-shelf-links select').options.length>1)
   fits()
   await click('New journal')
   await wait(()=>q('dialog.j-bindery[open]'))
   check(q('.j-preview .j-sample').textContent==='Ladies & Gentlemen','Journal stationery')
   const imprint=q('.j-preview .j-gild').querySelectorAll('span')
   check(imprint.length===1&&imprint[0].textContent==='Ladies & Gentlemen','Journal cover imprint')
   set(q('.j-bindery input'),'Baker Street')
   set(q('.j-bindery select'),'casebook')
   set(q('.j-options select'),'Linen')
   await wait(()=>q('.j-preview [data-fabric=Linen]'))
   q('.j-bindery [aria-label="Claret"]').click()
   await wait(()=>getComputedStyle(q('.j-preview .j-cover')).backgroundColor===getComputedStyle(q('.j-bindery [aria-label="Claret"]')).backgroundColor)
   await click('Create & open')
   await wait(()=>q('.j-window[data-phase=opening] .j-hinge'))
   check(getComputedStyle(q('.j-hinge')).animationName==='j-swing','Hinged opening')
   await wait(()=>face(1))
   check(!face(2)&&q('.j-head').textContent.includes('Agent Vale'),'First page with link')
   fits()
   set(face(1).querySelector('textarea'),'An imprint of wet ink.')
   await click('Draw')
   await wait(()=>face(1)?.dataset.tool==='Draw')
   const canvas=face(1).querySelector('canvas'),empty=canvas.toDataURL()
   draw(canvas,[[40,62],[61,83],[84,129]])
   await wait(()=>canvas.toDataURL()!==empty)
   await click('Undo')
   await wait(()=>canvas.toDataURL()===empty)
   await click('Redo')
   await wait(()=>canvas.toDataURL()!==empty)
   await click('Attach')
   await click('Stamp')
   await wait(()=>face(1)?.querySelector('.j-piece'))
   draw(face(1).querySelector('.j-piece'),[[15,20],[42,44],[45,46]])
   await wait(()=>face(1).querySelector('.j-piece').style.left!=='50%')
   const file=q('[aria-label="Upload a picture"]'),list=new DataTransfer()
   list.items.add(new File([await new Promise(r=>canvas.toBlob(r))],'scan.png',{type:'image/png'}))
   file.files=list.files;file.dispatchEvent(new Event('change',{bubbles:true}))
   await wait(()=>face(1)?.querySelector('img[alt="Attached photograph"]')?.complete)
   fits()
   const edge=q('.j-edge.forward')
   edge.setPointerCapture=()=>{}
   const r=edge.getBoundingClientRect()
   const pointer=(type,x)=>edge.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:9,isPrimary:true,button:0,clientX:r.right-x,clientY:r.bottom-19}))
   pointer('pointerdown',9);pointer('pointermove',143)
   await wait(()=>q('.j-turn .paper-turn.held'))
   check(q('.j-turn .paper-turn').dataset.back==='2'&&q('.j-turn .paper-turn').dataset.front==='1','Paired printed sides')
   // Turn.js re-parents the reverse into a separate fold, so the first DOM
   // child is not necessarily the side lifted from the right.
   const lifted=q('.j-turn .j-paper[data-n="1"]')
   check(lifted,'Page one was lifted')
   check(lifted.querySelector('.j-print')?.textContent==='An imprint of wet ink.','Typed line on page one, original length '+face(1)?.querySelector('textarea').value.length)
   check(lifted.querySelector('canvas').toDataURL()!==empty,'Ink on the front of the moving sheet')
   check(q('.j-turn .j-paper[data-n="2"] .j-print')?.textContent==='','Independent reverse of the moving sheet')
   pointer('pointerup',200)
   await wait(()=>face(2))
   check(!face(1)&&!!face(3)===!narrow,'Second spread')
   await click('Write')
   await wait(()=>face(2)?.dataset.tool==='Write')
   set(face(2).querySelector('textarea'),'Reverse side.')
   await click('‹ Previous')
   await wait(()=>q('.j-turn .paper-turn[data-direction=previous]'))
   await wait(()=>face(1))
   check(face(1).querySelector('textarea').value==='An imprint of wet ink.','Original after reverse')
   await click('+ Sheet')
   await wait(()=>face(9))
   await click('Bookmark')
   await wait(()=>button('Unmark'))
   await click('Close journal')
   await wait(()=>q('.j-window[data-phase=closing] .j-hinge'))
   await wait(()=>q('.j-books [aria-label="Open Baker Street"]'))
   if(cloud)check(rows.length===1&&rows[0].version>1&&rows[0].bookmark===9,'Single versioned cloud volume')
   set(q('.j-shelf-links select'),'casebook')
   await wait(()=>q('.j-head h1').textContent.includes('Agent Vale'))
   q('.j-books .j-spine').click()
   await wait(()=>face(1))
   check(face(1).querySelector('textarea').value==='An imprint of wet ink.'&&face(1).querySelectorAll('.j-piece').length===2,'Saved contents')
   check(face(1).querySelector('canvas').toDataURL()!==empty&&button('Go to 09'),'Saved drawing and ribbon')
   await click('Next ›')
   await wait(()=>face(2))
   check(face(2).querySelector('textarea').value==='Reverse side.','Saved reverse')
   const passage='The street was silent.\n'.repeat(35)
   set(face(2).querySelector('textarea'),passage)
   await wait(()=>face(2)?.querySelector('.j-continue'))
   face(2).querySelector('.j-continue').click()
   await wait(()=>face(3)&&q('[aria-label="Choose journal page"]').value==='3')
   const part=n=>q('.j-sides [data-n="'+n+'"] textarea').value
   check(part(2)&&part(3)&&part(2)+part(3)===passage,'Continuation preserves every character')
   await click('Undo')
   await wait(()=>face(2)&&part(2)===passage&&!part(3))
   fits()
   finish()
  }catch(e){finish(e.message+' '+(q('[role=alert]')?.textContent||''))}
 })
}
