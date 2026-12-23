import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bindPages,locate,neighbor,pathTo,spreadOf} from '../website/components/binder-pages.mjs'

const tabs=['Overview','Skills','Inventory']
const ten=bindPages(tabs,{Overview:3,Skills:5,Inventory:2})
const pair=({left,right})=>[left?.number??null,right?.number??null]

test('Physical fronts and backs stay paired across section breaks',()=>{
 assert.deepEqual(ten.sheets.map(({front,back})=>[front.number,back.number]),[[1,2],[3,4],[5,6],[7,8],[9,10]])
 assert.deepEqual(ten.spreads.map(pair),[[null,1],[2,3],[4,5],[6,7],[8,9],[10,null]])
 assert.equal(ten.sheets[1].front.tab,'Overview')
 assert.equal(ten.sheets[1].back.tab,'Skills')
 assert.equal(locate(ten,{tab:'Skills'}),ten.sheets[1].back)
 assert.equal(neighbor(ten,ten.pages[0],-1,false),null)
 assert.equal(neighbor(ten,ten.pages[9],1,false),null)
})

test('Any page jump crosses exactly the same sheets in either direction',()=>{
 for(const compact of [false,true])for(const from of ten.pages)for(const to of ten.pages){
  const steps=pathTo(ten,from,to,compact)
  const expected=compact?to.number-from.number:spreadOf(to)-spreadOf(from)
  assert.equal(steps.length,Math.abs(expected))
  let current=from
  for(const {before,after,reverse,pan,focus} of steps){
   assert.equal(before,ten.spreads[spreadOf(current)])
   assert.equal(after,ten.spreads[spreadOf(focus)])
   assert.equal(reverse,expected<0)
   if(pan){
    assert.ok(compact)
    assert.equal(before,after)
   }else{
    const [earlier,later]=reverse?[after,before]:[before,after]
    const sheet=ten.sheets[spreadOf(earlier.right)]
    assert.equal(sheet.front,earlier.right)
    assert.equal(sheet.back,later.left)
    assert.equal(new Set([...pair(before),...pair(after)]).size,4)
   }
   current=focus
  }
  if(expected)assert.equal(current,to)
 }
})

test('Reflow preserves local columns and finishes an odd file with its own filing mark',()=>{
 const shorter=bindPages(tabs,{Overview:2,Skills:1,Inventory:2})
 const selected=locate(shorter,ten.pages[6])
 assert.equal(selected,shorter.pages[2])
 assert.equal(shorter.sheets.at(-1).back.end,true)
 const last=neighbor(shorter,shorter.pages.at(-1),1,false)
 assert.equal(last.end,true)
 assert.equal(shorter.spreads.at(-1).right,null)
 assert.equal(neighbor(shorter,last,1,true),null)
 assert.equal(neighbor(shorter,last,-1,false),shorter.pages.at(-1))
 assert.equal(locate(ten,last),ten.pages.at(-1))
})
