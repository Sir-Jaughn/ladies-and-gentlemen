import {db,id,request} from './database.js'
import {writable,validate,byteSize,maxBytes,encodeBackup} from './journal.mjs'

const fields='id,title,character_id,binding,updated_at,version'
const metadata=({id,title,character_id,binding,updated_at,version})=>({id,title,character_id,binding,updated_at,version})
const conflict='This journal changed in another tab. Back up this copy before reopening.'
// Use a separate store for guests. Cloud books never enter the guest shelf.
function local(mode,fn){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('lng-guest-journals',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('books',{keyPath:'id'})
  open.onerror=()=>reject(Error('Browser storage unavailable. Allow site storage to save guest journals.'))
  open.onsuccess=()=>{
   const store=open.result,tx=store.transaction('books',mode)
   let result
   tx.oncomplete=()=>{store.close();resolve(result)}
   tx.onabort=()=>{store.close();reject(tx.error||Error(conflict))}
   fn(tx.objectStore('books'),v=>{result=v})
  }
 })
}
export async function listJournals(uid){
 if(uid)return request(db.from('journals').select(fields).eq('owner',uid).order('updated_at',{ascending:false}))
 return local('readonly',(s,done)=>{
  const rows=[]
  s.openCursor().onsuccess=e=>{
   const cursor=e.target.result
   if(cursor){rows.push(metadata(cursor.value));cursor.continue()}
   else done(rows.sort((a,b)=>b.updated_at.localeCompare(a.updated_at)))
  }
 })
}
export async function getJournal(uid,key){
 const volume=uid?await request(db.from('journals').select(fields+',pages,bookmark').eq('id',key).eq('owner',uid).single()):
  await local('readonly',(s,done)=>{s.get(key).onsuccess=e=>done(e.target.result)})
 if(!volume)throw Error('Journal not found. Reload the shelf.')
 return validate(volume)
}
export async function saveJournal(uid,volume,version){
 const data=writable(volume)
 if(byteSize(data.pages)>maxBytes)throw Error('This journal is full. Remove a photo or a sketch, then start a new volume.')
 if(uid){
  const table=db.from('journals')
  const op=version?table.update({...data,version:version+1}).eq('owner',uid).eq('id',volume.id).eq('version',version):
   table.insert({...data,owner:uid})
  const row=await request(op.select(fields).maybeSingle())
  if(!row?.id||!Number.isInteger(row.version))throw Error(conflict)
  return {...data,...row}
 }
 const row={...data,id:version?volume.id:id(),version:(version||0)+1,updated_at:new Date().toISOString()}
 return local('readwrite',(s,done)=>{
  s.get(row.id).onsuccess=e=>{
   if((e.target.result?.version||0)!==(version||0)){s.transaction.abort();return}
   s.put(row);done(row)
  }
 })
}
export async function deleteJournal(uid,row){
 if(uid){
  const removed=await request(db.from('journals').delete().eq('owner',uid).eq('id',row.id).eq('version',row.version).select('id').maybeSingle())
  if(!removed)throw Error(conflict)
  return
 }
 return local('readwrite',s=>{
  s.get(row.id).onsuccess=e=>{
   if(e.target.result?.version!==row.version){s.transaction.abort();return}
   s.delete(row.id)
  }
 })
}
export function backup(volume){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([encodeBackup(volume)],{type:'application/json'}))
 link.download=volume.title.replace(/[^\p{L}\p{N} -]/gu,'_')+'.lng-journal.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
// Decode and re-encode user pictures locally. No remote image URLs, original
// filenames, location metadata or external upload service accompany a photo.
export async function photograph(file){
 if(!file||file.size>12582912||!['image/jpeg','image/png','image/webp'].includes(file.type))
  throw Error('Choose a JPEG, PNG or WebP up to 12 MB.')
 const url=URL.createObjectURL(file)
 try{
  const image=new Image()
  image.src=url
  await image.decode()
  const c=document.createElement('canvas')
  const ratio=Math.min(1,1080/Math.max(image.naturalWidth,image.naturalHeight))
  c.width=Math.max(1,Math.round(image.naturalWidth*ratio))
  c.height=Math.max(1,Math.round(image.naturalHeight*ratio))
  c.getContext('2d').drawImage(image,0,0,c.width,c.height)
  return c.toDataURL('image/webp',.82)
 }finally{URL.revokeObjectURL(url)}
}
