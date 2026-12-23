// A compact, portable list of typed strokes. No stored HTML or remote images.
export const inks=['#162d41','#8b3028','#22574a','#6e5b35']
export const paper=[800,380]
export function readNotes(bio){
 if(!bio?.fieldNotes)return []
 if(typeof bio.fieldNotes!=='string'||bio.fieldNotes.length>750000)throw Error('Keep field notes under 750,000 characters per file.')
 let rows
 try{rows=JSON.parse(bio.fieldNotes)}catch{throw Error('Unreadable field notes.')}
 const ids=new Set()
 if(!Array.isArray(rows)||rows.length>80)throw Error('Use up to 80 field notes per dossier.')
 for(const n of rows){
  if(!n||typeof n.id!=='string'||ids.has(n.id)||!n.id||typeof n.title!=='string'||n.title.length>100||
   typeof n.body!=='string'||n.body.length>12000||!Array.isArray(n.lines)||n.lines.length>400)throw Error('Check the field note, title or sketch size.')
  ids.add(n.id)
  for(const line of n.lines){
   if(!Array.isArray(line)||line.length<3||line.length%2!==1||!Number.isInteger(line[0])||!inks[line[0]]||
    line.slice(1).some((v,i)=>!Number.isInteger(v)||v<0||v>paper[i%2]))throw Error('Invalid sketch coordinates.')
  }
 }
 return rows
}
export function withNote(bio,note,remove=false){
 const rows=readNotes(bio).filter(n=>n.id!==note.id)
 if(!remove)rows.unshift(note)
 const next={...bio,fieldNotes:JSON.stringify(rows)}
 readNotes(next)
 return next
}
export function strokePath(line){
 const xy=line.slice(1)
 return 'M'+xy.join(' ')+(xy.length===2?'l.3 .3':'')
}
