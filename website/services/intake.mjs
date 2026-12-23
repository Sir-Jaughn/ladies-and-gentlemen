import {start,catalog} from '../../foundry-system/ledger.mjs'

export const methods={buy:'Point buy',manual:'Manual',rolled:'Rolled'}
export const budget=Object.values(start).reduce((a,b)=>a+b,0)
export const higher=key=>['siz','int','edu'].includes(key)
export function rollScores(die=()=>1+Math.floor(Math.random()*6)){
 const dice={},scores={}
 for(const key of Object.keys(start)){
  dice[key]=Array.from({length:higher(key)?2:3},()=>die())
  scores[key]=dice[key].reduce((sum,n)=>sum+n,higher(key)?6:0)*5
 }
 return {scores,dice}
}
export function allocation({method='buy',scores,dice}){
 const keys=Object.keys(start)
 const left=budget-keys.reduce((sum,k)=>sum+Number(scores[k]),0)
 const valid=keys.every(k=>Number.isInteger(scores[k])&&scores[k]>=1&&scores[k]<=99)
 const rolled=method==='rolled'&&keys.every(k=>{
  const roll=dice?.[k]
  return Array.isArray(roll)&&roll.length===(higher(k)?2:3)&&roll.every(n=>Number.isInteger(n)&&n>=1&&n<=6)
   &&roll.reduce((sum,n)=>sum+n,higher(k)?6:0)*5===scores[k]
 })
 const problem=method==='rolled'&&!rolled?'Roll all nine characteristics first.':
  !valid?'Use whole numbers from 1 to 99.':
  method==='buy'&&left?(left>0?'Spend '+left+' more points.':'Return '+(-left)+' points to the pool.'):
  Object.hasOwn(methods,method)?'':'Choose a method.'
 return {left,problem}
}

export function issuedItem(r){
 if(r?.status!=='approved')return null
 const system={approvalId:r.id,desc:r.description,skill:r.skill,damage:r.damage,healing:r.healing,weight:0,favorite:false,equipped:true,quantity:1}
 if(r.kind==='weapon')Object.assign(system,{ammo:1,capacity:1,reserve:0,range:5,reach:5,attacks:1})
 if(r.kind==='power')Object.assign(system,{cost:1,difficulty:1,cooldown:0,rounds:0,sanityCost:0})
 return {name:r.name,type:r.kind,img:'',system}
}
export function itemProblem(form){
 if(!form.name.trim()||!form.description.trim())return 'Give the item a name and describe its use.'
 if(!Object.hasOwn(catalog,form.skill))return 'Choose a skill.'
 if(form.kind==='weapon'&&!form.damage)return 'Enter damage dice for the weapon.'
 const dice=/^(?:[1-9]|10)d(?:[2-9]|[1-9]\d|100)(?:[+-]\d{1,2})?$/i
 if([form.damage,form.healing].some(v=>v&&!dice.test(v)))return 'Use dice such as 1d6 or 2d8+1.'
 return ''
}
