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
 let writes=0
 window.fetch=async(input,options={})=>{
  const url=new URL(input.url||input,location.origin)
  if(url.origin===location.origin)return local(input,options)
  if(!url.pathname.startsWith('/rest/v1/'))throw Error('Unexpected external request')
  const name=url.pathname.split('/').pop(),rows=tables[name]||[],method=options.method||'GET'
  if(method==='GET')return json(rows)
  if(!['item_requests','records'].includes(name))throw Error('Unexpected update')
  const data=options.body?JSON.parse(options.body):{}
  const row=rows.find(r=>'eq.'+r.id===url.searchParams.get('id'))
  if(method!=='POST'&&(!row||'eq.'+row.updated_at!==url.searchParams.get('updated_at')))throw Error('Missing revision guard')
  writes++
  if(method==='POST')rows.push({id:'new'+writes,links:[],owner:id,updated_at:now,...data})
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
