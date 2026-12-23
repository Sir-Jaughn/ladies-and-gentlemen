import {inks,paper} from '../../foundry-system/notebook.mjs'

export const fabrics=['Leather','Linen','Velvet']
export const fittings=['Ribbon','Brass corners','Elastic','Clasp']
export const colors={Oxblood:'#722b25',Onyx:'#211c19',Pine:'#174237',Indigo:'#263b5d',Plum:'#59334e',Cognac:'#92532b'}
// These fields are optional on older entries and only use space once written.
export const annotations={caseRef:'Case no.',date:'Date & time',place:'Location',source:'Witness or source',caption:'Exhibit notes',lead:'Next lead'}
export function pageText(page){
 const line=key=>page[key]?.trim()?annotations[key]+' · '+page[key].trim():''
 return [['caseRef','date','place','source'].map(line).filter(Boolean).join('\n'),page.text,line('caption'),line('lead')].filter(Boolean).join('\n\n')
}
export const blankPage=()=>({heading:'',text:'',lines:[],photos:[]})
export const newJournal=()=>({
 title:'Field journal',visibility:'personal',color:colors.Oxblood,fabric:fabrics[0],
 trims:['Ribbon','Brass corners'],pages:[blankPage()]
})
export const cloudLimit=50000
const magic='Blackwood Journal / 1\n'

// Existing records have a single plain text body. Do not rewrite them on read.
export function encodeBook({color,fabric,trims,pages}){
 return magic+JSON.stringify({color,fabric,trims,pages})
}
function isLine(line){
 return Array.isArray(line)&&line.length>=3&&line.length%2===1&&Number.isInteger(line[0])&&!!inks[line[0]]&&
  line.every((v,i)=>i===0||(Number.isInteger(v)&&v>=0&&v<=paper[(i-1)%2]))
}
function isPage(page){
 return page&&typeof page.text==='string'&&typeof page.heading==='string'&&
  Object.keys(annotations).every(k=>!(k in page)||typeof page[k]==='string')&&
  Array.isArray(page.lines)&&page.lines.length<=400&&page.lines.every(isLine)&&
  Array.isArray(page.photos)&&page.photos.length<=4&&page.photos.every(src=>
   typeof src==='string'&&/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(src))
}
export function decodeBook(row){
 const book={...newJournal(),id:row.id,title:row.title,updated_at:row.updated_at,owner:row.owner,visibility:row.visibility,campaign:row.campaign}
 if(row.body.startsWith(magic)){
  try{
   const {color,fabric,trims,pages}=JSON.parse(row.body.slice(magic.length))
   if(typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)&&fabrics.includes(fabric)&&Array.isArray(trims)&&
     trims.every(t=>fittings.includes(t))&&Array.isArray(pages)&&pages.length&&pages.every(isPage)){
    return {...book,color,fabric,trims,pages}
   }
  }catch{/* Preserve an old entry even if it starts with the journal heading. */}
 }
 book.pages[0].text=row.body
 return book
}

// Keep guest photographs outside localStorage, which is shared with dossiers.
// A version check inside a single transaction detects edits from other tabs.
export async function localJournals(action='list',book){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('lng-personal-journals',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('journals',{keyPath:'id'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('journals',action==='list'?'readonly':'readwrite')
   const shelf=tx.objectStore('journals')
   let result,conflict
   tx.onabort=()=>reject(conflict||tx.error||Error('Could not save this journal.'))
   tx.oncomplete=()=>resolve(result)
   if(action==='list'){
    const rows=shelf.getAll()
    rows.onsuccess=()=>{result=rows.result.sort((a,b)=>b.updated_at.localeCompare(a.updated_at))}
    return
   }
   const key=book.id||crypto.randomUUID()
   const previous=shelf.get(key)
   previous.onsuccess=()=>{
    if(previous.result?.updated_at!==book.updated_at){
     conflict=Error('This journal changed in another tab. Copy your new writing before refreshing.')
     tx.abort()
     return
    }
    if(action==='delete')shelf.delete(key)
    else{
     result={...book,id:key,updated_at:new Date().toISOString()}
     shelf.put(result)
    }
   }
  })
 }finally{db.close()}
}

// Store only raster pixels from a local file. Never embed remote URLs or EXIF.
export async function photograph(file,cloud){
 if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)||file.size>20*1024*1024)
  throw Error('Choose a PNG, JPEG, WebP or GIF under 20 MB.')
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  img.src=url
  await img.decode()
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  for(const edge of cloud?[580,440,340,260,190,128]:[1440,1000,750,520]){
   const ratio=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight))
   canvas.width=Math.max(1,Math.round(ratio*img.naturalWidth))
   canvas.height=Math.max(1,Math.round(ratio*img.naturalHeight))
   ctx.fillStyle='#fff5df'
   ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.drawImage(img,0,0,canvas.width,canvas.height)
   let data=canvas.toDataURL('image/webp',cloud ? .68 : .85)
   if(!data.startsWith('data:image/webp'))data=canvas.toDataURL('image/jpeg',.74)
   if(data.length<=(cloud?10800:640000))return data
  }
  throw Error('Use a smaller photograph.')
 }finally{URL.revokeObjectURL(url)}
}
