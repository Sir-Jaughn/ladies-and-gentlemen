import test from 'node:test'
import assert from 'node:assert/strict'
import {newVolume,validate,encodeBackup,decodeBackup,saveQueue,blankPage,continuePage} from '../website/services/journal.mjs'

test('Continuations keep illustrations intact and use a fresh sheet when necessary',()=>{
 const pages=[blankPage(),blankPage(),blankPage(),blankPage()]
 pages[0].text='One. Two.'
 pages[0].font='Book'
 pages[1].items.push({name:'Evidence'})
 const first=continuePage(pages,1,5)
 assert.equal(first.to,3)
 assert.equal(first.pages[1],pages[1])
 assert.equal(first.pages[2].font,'Book')
 assert.equal(first.pages[0].text+first.pages[2].text,pages[0].text)
 pages[3].text='Last. More.'
 const next=continuePage(pages,4,6)
 assert.equal(next.pages.length,6)
 assert.equal(next.pages[4].text,'More.')
})
import {bindPages} from '../foundry-system/binder-pages.mjs'

test('Journal front and back remain independent through a backup and relink',()=>{
 const volume={...newVolume('dossier-a'),id:'cloud-id',owner:'first-owner',version:3}
 volume.pages[0].text='The lifts stopped.'
 volume.pages[1].strokes.push({pen:'Pencil',color:'#114455',width:4,points:[3,5,70,100,110,52]})
 volume.pages[2].items.push({kind:'stamp',name:'Evidence',x:42,y:22,width:32,angle:-4})
 volume.bookmark=3
 const encoded=encodeBackup(volume)
 assert.doesNotMatch(encoded,/first-owner|cloud-id|dossier-a/)
 const copy=decodeBackup(encoded,'dossier-b')
 assert.equal(copy.character_id,'dossier-b')
 assert.deepEqual(copy.pages,volume.pages)
 assert.deepEqual(copy.pages[3],blankPage())
 const book=bindPages(['journal'],{journal:copy.pages.length})
 assert.deepEqual(book.spreads.map(s=>[s.left?.number,s.right?.number]),[[undefined,1],[2,3],[4,5],[6,7],[8,undefined]])
})

test('An early journal keeps the manor illustration and all personal writing',()=>{
 const v=newVolume()
 v.title='Blackwood'
 v.pages[0].text='Blackwood, 1932'
 const item={kind:'stamp',name:'Blackwood',x:32,y:65,width:33,angle:-6}
 v.pages[0].items.push(item,{...item,kind:'caption'})
 const backup=encodeBackup(v)
 for(const copy of [validate(structuredClone(v)),decodeBackup(backup)]){
  assert.equal(copy.title,v.title)
  assert.equal(copy.pages[0].text,v.pages[0].text)
  assert.deepEqual(copy.pages[0].items,[{...item,name:'Manor sketch'},v.pages[0].items[1]])
  assert.deepEqual(decodeBackup(encodeBackup(copy)).pages,copy.pages)
 }
 item.name='Unknown stamp'
 assert.throws(()=>validate(v))
})

test('A damaged backup or an external picture cannot be loaded as a volume',()=>{
 const v=newVolume()
 assert.throws(()=>validate({...v,pages:[blankPage()]}))
 assert.throws(()=>validate({...v,binding:{...v.binding,color:'url(https://example.org/)'}}))
 assert.throws(()=>decodeBackup('{}'))
 v.pages[0].items.push({kind:'photo',name:'Photograph',src:'https://example.org/',width:50,x:35,y:30,angle:0})
 assert.throws(()=>validate(v))
})

test('Delayed acknowledgements preserve the latest writing, in order',async()=>{
 const versions=[],states=[]
 let release
 const first=new Promise(resolve=>{release=resolve})
 const q=saveQueue({version:4},async(value,version)=>{
  versions.push([value.text,version]);await first
  return {...value,version:version+1}
 },s=>states.push(s))
 q.change({text:'One'});const pending=q.flush()
 q.change({text:'One two'});q.change({text:'One two three'})
 assert.ok(q.dirty());release()
 assert.equal((await pending).version,6)
 assert.equal(q.dirty(),false)
 assert.deepEqual(versions,[['One',4],['One two three',5]])
 assert.equal(states.at(-1),'saved')
 await q.flush()
})

test('A failed save stays dirty and can retry without incrementing its revision',async()=>{
 let fails=true
 const q=saveQueue({version:9},async(value,version)=>{
  assert.equal(version,9)
  if(fails)throw Error('offline')
  return {...value,version:10}
 },()=>{})
 q.change({text:'unsaved'})
 assert.equal(await q.flush(),null);assert.ok(q.dirty())
 fails=false;assert.equal((await q.flush()).text,'unsaved');assert.ok(!q.dirty())
})
