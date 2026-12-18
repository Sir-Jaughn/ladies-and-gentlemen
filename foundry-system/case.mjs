import {ROOT,ID,flag,dialogs,warn,esc} from './rules.mjs'
const cast=[
 ['Evelyn Ward','agent',0,12,75,{calling:'Investigator',occupation:'Private detective',skills:{spot:75,listen:60,firearms:65,research:70},feature:'L-17'}],
 ['Arthur Hayes','agent',1,15,60,{calling:'Enforcer',occupation:'Former inspector',skills:{firearms:75,fight:70,dodge:50},weapon:'Heavy revolver',damage:'1d10'}],
 ['Vivian Bell','agent',2,10,65,{calling:'Medium',occupation:'Séance hostess',skills:{channel:75,occult:80,will:70,listen:65},weapon:'Pearl-handled knife',attack:'fight',damage:'1d4+1'}],
 ['Silas Reed','agent',3,11,55,{calling:'Scholar',occupation:'Antiquarian',skills:{research:85,occult:70,aid:60}}],
 ['The Hollow','entity',4,18,70,{group:'Clock-bound revenant',occupation:'The thirteenth guest',feature:'Silence the foyer clock',skills:{channel:65,fight:60,dodge:30},notes:'The Hollow can only leave the staircase after the thirteenth chime. Its mask shows the face of the last guest to disappear.'}],
 ['Night Hound','monster',5,10,80,{group:'Mist hound',occupation:'Blackwood forest',feature:'Flinches from bright light',skills:{fight:60,listen:75,dodge:45},notes:'Defends the fountain. A successful Survival check and an offering of food lets the party pass.'}],
 ['Nora Finch','npc',6,9,50,{occupation:'Desk clerk',feature:'Distrustful',group:'The inn',notes:'Nora has a second copy of the register. She will trade it for safe passage.'}]
]
export const story=`<h2>The Thirteenth Chime</h2><p>October 31, 1932. Rain rattles the leaded windows of the Ladies &amp; Gentlemen Inn. A guest vanishes between two strokes of midnight. The clock strikes thirteen. A masked figure steps onto the stairs.</p>
<h3>The Grand Foyer</h3><p><b>Listen</b> reveals a second heartbeat inside the clock. On failure, lose 1 Sanity. <b>Spot Hidden</b> finds a brass key under the carpet. <b>Psychometry</b> shows the missing guest winding the clock with it.</p>
<p>The Medium can use <b>Telekinesis</b> to turn the key from across the room. A successful <b>Occult</b> check also silences the clock. Otherwise the Hollow attacks. A defeated Hollow drops a dripping register page. Its only legible word is “Fountain.”</p>
<h3>The Carriage Drive</h3><p>At the fountain, the Night Hound guards an empty reflection. A successful <b>Survival</b> check calms it. <b>Spirit Sight</b> or a Hard <b>Spot Hidden</b> reveals the missing guest trapped beneath the mirrored surface. Break the reflection with a stone to free her. The guest remembers an Agent checking in thirty years ago, wearing the same clothes.</p>
<p>Keep this entry private until you choose to share its clues.</p>`
export function makeScene(name,file,key){
 const level=foundry.documents.Scene.metadata.defaultLevelId
 return {name,active:false,navigation:true,width:2400,height:1600,padding:0,initialLevel:level,
 levels:[{_id:level,name:'Ground',background:{src:ROOT+'assets/'+file+'.png'}}],
 grid:{type:CONST.GRID_TYPES.SQUARE,size:100,distance:5,units:'ft',alpha:.12},tokenVision:false,
 flags:{[ID]:{caseId:key}}}
}
export async function installCase(){
 if(!game.user.isGM)return
 if(!await dialogs().confirm({window:{title:'The Thirteenth Chime'},content:'<p>Add seven characters, two populated maps and a GM journal to this world? Existing starter documents will be kept. The maps start with full visibility.</p>',rejectClose:false}))return
 const {Actor,Scene,JournalEntry}=foundry.documents
 const actors=[]
 for(let [name,type,i,hp,dex,details] of cast){
 const existing=game.actors.find(a=>flag(a,'caseId')==='role'+i)
 const a=existing||await Actor.create({type,name,img:ROOT+'assets/portrait-'+i+'.png',system:{dex,health:{value:hp,max:hp},...details},prototypeToken:{name,texture:{src:ROOT+'assets/token-'+i+'.png'}},flags:{[ID]:{caseId:'role'+i}}})
 actors.push(a)
 }
 if(!game.journal.some(j=>flag(j,'caseId')==='mystery'))await JournalEntry.create({name:'The Thirteenth Chime · GM',flags:{[ID]:{caseId:'mystery'}},pages:[{name:'Midnight at the inn',type:'text',text:{format:CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML,content:story}}]})
 for(let [name,key,positions] of [
 ['The Grand Foyer','foyer',[[0,10,8],[1,8,10],[2,14,9],[3,6,6],[4,12,4],[6,19,7]]],
 ['The Carriage Drive','drive',[[0,10,8],[1,8,9],[2,13,10],[3,14,8],[5,11,5]]]
 ]){
 const s=game.scenes.find(s=>flag(s,'caseId')===key)||await Scene.create(makeScene(name,key,key))
 if(flag(s,'prepared'))continue
 let tokens=[]
 for(let [i,x,y] of positions){
 if(s.tokens.some(t=>t.actorId===actors[i].id))continue
 let t=await actors[i].getTokenDocument({x:x*100,y:y*100,level:Scene.metadata.defaultLevelId},{parent:s})
 tokens.push(t.toObject())
 }
 if(tokens.length)await s.createEmbeddedDocuments('Token',tokens)
 await s.setFlag(ID,'prepared',true)
 }
 ui.notifications.info('Case ready. Open Maps and activate The Grand Foyer.')
}
