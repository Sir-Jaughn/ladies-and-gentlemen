import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {move,projection,openTable,total,poker,color,wheel,rouletteWin} from "../salon/table.mjs";
import {layers,variants,selectLayer,createClip} from "../salon/packs.mjs";
import {routines} from "../salon/routines.mjs";
import {sceneClip} from "../salon/stage.mjs";
import {frameKey,framePref} from "../foundry-system/frames.mjs";
import {refreshFrame,registerFrames} from "../foundry-system/token-frames.mjs";
import {prop} from "../foundry-system/tokens.mjs";
import {schools,arts} from "../salon/arts.mjs";
import {drawSample} from "../salon/preview.mjs";
import {palette} from "../salon/views.mjs";
import {effects,exclusive,duration,sceneWide,still} from "../salon/effects.mjs";
import {midnightArms,itemFor,bookGroups} from "../foundry-system/library.mjs";
import {character,defaults} from "../foundry-system/ledger.mjs";
import {powers,powerStatus} from "../foundry-system/rules.mjs";
import {actingToken,attackCue,playCue} from "../foundry-system/animation.mjs";
const step=(t,id,action,params={})=>move(t,id,{action,...params});
function lobby(game,users=["a"]){
  let t=step(openTable("gm"),"gm","switch",{game});
  for(const id of users)t=step(step(t,id,"join"),id,"bet",{amount:10,bet:"red"});
  return t;
}
test("Dealer authority, six seats, honest balances and recovery",()=>{
  let t=lobby("blackjack","abcdef");
  for(const action of ["shuffle","deal","pass","reveal","reset","switch","remove","chips","next"])
    assert.throws(()=>step(t,"a",action,{id:"b"}),/seated GM/);
  for(const amount of [-1,Infinity,1.5,"10",900])assert.throws(()=>step(t,"a","bet",{amount}));
  assert.throws(()=>step(t,"g","join"));
  t=step(t,"gm","deal");
  assert.throws(()=>step(t,"a","leave"));
  for(const s of [openTable("gm2",projection(t)),step(t,"gm","reset")]){
    assert(s.seats.every(p=>p.bank===500&&!p.stake&&!p.cards.length));
    assert.equal(new Set(s.shoe).size,52);
  }
});
test("Blackjack stands on soft 17, pays a natural 3:2, hides the hole card",()=>{
  assert.equal(total([12,25,8]),12);
  const t=lobby("blackjack");
  t.shoe=[4,11,12,25]; // player ace, dealer ace, player king, dealer six
  const hand=step(t,"gm","deal"),pub=projection(hand);
  assert.equal(pub.house[1],null);assert(!("shoe" in pub));
  const result=step(hand,"gm","reveal");
  assert.equal(result.seats[0].bank,515);
  assert.equal(step(result,"gm","reset").seats[0].bank,515);
  assert.throws(()=>step(result,"gm","reveal"));
  const retry=step(step(step(result,"a","leave"),"gm","next"),"a","join");
  assert.equal(retry.seats[0].bank,515);
});
test("Blackjack respects seat order, doubles once, draws below 17",()=>{
  const t=lobby("blackjack",["a","b"]);
  t.shoe=[2,8,4,7,3,8,5,4];
  const play=step(t,"gm","deal");
  assert.throws(()=>step(play,"b","hit"));
  assert.throws(()=>step(play,"gm","reveal"));
  const d=step(play,"a","double");
  assert.equal(d.seats[0].stake,20);assert.equal(d.seats[0].bank,480);
  assert.throws(()=>step(d,"a","double"));
  const done=step(step(d,"b","stand"),"gm","reveal");
  assert.equal(done.house.length,3);
  assert.equal(done.seats[0].bank,520);
});
test("European wheel covers every number once, zero and payouts",()=>{
  assert.equal(new Set(wheel).size,37);
  for(const n of wheel){
    assert(n>=0&&n<=36);assert.equal(rouletteWin(String(n),n),36);
    for(const out of ["red","black","even","odd","low","high"])if(!n)assert.equal(rouletteWin(out,n),0);
    if(n)assert.equal(rouletteWin(color(n),n),2);
  }
  assert.equal(color(1),"red");assert.equal(color(10),"black");assert.equal(color(0),"green");
  const t=lobby("roulette");
  assert.throws(()=>step(t,"a","bet",{amount:10,bet:"-1"}));
  const r=step(t,"gm","deal");
  assert.equal(r.seats[0].bank,490+10*rouletteWin("red",r.wheel));
});
test("Poker wheel straight, kicker order, showdown secrecy and pot conservation",()=>{
  assert.equal(poker([12,0,1,2,3]).label,"Straight flush");
  assert.equal(poker([8,9,10,11,12]).label,"Royal flush");
  assert(poker([8,21,34,7,20]).score>poker([3,4,5,8,9]).score);
  assert(poker([1,14,12,7,4]).score>poker([1,14,11,9,8]).score);
  const play=step(lobby("poker","abcdef"),"gm","deal");
  assert(projection(play).seats.every(s=>s.cards.every(n=>n===null)));
  for(const cards of [[0,1,2,3],[1,1],[5],[-1],["0"]])assert.throws(()=>step(play,"a","draw",{cards}));
  let t=play;
  for(const id of "abcdef")t=step(t,id,"draw",{cards:[0,2,4]});
  assert.equal(t.shoe.length,4);
  assert.equal(new Set([...t.shoe,...t.seats.flatMap(s=>s.cards)]).size,34);
  const r=step(t,"gm","reveal");
  assert.equal(r.seats.reduce((n,p)=>n+p.bank,0),3000);
  assert(r.seats.every(s=>s.cards.length===5));
  assert.equal(step(lobby("poker"),"gm","deal").house.length,5);
});
test("Midnight equipment and gifts work with the existing schema 1 format",()=>{
  const system=defaults();system.calling="Medium";
  const actor={name:"Agent Marr",type:"agent",uid:"salon-001",schema:1,format:"lng-agent",system,items:midnightArms.map(([k])=>itemFor(k))};
  const round=character(JSON.parse(JSON.stringify(character(actor))));
  assert.equal(round.items.length,12);
  assert.equal(bookGroups.Weapons.filter(e=>e.facts.Collection==="Midnight issue").length,12);
  for(const i of round.items)assert.equal(i.system.damage,actor.items.find(s=>s.name===i.name).system.damage);
  for(const key of ["lantern","mending","malison","silence"]){
    assert(powerStatus(round,key).ready);assert(powers[key].distance);
    assert(bookGroups.Abilities.some(e=>e.key===key));
  }
  const pkg=JSON.parse(readFileSync(new URL("../salon/module.json",import.meta.url)));
  assert.equal(pkg.id,"lng-salon");
  assert.equal(pkg.version,"0.12.0");
  assert.equal(pkg.download.split("/").at(-1),pkg.id+".zip");
  assert(pkg.manifest.endsWith("/lng-salon/module.json"));
  assert(exclusive("eclipse")&&exclusive("rift")&&exclusive("beast")&&exclusive("clear"));
  assert.equal(Object.keys(effects).length,68);
});

test("Each style offers five player previews. Only the GM can direct scene effects",()=>{
  assert.equal(Object.keys(arts).length,22);
  for(const name of schools){
    const keys=Object.keys(arts).filter(k=>arts[k][3]===name);
    assert.equal(keys.length,5);
    for(const key of keys){
      assert(!exclusive(key)&&!sceneWide(key));assert(duration(key)>800);
      assert(palette(false,key).includes('data-key="'+key+'" aria-pressed="true"'));
    }
  }
  for(const key of ["requiem","bloodmoon"]){
    assert(exclusive(key)&&sceneWide(key));
    assert(!palette(false,key).includes(key));
    assert(palette(true,key).includes('data-key="'+key+'"'));
  }
});
test("Every private preview draws finite geometry and balances the canvas stack",()=>{
  let depth=0,draws=0;
  const g=new Proxy({canvas:{width:864,height:288},save(){depth++},restore(){assert(depth>0);depth--}},{
    get(obj,key){
      return obj[key]??((...args)=>{
        for(const a of args)if(typeof a==="number")assert(Number.isFinite(a),String(key));
        if(key==="arc"||key==="ellipse")assert(args[2]>=0);
        if(key==="fill"||key==="stroke"||key==="fillRect")draws++;
        if(String(key).endsWith("Gradient"))return {addColorStop(){}};
      });
    }
  });
  for(const key of Object.keys(effects).filter(k=>k!=="clear")){
    for(const t of [0,.08,.22,.35,still(key),.7,.88,.98,1]){
      draws=0;drawSample(g,key,t);assert.equal(depth,0,key);assert(draws>0,key);
    }
  }
});

test("Every animated cue has three local pack choices, including indexed JB2A takes",t=>{
  assert.deepEqual([...Object.keys(layers),...Object.keys(routines)].sort(),Object.keys(effects).filter(k=>k!=="clear").sort());
  assert.deepEqual(Object.keys(routines).filter(k=>effects[k][3]==="Medium").sort(),Object.keys(powers).sort());
  const prev={game:globalThis.game,Sequencer:globalThis.Sequencer,matchMedia:globalThis.matchMedia};
  t.after(()=>Object.assign(globalThis,prev));
  const module={active:true},user={role:1};let permitted=true,enabled=true;
  globalThis.game={user,modules:new Map([["sequencer",module]]),settings:{get:(_,key)=>key==="effectsEnabled"?enabled:(permitted?0:1)}};
  const row=key=>({dbPath:key,getAllFiles:()=>["modules/pack/"+key+".webm"]});
  globalThis.Sequencer={Database:{getEntry:key=>key.startsWith("jb2a.")?[row(key+".0"),row(key+".1")]:row(key)}};
  globalThis.matchMedia=()=>({matches:false});
  for(const key in layers){
    const list=variants(key);
    assert.deepEqual(list.map(s=>s.pack).sort(),["blfx","eskie-free","jb2a"]);
    assert.equal(selectLayer(list,"auto"),list[0]);
    assert.equal(selectLayer(list,"base"),undefined);
    assert.equal(selectLayer(list,"jb2a").file.endsWith(".0.webm"),true);
  }
  for(const [key,r] of Object.entries(routines)){
    const list=variants(key);
    assert.deepEqual(list.map(v=>v.pack),["auto","jb2a","eskie-free","blfx"]);
    assert.deepEqual(selectLayer(list,"auto").parts.map(p=>p.spec.pack),r.parts.map(p=>p.pack));
    assert.equal(selectLayer(list,"base"),undefined);
    for(const p of r.parts){
      assert(Object.hasOwn(layers,p.key)&&(!exclusive(p.key)||exclusive(key)));
      assert(p.start>=0&&p.ms>0&&p.start+p.ms<=duration(key));
    }
    assert.equal(palette(false,key).includes('data-key="'+key+'"'),!exclusive(key));
  }
  assert.equal(variants("clear").length,0);
  assert.equal(variants("__proto__").length,0);
  module.active=false;assert.equal(variants("sword").length,0);module.active=true;
  permitted=false;assert.equal(variants("sword").length,0);permitted=true;
  enabled=false;assert.equal(variants("sword").length,0);enabled=true;
  globalThis.matchMedia=()=>({matches:true});assert.deepEqual(variants("sword"),[]);
  globalThis.matchMedia=()=>({matches:false});
  globalThis.Sequencer.Database.getEntry=k=>k.startsWith("blfx.")?row(k):null;
  assert.deepEqual(variants("pulse").map(v=>v.pack),["auto","blfx"]);
  assert(variants("pulse")[0].parts.every(p=>p.spec.pack==="blfx"));
  globalThis.Sequencer.Database.getEntry=k=>[row(k+".unrelated")];
  assert.deepEqual(variants("sword"),[]);
  globalThis.Sequencer.Database.getEntry=k=>({dbPath:k,file:"https://example.invalid/file.webm"});
  assert.deepEqual(variants("sword"),[]);
  globalThis.Sequencer.Database.getEntry=()=>{throw Error("Unavailable")};
  assert.deepEqual(variants("sword"),[]);
  assert(palette(false,"sword").includes("Built-in"));
});

test("Releasing an effect stops its video, with no late play or leaked decoder",t=>{
  const old=globalThis.document;
  t.after(()=>{globalThis.document=old});
  let plays=0,pauses=0,frames=0;
  const video={readyState:4,videoWidth:500,videoHeight:500,duration:1,play(){plays++},pause(){pauses++},load(){},removeAttribute(){this.src=""}};
  globalThis.document={createElement:()=>video};
  const clip=createClip({...layers.sword[0],file:"modules/pack/sample.webm"},960);
  const g={save(){},restore(){},rotate(){},drawImage(){frames++}};
  clip.draw(g,0,-1,0);assert.equal(plays,0);
  video.onloadeddata();clip.draw(g,.1,-1,0);clip.draw(g,.25,-1,0);
  assert.equal(plays,1);assert.equal(frames,2);assert(video.muted);
  clip.close();clip.close();clip.draw(g,.4,-1,0);
  assert.equal(pauses,1);assert.equal(video.src,"");assert.equal(frames,2);
});

test("Each calling has a distinct, square class frame and an optional preference that survives a transfer",async()=>{
  const keys=new Set();
  for(const {key} of bookGroups.Callings){
    const system={...defaults(),calling:key},a={type:"agent",system};
    assert.equal(frameKey(a),key);keys.add(frameKey(a));
    const bytes=readFileSync(new URL("../foundry-system/assets/token-"+(keys.size-1)+".png",import.meta.url));
    assert.equal(bytes.readUInt32BE(16),bytes.readUInt32BE(20));
    assert.deepEqual(bytes,readFileSync(new URL("../foundry-system/assets/portrait-"+(keys.size-1)+".png",import.meta.url)));
    system.tokenPrefs.frame="brass";
    const round=character({...a,name:"Agent",format:"lng-agent",schema:1,uid:"agent-00001",items:[]});
    assert.equal(frameKey(round),"brass");
    system.tokenPrefs.frame="none";assert.equal(frameKey(a),"none");
    system.tokenPrefs.frame="__proto__";assert.equal(frameKey(a),key);
  }
  assert.equal(keys.size,6);assert.equal(framePref("malformed"),"auto");
  const actor={isOwner:true,update:x=>x};
  assert.deepEqual(await prop(actor,{dataset:{prop:"frame"},value:"Scout",checkValidity:()=>true}),{"system.tokenPrefs.frame":"Scout"});
});

test("A token gets one noninteractive plate below its bars, follows rotation and never exposes secret tokens",t=>{
  const old={document:globalThis.document,Path2D:globalThis.Path2D,PIXI:globalThis.PIXI,Hooks:globalThis.Hooks,canvas:globalThis.canvas};
  t.after(()=>Object.assign(globalThis,old));
  const g=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  globalThis.Path2D=class {};
  let disposed=0;
  globalThis.PIXI={Texture:{from:()=>({destroy(){disposed++}})},Sprite:class{
    constructor(){this.anchor=this.position={set(){}}}destroy(){this.destroyed=true}
  }};
  const actor={id:"actor",type:"agent",system:{calling:"Medium",tokenPrefs:{}}};
  const bars={},token={actor,bars,w:120,h:120,document:{alpha:.7,texture:{},rotation:35},mesh:{visible:true},children:[bars],
    addChildAt(s,i){s.parent=this;this.children.splice(i,0,s)},removeChild(s){this.children.splice(this.children.indexOf(s),1)}};
  const hooks={};globalThis.Hooks={on:(k,f)=>hooks[k]=f};registerFrames();
  globalThis.canvas={tokens:{placeables:[token]}};
  hooks.drawToken(token);refreshFrame(token);
  const plate=token.children[0];assert.equal(token.children.length,2);
  assert.equal(plate.frameKey,"Medium");assert.equal(plate.eventMode,"none");assert.equal(plate.angle,35);
  assert.equal(plate.width,120);assert.equal(plate.height,120);assert.equal(plate.alpha,.7);
  actor.system.calling="Scout";hooks.updateActor(actor,{system:{calling:"Scout"}});
  assert(plate.destroyed);assert.equal(token.children[0].frameKey,"Scout");
  token.document.isSecret=true;refreshFrame(token);assert.deepEqual(token.children,[bars]);
  token.document.isSecret=false;token.document.ring={enabled:true};refreshFrame(token);assert.deepEqual(token.children,[bars]);
  token.document.ring.enabled=false;refreshFrame(token);hooks.canvasTearDown();assert.deepEqual(token.children,[bars]);assert.equal(disposed,2);
});

test("Sequencer receives timed class cues on their correct tokens, once per local viewer",async t=>{
  const prev={game:globalThis.game,Sequence:globalThis.Sequence,Sequencer:globalThis.Sequencer,matchMedia:globalThis.matchMedia};
  t.after(()=>Object.assign(globalThis,prev));
  const plays=[],ends=[],source={visible:true},target={visible:true};
  globalThis.game={user:{role:1},modules:new Map([["sequencer",{active:true}]]),settings:{get:(_,k)=>k==="effectsEnabled"?true:0}};
  globalThis.matchMedia=()=>({matches:false});
  globalThis.Sequencer={Database:{getEntry:key=>({dbPath:key,file:"modules/pack/art.webm"})},EffectManager:{endEffects:(name,push)=>ends.push([name,push])}};
  globalThis.Sequence=class {
    effect(){return new Proxy(this,{get:(o,k)=>(v)=>{o[k]=v;return new Proxy(o,{get:this.chain})}})}
    chain(o,k){return v=>{o[k]=v;return new Proxy(o,{get:o.chain})}}
    play(options){plays.push({file:this.file,token:this.attachTo,options,duration:this.duration,name:this.name})}
  };
  for(const [key,r] of Object.entries(routines).filter(([,r])=>r.entry[3]==="Callings")){
    const spec=variants(key)[0],fx=sceneClip(spec,duration(key),key,source,target);
    assert.equal(new Set(spec.parts.map(p=>p.spec.pack)).size,3);
    for(const [i,c] of fx.clips.entries()){
      c.draw(null,.76);c.draw(null,.88);
      const v=plays.at(-1);
      assert.equal(v.file,spec.parts[i].spec.dbPath);
      assert.equal(v.token,r.parts[i].origin?source:target);
      assert.deepEqual(v.options,{local:true});assert(v.duration>0);
    }
    await Promise.resolve();fx.close();fx.close();
  }
  assert.equal(plays.length,18);assert.equal(ends.length,18);
  assert.deepEqual(ends.map(([{name},push])=>[name,push]),plays.map(p=>[p.name,false]));
  assert(exclusive("fog"));assert.equal(duration("fog"),8875);
  assert.equal(variants("fog")[0].dbPath,"jb2a.ambient_fog.001.complete.large.white");
});

test("Timed clips start in order on their own frames and release together",t=>{
  const prev=globalThis.document,videos=[],calls=[];
  t.after(()=>{globalThis.document=prev});
  globalThis.document={createElement:()=>{
    const i=videos.length,video={readyState:4,videoWidth:200,videoHeight:200,duration:1,
      play(){calls.push(i)},pause(){this.paused=true},load(){},removeAttribute(){this.src=""}};
    videos.push(video);return video;
  }};
  const parts=routines.pulse.parts.map(({ms,key})=>({ms,spec:{...layers[key][0],delay:0,file:"modules/pack/test.webm"}}));
  const clip=createClip({parts},duration("pulse"));
  assert.equal(clip.count,3);assert(!clip.ready);
  videos.forEach(v=>v.onloadeddata());assert(clip.ready);
  const g=new Proxy({canvas:{width:864,height:288}},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
  for(const [time,expected] of [[100,[0]],[350,[0,1]],[590,[0,1,2]],[870,[0,1,2]]]){
    drawSample(g,"pulse",time/duration("pulse"),clip);
    assert.deepEqual(calls,expected);
  }
  clip.close();assert(videos.every(v=>v.paused&&!v.src));
});

test("Sheet effects require an unambiguous actor, public message and active module",t=>{
  const old={game:globalThis.game,canvas:globalThis.canvas},calls=[];
  t.after(()=>Object.assign(globalThis,old));
  const module={active:true,api:{playAction:(...args)=>calls.push(args)}};
  globalThis.game={modules:new Map([["lng-salon",module]])};
  const actor={uuid:"A"},a={actor},b={actor},target={actor:{uuid:"B"}};
  globalThis.canvas={ready:true,tokens:{controlled:[target],placeables:[a,b,target]}};
  assert.equal(actingToken(actor),undefined);
  canvas.tokens.controlled=[b];assert.equal(actingToken(actor),b);
  canvas.tokens.controlled=[];canvas.tokens.placeables=[a,target];assert.equal(actingToken(actor),a);
  for(const mode of ["blind","self","gm","private",undefined])playCue("tele",a,target,mode,{});
  for(const msg of [null,{blind:true},{whisper:["gm"]},{whisper:new Set(["gm"])}])playCue("tele",a,target,"public",msg);
  module.active=false;playCue("tele",a,target,"public",{});assert.equal(calls.length,0);
  module.active=true;playCue("tele",a,target,"public",{whisper:[]});assert.deepEqual(calls,[["tele",a,target]]);
  assert.equal(attackCue({kind:"fight",weapon:"Unarmed"}),"punch");
  assert.equal(attackCue({kind:"fight",weapon:"Claws"}),"claw");
  assert.equal(attackCue({kind:"shoot",skill:"bow"}),"arrow");
  assert.equal(attackCue({kind:"shoot",skill:"shotgun"}),"scatter");
  assert.equal(attackCue({code:"rapid"}),"pair");
});

test("GM refresh is repeatable, player hotbar adds never replace an existing action",async t=>{
  const old={game:globalThis.game,ui:globalThis.ui,Hooks:globalThis.Hooks,foundry:globalThis.foundry};
  t.after(()=>Object.assign(globalThis,old));
  const macros=[],folders=[],updated=[],assigned=[];
  globalThis.Hooks={once(){},on(){}};
  globalThis.ui={notifications:{info(){},warn(){}}};
  globalThis.game={macros,folders,user:{isGM:true,hotbar:{1:"keep"},async assignHotbarMacro(m,slot){
    assert.equal(slot,undefined);assigned.push(m.id);this.hotbar[2]=m.id;
  }}};
  globalThis.foundry={documents:{
    Folder:{async create(row){const f={...row,id:"f"+folders.length};folders.push(f);return f;}},
    Macro:{async createDocuments(rows){
      for(const row of rows)macros.push({...row,id:"m"+macros.length,folder:{id:row.folder},canExecute:true,getFlag:(id,k)=>row.flags[id][k]});
    },async updateDocuments(rows){updated.push(...rows)}}
  }};
  const {install,addToHotbar,playAction}=await import("../salon/salon.mjs");
  await install();await install();
  assert.equal(folders.length,3);assert.equal(macros.length,76);assert.equal(updated.length,76);
  assert.equal(macros.filter(m=>m.ownership.default===2).length,60);
  const byKey=k=>macros.find(m=>m.getFlag("lng-salon","key")===k);
  for(const key of Object.keys(effects)){
    const m=byKey(key);
    assert(m.command.endsWith('run("'+key+'")'));assert.equal(m.ownership.default,exclusive(key)?0:2);
  }
  game.user.isGM=false;
  await assert.rejects(install(),/GM/);await assert.rejects(addToHotbar("omen"),/GM/);
  await playAction("pulse",{},{});
  await addToHotbar("pulse");await addToHotbar("pulse");
  assert.deepEqual(assigned,[byKey("pulse").id]);assert.equal(game.user.hotbar[1],"keep");
  byKey("brace").canExecute=false;await assert.rejects(addToHotbar("brace"),/access/);
  byKey("rescue").command="custom";await assert.rejects(addToHotbar("rescue"),/refresh/);
});
