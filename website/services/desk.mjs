import {catalog,defaults} from '../../foundry-system/ledger.mjs'
import {calls,career,recommendations} from '../../foundry-system/library.mjs'
import {faces,resolve,statsFor} from '../../foundry-system/rules.mjs'
import {byCode} from '../../foundry-system/branches.mjs'

export const steps=['Identity','Calling','Traits','Training','Equipment','Review']
export const draftKey=uid=>'lng-draft-'+(uid||'guest')
const activeKey=uid=>'lng-active-'+(uid||'guest')
export function draftFor(uid){
  try{
    const d=JSON.parse(localStorage.getItem(draftKey(uid)))
    if(!d||typeof d.name!=='string'||!calls.includes(d.job)||!Number.isInteger(d.step))return null
    const step=d.layout===7?d.step:[0,1,1,2,3,3,4,4,5,5][d.step]
    return steps[step]?{...d,layout:7,step}:null
  }catch{return null}
}
export function remember(uid,row){
  if(!row?.id||(uid&&row.owner!==uid))return
  try{localStorage.setItem(activeKey(uid),row.id)}catch{/* The desk still works without a preference. */}
}
export function activeFile(uid,roster){
  let preferred
  try{preferred=localStorage.getItem(activeKey(uid))}catch{}
  const own=roster.filter(r=>!uid||r.owner===uid)
  return {own,file:own.find(r=>r.id===preferred)||own[0]}
}

// Preview the same default training that the character builder assigns. No saved record.
export function example(calling){
  const system=defaults()
  system.calling=calling
  Object.assign(system.skills,career(calling).ratings)
  return {type:'agent',system}
}
export function practiceSkills(c){
  const stats=statsFor(c)
  const all=Object.keys(stats).filter(k=>catalog[k]||c.system.extra?.[k])
    .sort((a,b)=>stats[a][0].localeCompare(stats[b][0]))
  const pinned=all.filter(k=>c.system.favorites?.[k])
  const suggested=recommendations(c).filter(k=>all.includes(k))
  const picks=pinned.length?pinned:suggested.length?suggested:[...all].sort((a,b)=>stats[b][1]-stats[a][1])
  return {stats,all,pinned,picks:picks.slice(0,5)}
}
export function practiceRoll(rating,difficulty,modifier,random=Math.random){
  const dice=Array.from({length:2+Math.abs(modifier)},()=>1+Math.floor(random()*10))
  const candidates=faces(dice)
  return {...resolve(rating,difficulty,modifier,candidates),candidates}
}
export function branchFor(c){
  const code=c.system.bio?.branch
  return Object.hasOwn(byCode,code)?byCode[code]:null
}
