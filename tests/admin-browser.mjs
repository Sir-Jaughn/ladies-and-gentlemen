// Injected into a fresh test frame only. No requests go to a live project.
export function moderation(){
 const id='test-admin',now='1932-01-01T00:00:00Z'
 const records=[
  {id:'notice',kind:'announcement',owner:id,title:'Winter watch',body:'Open at dusk',links:[],visibility:'public',updated_at:now},
  {id:'private',kind:'roll',owner:id,title:'Personal roll',visibility:'personal'},
  {id:'campaign',kind:'archive',title:'Restricted report',visibility:'gm',campaign:'fixture'}
 ]
 const items=[{id:'watch',name:'Brass watch',description:'Keeps time',kind:'gear',skill:'spot',damage:'',healing:'',
  owner:'player',status:'pending',review_note:'',hidden:false,created_at:now,updated_at:now}]
 const tables={
  roles:{role:'admin'},profiles:[{id,nickname:'Editor',roles:{role:'admin'}},{id:'player',nickname:'Reader',roles:{role:'player'}}],
  records,item_requests:items,activity:[{id:1,actor:id,event_time:now,operation:'UPDATE',collection:'records'}]
 }
 localStorage.setItem('lng-v3-session',JSON.stringify({
  user:{id,email:'editor@example.invalid',app_metadata:{},user_metadata:{}},access_token:'fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+7200
 }))
 const json=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}})
 const local=window.fetch.bind(window)
 let writes=0,feedReads=0
 window.fetch=async(input,options={})=>{
  const url=new URL(input.url||input,location.origin)
  if(url.origin===location.origin)return local(input,options)
  if(!url.pathname.startsWith('/rest/v1/'))throw Error('Unexpected external request')
  const name=url.pathname.split('/').pop(),rows=tables[name]||[],method=options.method||'GET'
  if(method==='GET'){
   if(name==='records'&&url.searchParams.has('hidden'))feedReads++
   return json(rows)
  }
  if(!['item_requests','records'].includes(name))throw Error('Unexpected update')
  const data=options.body?JSON.parse(options.body):{}
  const row=rows.find(r=>'eq.'+r.id===url.searchParams.get('id'))
  if(method!=='POST'&&(!row||'eq.'+row.updated_at!==url.searchParams.get('updated_at')))throw Error('Missing revision guard')
  writes++
  if(method==='POST')rows.push({id:'new'+writes,links:[],owner:id,updated_at:new Date().toISOString(),...data})
  if(method==='PATCH')Object.assign(row,data,{updated_at:new Date().toISOString()})
  if(method==='DELETE')rows.splice(rows.indexOf(row),1)
  return json({id:row?.id||'new'})
 }
 const q=s=>document.querySelector(s)
 const finish=error=>parent.postMessage({width:innerWidth,error},location.origin)
 const check=(yes,label)=>{if(!yes)throw Error(label)}
 const wait=async fn=>{
  for(let j=0;j<120;j++){
   if(fn())return
   await new Promise(r=>setTimeout(r,25))
  }
  throw Error('Waiting for '+fn+' '+(q('[role=alert]')?.textContent||''))
 }
 const click=(selector,label)=>{
  const button=[...document.querySelectorAll(selector+' button')].find(b=>b.textContent.trim()===label)
  check(button&&!button.disabled,'Expected '+label)
  button.click()
 }
 const change=(field,value)=>{
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field),'value').set.call(field,value)
  field.dispatchEvent(new Event('input',{bubbles:true}))
 }
 const dialog='.editor-window[open]'
 async function action(label,confirm,edit){
  click('.admin-list',label)
  await wait(()=>q(dialog))
  if(edit){edit();await new Promise(r=>setTimeout(r,0))}
  click(dialog,confirm)
  await wait(()=>!q(dialog))
 }
 addEventListener('error',e=>finish(e.message))
 addEventListener('unhandledrejection',e=>finish(String(e.reason)))
 addEventListener('load',async()=>{
  try{
   await wait(()=>q('.admin-list article'))
   check(document.querySelectorAll('.admin-list article').length===1&&q('.admin-list').textContent.includes('Winter watch'),'Exclude personal and campaign records')
   check(document.documentElement.scrollWidth<=innerWidth+2,'Admin fits viewport')
   await action('Delete','Cancel')
   check(!writes,'No mutation on cancel')
   await action('Hide','Confirm hide')
   check(records[0].hidden,'Post hidden')
   location.hash='bulletin'
   await wait(()=>q('main[data-page=bulletin]'))
   check(!q('main').textContent.includes('Winter watch'),'Hidden post stays out of Gazette')
   location.hash='admin'
   await wait(()=>q('.admin-list [data-state=hidden]'))
   await action('Publish','Confirm publish')
   await action('Edit','Save changes',()=>change(q(dialog+' input'),'Morning watch'))
   check(!records[0].hidden&&records[0].title==='Morning watch','Post edited and published')
   await action('Delete','Delete permanently')
   check(records.length===2&&!records.some(r=>r.id==='notice'),'Delete only the confirmed post')
   click('.admin-heading','+ New post')
   await wait(()=>q(dialog))
   change(q(dialog+' input'),'New edition')
   change(q(dialog+' textarea'),'Dispatch from London')
   await wait(()=>q(dialog+' textarea').value==='Dispatch from London')
   click(dialog,'Save hidden')
   await wait(()=>!q(dialog)&&q('.admin-list [data-state=hidden]'))
   check(records.at(-1).visibility==='public'&&records.at(-1).hidden,'Create a draft')
   q('.admin-office nav button:nth-child(2)').click()
   await wait(()=>q('.admin-list [data-state=pending]'))
   await action('Edit','Save changes',()=>change(q(dialog+' input'),'Silver watch'))
   await action('Approve','Confirm approve')
   check(items[0].name==='Silver watch'&&items[0].status==='approved','Edit and approve')
   await action('Hide','Confirm hide')
   await action('Restore','Confirm restore')
   check(!items[0].hidden&&items[0].status==='approved','Restore decision')
   await action('Reopen','Confirm reopen')
   await action('Reject','Confirm reject')
   check(items[0].status==='rejected','Reject request')
   await action('Delete','Delete permanently')
   check(!items.length,'Delete item')
   click('.admin-office nav','World Atlas')
   await wait(()=>q('.atlas-editor .placement-map'))
   const branch=q('.atlas-locator select')
   branch.value='PH'
   branch.dispatchEvent(new Event('change',{bubbles:true}))
   await wait(()=>q('.atlas-locator input').value)
   const title=q('.atlas-editor section input'),body=q('.atlas-editor textarea')
   change(title,'Cebu test relay')
   change(body,'SOS 12')
   await wait(()=>q('.code-preview code')?.textContent==='... --- ... / .---- ..---')
   check(document.documentElement.scrollWidth<=innerWidth+2,'Atlas editor fits viewport')
   click('.atlas-editor form','Save hidden')
   await wait(()=>q('.atlas-editor [data-state=hidden]'))
   const dispatch=records.at(-1)
   check(dispatch.kind==='settings'&&dispatch.title==='@atlas/Cebu test relay'&&dispatch.hidden,'Admin-only map draft')
   click('.atlas-editor .admin-list','Edit')
   await wait(()=>q('.atlas-editor textarea').value==='SOS 12')
   click('.atlas-editor form','Publish on map')
   await wait(()=>q('.atlas-editor [data-state=published]'))
   check(!dispatch.hidden&&JSON.parse(dispatch.body).lon>120,'Location survives moderation')
   location.hash='map'
   await wait(()=>q('.field-pins [data-publication]')&&q('.map-admin'))
   q('.field-signals button').click()
   await wait(()=>q('.transmission code')?.textContent==='... --- ... / .---- ..---')
   check(q('.transmission p').textContent==='SOS 12','Selected message and Morse agree')
   q('[data-frequency=regular]').click()
   check(!q('.field-pins [data-publication]')&&q('.transmission').hidden,'Agent pins stay on their own channel')
   q('.map-admin').click()
   await wait(()=>q('.atlas-editor [data-state=published]'))
   const choose=(s,value)=>{
    const input=q(s)
    input.value=value
    input.dispatchEvent(new Event('change',{bubbles:true}))
   }
   const editor='.atlas-editor',register='.crisis-register',before=writes
   const tones=[]
   window.addEventListener('lng-alarm',e=>tones.push(e.detail.tone))
   click('.crisis-controls','Code Red')
   await wait(()=>q('.editing-crisis'))
   choose('.editing-crisis section select','rift')
   await wait(()=>q('.editing-crisis textarea').value.includes('skyline'))
   check(!q('.atlas-locator input')&&q('.editing-crisis section input').value==='Dimensional rift','Worldwide alert with a working preset')
   check(document.documentElement.scrollWidth<=innerWidth+2,'Crisis composer fits viewport')
   click('.editing-crisis','Review alert')
   await wait(()=>q(dialog))
   check(q(dialog).textContent.includes('Website + Atlas')&&q(dialog).textContent.includes('Air raid siren'),'Confirm the scope and alarm')
   click(dialog,'Cancel')
   await wait(()=>!q(dialog))
   check(writes===before&&!tones.length,'No dispatch on quick-set or canceled review')
   click('.editing-crisis','Save hidden')
   await wait(()=>q('.crisis-register [data-state=hidden]'))
   const alarm=records.at(-1)
   check(alarm.hidden&&!q('.crisis-flash')&&!tones.length,'Draft stays private and silent')
   click(register,'Publish alert')
   await wait(()=>q(dialog))
   click(dialog,'Publish alert')
   await wait(()=>q('.crisis-flash.on-site[data-level=red]'))
   check(!alarm.hidden&&q('.crisis-flash').textContent.includes('Dimensional rift'),'Public game banner')
   click('.crisis-flash','Details')
   await wait(()=>q('.flash-body p'))
   check(q('.flash-body p').textContent.includes('skyline'),'Full message available')
   location.hash='map'
   await wait(()=>q('.crisis-flash.on-atlas')&&q('.map-admin'))
   check(document.querySelectorAll('.field-pins [data-publication]').length===1,'Global crisis has no false map pin')
   check(tones.join(',')==='siren','No duplicate alarm after navigation')
   q('[data-frequency=regular]').click()
   await wait(()=>q('.crisis-flash.on-atlas')&&q('.field-signals button'))
   check(!q('.field-pins [data-publication]'),'No regional pin on regular channel')
   q('.field-signals button').click()
   await wait(()=>q('.transmission h3')?.textContent==='Dimensional rift')
   check(q('.transmission [data-show]').hidden,'Worldwide bulletin does not zoom to zero')
   q('.crisis-flash [aria-label^="Acknowledge"]').click()
   await wait(()=>!q('.crisis-flash'))
   check(!alarm.hidden&&writes===before+2,'Acknowledge on the client only')
   q('.map-admin').click()
   await wait(()=>q('.crisis-register [data-state=live]'))
   click(register,'Issue all-clear')
   await wait(()=>q(dialog))
   click(dialog,'Issue all-clear')
   await wait(()=>q('.crisis-flash[data-level=clear]'))
   check(JSON.parse(alarm.body).alarm==='none'&&tones.length===1,'All-clear is silent and replaces the siren')
   click('.crisis-controls','Crisis alert')
   await wait(()=>q('.editing-crisis .atlas-locator select'))
   choose('.editing-crisis .atlas-locator select','PH')
   choose('.editing-crisis section .atlas-fields select','agents')
   await wait(()=>q('.editing-crisis .atlas-locator ellipse'))
   click('.editing-crisis','Review alert')
   await wait(()=>q(dialog))
   click(dialog,'Issue Warning')
   await wait(()=>q('.crisis-register [data-state=live]'))
   check(q('.crisis-flash').dataset.level==='clear','Agents warning is confined to the Atlas')
   location.hash='map'
   await wait(()=>q('.map-admin'))
   q('[data-frequency=agents]').click()
   await wait(()=>q('.hazard-zone')&&q('.crisis-flash[data-level=warning]'))
   check(tones.join(',')==='siren,bell','A fresh regional warning can play once')
   const regional=records.find(r=>r.title==='@atlas/crisis/General alert')
   check(regional&&!regional.hidden&&regional!==alarm,'The regional alert has an independent record')
   const reads=feedReads
   regional.hidden=true
   window.dispatchEvent(new Event('online'))
   try{
    await wait(()=>feedReads>reads)
    await wait(()=>!q('.field-pins .hazard-zone')&&q('.crisis-flash[data-level=clear]'))
   }catch(e){
    throw Error(e.message+' · hidden '+document.hidden+' · feed '+reads+' → '+feedReads+
     ' · banner '+q('.crisis-flash')?.dataset.level+' · pins '+q('.field-signals')?.textContent)
   }
   check(!q('.field-signals').textContent.includes('General alert'),'Remote withdrawal removes the regional alert')
   q('.map-admin').click()
   await wait(()=>q(editor))
   click('.admin-office nav','Site content')
   await wait(()=>q('.admin-list article'))
   check(!q('.admin-list').textContent.includes('@atlas/'),'Map data separate from publications')
   click('.admin-office nav','Accounts')
   await wait(()=>q('.portal-owner'))
   check(!q('.portal-owner select'),'Owner role locked')
   click('.admin-office nav','Activity')
   await wait(()=>q('.admin-log time'))
   tables.roles.role='player'
   click('.admin-heading','Refresh')
   await wait(()=>!q('.admin-office')&&!q('a[href="#admin"]'))
   finish('')
  }catch(e){finish('Admin panel · '+e.message)}
 })
}
