// A section can begin on either side of a sheet. Number the entire file
// before pairing faces, including after a filter or a change of paper size.
export function bindPages(tabs,counts){
 const pages=[],sections={}
 for(const tab of tabs){
  const count=counts[tab]||1
  sections[tab]=Array.from({length:count},(_,index)=>{
   const face={tab,index,number:pages.length+1}
   pages.push(face)
   return face
  })
 }
 const sheets=[]
 for(let i=0;i<pages.length;i+=2){
  const front=pages[i]
  // An odd-length file ends with an unnumbered filing mark on its reverse.
  const back=pages[i+1]??{end:true,tab:front.tab,number:i+2}
  sheets.push({front,back})
 }
 const spreads=Array.from({length:sheets.length+1},(_,i)=>({
  left:sheets[i-1]?.back??null,
  right:sheets[i]?.front??null
 }))
 return {pages,sections,sheets,spreads}
}

export function locate(book,{tab,index=0,end}){
 const section=book.sections[tab]
 if(end)return book.sheets.at(-1).back
 return section[Math.min(Math.max(0,index),section.length-1)]
}

export const spreadOf=face=>Math.floor(face.number/2)

// A phone frames one half of the same spread. From an even side to the
// adjacent odd side only the viewport moves. No piece of paper turns.
export function neighbor(book,face,delta,compact){
 if(compact){
  const n=face.number+delta
  if(n<1||n>book.sheets.length*2)return null
  return book.pages[n-1]??book.sheets.at(-1).back
 }
 const next=book.spreads[spreadOf(face)+delta]
 return next?(delta>0?next.left:next.right):null
}

export function pathTo(book,from,to,compact){
 const position=compact?face=>face.number:spreadOf
 const distance=position(to)-position(from)
 const delta=Math.sign(distance),steps=[]
 let at=from
 for(let i=0;i<Math.abs(distance);i++){
  const next=neighbor(book,at,delta,compact)
  const before=book.spreads[spreadOf(at)],after=book.spreads[spreadOf(next)]
  steps.push({before,after,reverse:delta<0,pan:before===after,focus:next})
  at=next
 }
 if(steps.length)steps.at(-1).focus=to
 return steps
}
