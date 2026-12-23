import {readFileSync,writeFileSync} from 'node:fs'
import {lessons} from '../foundry-system/guide.mjs'
import {reading as chapters,tables} from '../foundry-system/book.mjs'
import {volume,starts,leafGuides} from '../foundry-system/rule-pages.mjs'
function chapter([title],i){
 const pages=volume[i].flat()
 return ['## '+i+'. '+title,...pages.flatMap((page,j)=>{
  const [heading,...caseNotes]=leafGuides[2*starts[i]+j+1]||[]
  if(!Array.isArray(page))return []
  return heading?[...page,'### '+heading,...caseNotes]:page
 })]
}
const {version}=JSON.parse(readFileSync(new URL('../foundry-system/system.json',import.meta.url),'utf8'))
const manual=['# Ladies & Gentlemen','Official Agent Field Manual · '+version,...chapters.flatMap(chapter),...lessons.flatMap(([,title,tag,chapter,steps])=>['## Play guide · '+title,'### '+tag+' · Chapter '+chapter,...steps.map(([stage,line])=>'**'+stage+'** '+line)]),...tables.map(([head,...rows])=>[head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'))].join('\n\n')
writeFileSync(new URL('../rulebook/Field-Manual.md',import.meta.url),manual+'\n')
