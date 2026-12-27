export const fabrics=['Leather','Linen','Velvet','Twill']
export const covers={Evergreen:'#16463b',Claret:'#762c34',Midnight:'#223852',Tobacco:'#754631',Aubergine:'#503651',Onyx:'#252427'}
export const papers={Parchment:'#f7eccf',Ivory:'#fffcf0',Rose:'#f6e0d7',Mist:'#e1edf1',Sage:'#e0e7d6',Ochre:'#ebd2a4'}
export const rules=['Plain','Ruled','Grid','Dotted']
export const crests=['Agency','Compass','Eye','Moth']
export const fonts={
 Handwriting:'"Caveat","Segoe Print",cursive',
 Script:'"Segoe Script","Apple Chancery","Caveat",cursive',
 Book:'Georgia,serif',
 Typewriter:'"Courier New",monospace',
 Modern:'"Segoe UI",sans-serif'
}
export const brushes=['Fountain pen','Pencil','Brush','Highlighter','Eraser']
export const stamps=['L&G seal','Confidential','Evidence','Case closed','Caution','Manor sketch','Telegram','Compass','Moth','Eye']
export const maxPages=160, maxBytes=6*1024*1024
export const defBinding={fabric:'Leather',color:covers.Evergreen,stock:papers.Parchment,rule:'Plain',crest:'Agency',font:'Handwriting'}
export const blankPage=()=>({text:'',color:'#312c26',size:22,font:'',strokes:[],items:[]})
export const newVolume=(character_id=null)=>({title:'Field journal',character_id,binding:{...defBinding},bookmark:null,pages:Array.from({length:8},blankPage)})
export const number=n=>String(n).padStart(2,'0')
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
export const hasInk=page=>page.text.length||page.items.length||page.strokes.length
// Continue only onto an unused face. Existing entries never reflow when a
// reader changes font, opens a phone, or adds a photograph.
export function continuePage(pages,n,cut){
 const page=pages[n-1]
 if(cut<=0||cut>=page.text.length)return null
 const result=pages.slice()
 let index=result.findIndex((p,i)=>i>=n&&!hasInk(p))
 if(index<0){
  if(result.length>=maxPages)throw Error('No blank page remains. Start another volume to continue.')
  index=result.length
  result.push(blankPage(),blankPage())
 }
 const {font,color,size,text}=page
 result[n-1]={...page,text:text.slice(0,cut)}
 result[index]={...blankPage(),font,color,size,text:text.slice(cut)}
 return {pages:result,to:index+1}
}
export const byteSize=pages=>new TextEncoder().encode(JSON.stringify(pages)).byteLength
export function writable({title,binding,pages,bookmark,character_id}){
 return {title:title.trim(),binding,pages,bookmark,character_id:character_id||null}
}
// A journal backup has no cloud IDs, write version or dossier reference.
// Reject unexpected data before anything can become a URL, style or drawing command.
function expect(ok){
 if(!ok)throw Error('This file is not a valid L&G journal backup.')
}
const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
const num=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max
export function validate(volume){
 const {title,binding:b,pages,bookmark}=volume
 expect(typeof title==='string'&&title.trim()&&title.length<=72)
 expect(Array.isArray(pages)&&pages.length>=2&&pages.length<=maxPages&&pages.length%2===0)
 expect(bookmark===null||Number.isInteger(bookmark)&&num(bookmark,1,pages.length))
 expect(b&&fabrics.includes(b.fabric)&&color(b.color)&&color(b.stock)&&rules.includes(b.rule)&&crests.includes(b.crest)&&Object.hasOwn(fonts,b.font))
 for(const p of pages){
  expect(typeof p.text==='string'&&p.text.length<=12000&&color(p.color)&&num(p.size,14,38)&&(p.font===''||typeof p.font==='string'&&Object.hasOwn(fonts,p.font)))
  expect(Array.isArray(p.items)&&p.items.length<=32&&Array.isArray(p.strokes)&&p.strokes.length<=2000)
  for(const i of p.items){
   expect(num(i.x,0,100)&&num(i.y,0,100)&&num(i.width,10,96)&&num(i.angle,-180,180))
   expect(typeof i.name==='string'&&i.name.length<=120)
   // Early volumes used the former setting as the ID of this illustration.
   if(i.kind==='stamp'&&i.name==='Blackwood')i.name='Manor sketch'
   if(i.kind==='photo')expect(typeof i.src==='string'&&/^data:image\/(?:webp|jpeg|png);base64,[a-zA-Z0-9+/]+=*$/.test(i.src))
   else expect(i.kind==='stamp'&&stamps.includes(i.name)||i.kind==='caption')
  }
  for(const s of p.strokes){
   expect(brushes.includes(s.pen)&&color(s.color)&&num(s.width,1,36)&&Array.isArray(s.points)&&s.points.length>=3&&s.points.length%3===0)
   expect(s.points.every((v,i)=>num(v,0,[1000,1340,100][i%3])))
  }
 }
 return volume
}
export function encodeBackup(volume){
 return JSON.stringify({format:'lng-journal',schema:1,...writable(volume),character_id:null})
}
export function decodeBackup(raw,character_id){
 const v=JSON.parse(raw)
 expect(v.format==='lng-journal'&&v.schema===1)
 return {...writable(validate(v)),character_id:character_id||null}
}

// Coalesced edits always build on the last acknowledged revision. A delayed
// response must never mark subsequent edits saved or overwrite a newer tab.
export function saveQueue(initial,write,notify){
 let stored=initial,latest=initial,ack=initial,timer,pending
 async function drain(){
  while(ack!==latest){
   const snapshot=latest
   notify('saving')
   stored=await write(snapshot,stored.version)
   ack=snapshot
  }
  notify('saved',stored)
  return stored
 }
 function flush(){
  clearTimeout(timer)
  if(!pending)pending=drain().catch(error=>{notify('error',error);return null}).finally(()=>{pending=null})
  return pending
 }
 return {
  change(value){
   latest=value
   notify('dirty')
   clearTimeout(timer)
   timer=setTimeout(flush,1000)
  },
  dirty:()=>ack!==latest,
  flush
 }
}
