import {ID,effects,exclusive,cast,receive,image,stop,commandFor} from "./effects.mjs";
import {move,openTable,projection,cardName} from "./table.mjs";
import {tableView,palette,kit} from "./views.mjs";
import {preview} from "./preview.mjs";
import {schools} from "./arts.mjs";
import {variants,selectLayer,reduced,packs} from "./packs.mjs";
const preferences=new Map();
let automatic=false;
const preferenceKey=()=>"lng-salon.effects."+game.world.id+"."+game.user.id;
function savePreferences(){
  try{localStorage.setItem(preferenceKey(),JSON.stringify({automatic,choices:Object.fromEntries(preferences)}));}
  catch{notify("Preferences apply for this session only.");}
}
let choice="step",cancelPreview,returnFocus,pinned=false,position;
let secret,drawer,view="table",queue=Promise.resolve();
const lastRequests=new Map(),picks=new Set();
let handKey="";
const read=value=>{try{return JSON.parse(value||"{}")??{};}catch{return {};}};
const state=()=>read(game.settings.get(ID,"table"));
const host=t=>game.user.isGM&&t.host===game.user.id&&secret?.session===t.session;
const claim=t=>game.user.isGM&&(!t.host||!game.users.get(t.host)?.active||t.host===game.user.id&&!host(t));
const notify=err=>ui.notifications.warn(err?.message||String(err));
const handle=async fn=>{try{return await fn();}catch(err){notify(err);}};
const line=fn=>{const task=queue.then(fn);queue=task.catch(()=>{});return task;};
const confirmAction=(title,content)=>foundry.applications.api.DialogV2.confirm({window:{title},content:"<p>"+content+"</p>",rejectClose:false});
const shortcut=[
  ["table","Visit the salon","icons/sundries/gaming/dice-pair-white-green.webp"],
  ["effects","Effects palette","aura"],
  ...Object.entries(effects).map(([key,[title,icon,,family,,hint]])=>[key,family==="Callings"?hint.split(" · ")[0]+" · "+title:[...schools,"Medium","Party"].includes(family)?family+" · "+title:title,icon,exclusive(key)]),
  ["host","Dealer seat","castle",true],["shuffle","Shuffle cards","daze",true],
  ["deal","Deal or spin","dice-target",true],["reveal","Reveal hands","eye",true],
  ["next","Next round","upgrade",true],["reset","Reset round","regen",true]
];
let installing=false;
let assigning=false;
export async function addToHotbar(key){
  if(!Object.hasOwn(effects,key)||exclusive(key)&&!game.user.isGM)throw Error("GM effect only.");
  if(assigning)return;
  assigning=true;
  try{
    const macro=game.macros.find(m=>m.getFlag(ID,"key")===key&&m.type==="script"&&m.command===commandFor(key));
    if(!macro)throw Error("Ask the GM to install or refresh macros in Macros & rules.");
    if(!macro.canExecute)throw Error("Your GM needs to review access to this macro. You can still use Play on scene.");
    const slot=Object.keys(game.user.hotbar).find(n=>game.user.hotbar[n]===macro.id);
    if(slot)return ui.notifications.info("Already on your hotbar in slot "+slot+".");
    // Let Foundry pick the first free slot. Never replace another action.
    await game.user.assignHotbarMacro(macro);
    const next=Object.keys(game.user.hotbar).find(n=>game.user.hotbar[n]===macro.id);
    if(!next)throw Error("Foundry did not assign the macro. Check for a free hotbar slot.");
    ui.notifications.info(effects[key][0]+" · Hotbar page "+Math.ceil(+next/10)+", slot "+((+next-1)%10+1)+".");
  }finally{assigning=false;}
}
export async function install(){
  if(!game.user.isGM||installing)throw Error("Only the GM can install macros, one set at a time.");
  installing=true;
  try{
    const folder=async(name,parent=null)=>game.folders.find(f=>f.type==="Macro"&&f.name===name&&(f.folder?.id??f.folder??null)===parent)||
      foundry.documents.Folder.create({type:"Macro",name,folder:parent,color:"#226355"});
    const root=await folder("Ladies & Gentlemen");
    const player=await folder("Players",root.id),gm=await folder("GM only",root.id);
    const make=[],updates=[];
    for(const [key,title,icon,priv] of shortcut){
      const row={name:"L&G · "+title,type:"script",folder:(priv?gm:player).id,img:image(icon),
        command:commandFor(key),
        ownership:{default:priv?0:2},flags:{[ID]:{key}}};
      const existing=game.macros.find(m=>m.getFlag(ID,"key")===key&&[gm.id,player.id].includes(m.folder?.id));
      if(existing)updates.push({...row,_id:existing.id});
      else make.push(row);
    }
    if(make.length)await foundry.documents.Macro.createDocuments(make);
    if(updates.length)await foundry.documents.Macro.updateDocuments(updates);
    ui.notifications.info("Ladies & Gentlemen · "+make.length+" shortcuts created, "+updates.length+" refreshed.");
  }finally{installing=false;}
}
function privateHand(t){
  if(t.game!=="poker"||t.phase!=="play")return;
  const mine=t.seats.find(p=>p.id===game.user.id);
  if(!mine?.stake)return;
  if(host(t))return secret.seats.find(p=>p.id===game.user.id)?.cards;
  return game.messages.contents.slice().reverse().find(m=>{
    const h=m.getFlag(ID,"hand");
    return h?.session===t.session&&h.round===t.round&&h.id===game.user.id&&m.author?.id===t.host&&h.done===mine.done;
  })?.getFlag(ID,"hand").cards;
}
async function whisper(t,p){
  const hand={id:p.id,round:t.round,session:t.session,cards:p.cards,done:p.done};
  return foundry.documents.ChatMessage.create({whisper:[p.id],content:"<strong>Midnight Salon · Round "+t.round+"</strong><p>"+p.cards.map(cardName).join(" &nbsp; ")+"</p>",flags:{[ID]:{hand}}});
}
async function commit(t){
  await game.settings.set(ID,"table",JSON.stringify(t?projection(t):{}));
  secret=t;refreshTable();
}
async function apply(sender,cmd){
  const t=state();
  if(!host(t)||cmd.session!==t.session||cmd.round!==t.round||cmd.gameAt!==t.game)throw Error("That round has closed.");
  if(t.rev!==secret.rev)throw Error("Table out of sync. Reopen as dealer.");
  const next=move(secret,sender,cmd);
  if(next.game==="poker"&&next.phase==="play"){
    for(const p of next.seats.filter(s=>s.stake)){
      const prev=secret.seats.find(s=>s.id===p.id);
      if(prev.cards.join()!==p.cards.join()||prev.done!==p.done)await whisper(next,p);
    }
  }
  await commit(next);
}
async function send(cmd){
  const t=state();
  if(cmd.action==="host"){
    return line(async()=>{
      const current=state();
      if(!claim(current))throw Error("A GM must take the vacant dealer seat.");
      await commit(openTable(game.user.id,current));
    });
  }
  if(cmd.action==="closeTable"||cmd.action==="reset"){
    if(!host(t))throw Error("Dealer only.");
    if(!await confirmAction("Midnight Salon",cmd.action==="reset"?"Void this round and refund its open bets?":"Close this session and clear all fictional chip stacks?"))return;
    if(cmd.action==="closeTable")return line(async()=>{
      if(!host(state())||secret.rev!==t.rev||t.phase==="play")throw Error("Finish the current hand first.");
      await commit(null);
    });
  }
  if(!t.host||!game.users.get(t.host)?.active)throw Error("Wait for a dealer.");
  const request={...cmd,session:t.session,round:t.round,gameAt:t.game,requestId:foundry.utils.randomID()};
  if(host(t))return line(()=>apply(game.user.id,request));
  if(!playerActions.has(cmd.action))throw Error("Dealer only.");
  await game.user.setFlag(ID,"move",JSON.stringify(request));
}
const playerActions=new Set(["join","leave","bet","hit","stand","double","draw","fold"]);
// User document updates include the sender ID supplied by Foundry. No player-supplied IDs confer authority.
export function updateUser(doc,changes,opts,sender){
  if(!game.ready||doc.id!==sender)return;
  const flags=changes.flags?.[ID];
  if(!flags)return;
  if(typeof flags.cue==="string"&&flags.cue.length<1024)receive(doc,read(flags.cue));
  if(!secret||typeof flags.move!=="string"||flags.move.length>1024||sender===game.user.id)return;
  const cmd=read(flags.move);
  if(!playerActions.has(cmd?.action)||!cmd.requestId||lastRequests.get(sender)===cmd.requestId)return;
  lastRequests.set(sender,cmd.requestId);
  line(()=>apply(sender,cmd)).catch(err=>{
    if(!secret||cmd.session!==secret.session)return;
    foundry.documents.ChatMessage.create({whisper:[sender],content:"Midnight Salon · "+foundry.utils.escapeHTML(err.message)}).catch(notify);
  });
}
function selectCards(){
  drawer.querySelectorAll("[data-discard]").forEach(el=>el.setAttribute("aria-pressed",String(picks.has(+el.dataset.discard))));
  const button=drawer.querySelector('[data-action="draw"]');
  if(button)button.textContent=picks.size?"Replace "+picks.size:"Keep hand";
}
function refreshTable(){if(view==="table")refresh();}
function replay(){
  cancelPreview?.();
  const spec=selectLayer(variants(choice),preferences.get(choice));
  const stage=drawer.querySelector(".lng-demo canvas");
  cancelPreview=preview(stage,choice,spec,()=>{
    if(stage?.isConnected)drawer.querySelector(".lng-demo-title span").textContent="Clip unavailable · built-in";
  },reduced());
}
function refresh(){
  if(!drawer||drawer.hidden)return;
  cancelPreview?.();cancelPreview=undefined;
  const t=state(),content=drawer.querySelector("main");
  const key=[t.session,t.round,t.phase,t.seats?.find(p=>p.id===game.user.id)?.done].join("/");
  if(key!==handKey){picks.clear();handKey=key;}
  const y=content.scrollTop;
  const previous=content.querySelector("[data-wager]")?.value;
  drawer.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===view)));
  content.innerHTML=view==="table"?tableView(t,game.user,host(t),claim(t),privateHand(t)):view==="effects"?palette(game.user.isGM,choice,preferences.get(choice),automatic):kit(game.user.isGM);
  if(view==="effects")replay();
  content.scrollTop=y;
  const wager=content.querySelector("[data-wager]");
  if(wager&&previous)wager.value=previous;
  selectCards();
  placePanel();
}
// Stay beside the tools and within the viewport, including after a tab
// change, a smaller window or a change to Foundry's interface scale.
function placePanel(){
  if(!drawer||drawer.hidden)return;
  const {width,height}=drawer.getBoundingClientRect();
  const edge=document.querySelector("#scene-controls-tools")?.getBoundingClientRect().right;
  const x=position?.x??(innerWidth<610?10:edge&&edge<innerWidth/3?edge+12:102);
  const y=position?.y??(innerHeight<720?10:54);
  const scale=width/drawer.offsetWidth||1;
  drawer.style.left=Math.max(8,Math.min(innerWidth-width-8,x))/scale+"px";
  drawer.style.top=Math.max(8,Math.min(innerHeight-height-8,y))/scale+"px";
}
function makeMovable(){
  const title=drawer.querySelector("header");
  let offset;
  title.onpointerdown=e=>{
    if(e.button!==0||e.target.closest("button")||!e.isPrimary)return;
    const rect=drawer.getBoundingClientRect();
    offset={x:e.clientX-rect.left,y:e.clientY-rect.top};
    title.setPointerCapture(e.pointerId);e.preventDefault();
  };
  title.onpointermove=e=>{
    if(!offset||!title.hasPointerCapture(e.pointerId))return;
    position={x:e.clientX-offset.x,y:e.clientY-offset.y};placePanel();
  };
  title.onlostpointercapture=()=>{offset=null;};
  title.ondblclick=e=>{if(!e.target.closest("button")){position=undefined;placePanel();}};
  window.addEventListener("resize",placePanel);
  if(globalThis.ResizeObserver)new ResizeObserver(placePanel).observe(drawer);
}
function show(tab){
  if(!drawer)return;
  if(drawer.hidden&&tab)returnFocus=document.activeElement;
  drawer.hidden=!tab;
  if(!tab){cancelPreview?.();cancelPreview=undefined;if(returnFocus?.isConnected)returnFocus.focus?.({preventScroll:true});return;}
  drawer.dataset.tab=tab;
  view=tab;refresh();drawer.querySelector("main").scrollTop=0;
  drawer.querySelector('[data-view="'+tab+'"]')?.focus({preventScroll:true});
}
function toggle(tab){
  if(!drawer)return false;
  show(!drawer.hidden&&view===tab?null:tab);return true;
}
export async function run(key){
  return handle(async()=>{
    const entry=shortcut.find(([id])=>id===key);
    if(!entry||entry[3]&&!game.user.isGM)throw Error("Only a GM can run that macro.");
    if(key==="table"||key==="effects")return show(key);
    if(Object.hasOwn(effects,key))return cast(key,preferences.get(key));
    show("table");
    if(key==="host"&&host(state()))return;
    return send({action:key});
  });
}
// Only the rolling client calls this. Never run a form change or GM command.
export async function playAction(key,source,target){
  if(!automatic||!Object.hasOwn(effects,key)||exclusive(key)||effects[key][3]==="Form")return;
  return cast(key,preferences.get(key),{source,target});
}
function init(){
  try{
    const saved=read(localStorage.getItem(preferenceKey()));
    automatic=saved.automatic===true;
    for(const [key,pref] of Object.entries(saved.choices||{})){
      if(Object.hasOwn(effects,key)&&["auto","base",...Object.keys(packs)].includes(pref))preferences.set(key,pref);
    }
  }catch{/* Use session defaults in a browser without storage. */}
  drawer=document.createElement("aside");drawer.id="lng-salon";drawer.hidden=true;drawer.setAttribute("aria-label","Ladies & Gentlemen · Midnight Salon");
  drawer.innerHTML=`<header><span title="Drag to move · Double-click to reset">Ladies &amp; Gentlemen</span>
    <button data-action="pin" title="Keep Effects open after playing" aria-label="Keep Effects open after playing" aria-pressed="false"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i> Pin</button>
    <button data-action="hide" aria-label="Close panel">×</button></header>
    <nav><button data-view="effects">Effects</button><button data-view="table">♠ Salon</button><button data-view="kit">Macros &amp; rules</button></nav><main></main>`;
  document.body.append(drawer);makeMovable();
  drawer.onkeydown=e=>{if(e.key==="Escape"){e.stopPropagation();show(null);}};
  drawer.onchange=e=>{
    if(e.target.hasAttribute("data-game"))handle(()=>send({action:"switch",game:e.target.value}));
    if(e.target.hasAttribute("data-variant")){
      preferences.set(choice,e.target.value);savePreferences();refresh();
      drawer.querySelector("[data-variant]")?.focus({preventScroll:true});
    }
  };
  drawer.onclick=e=>handle(async()=>{
    const b=e.target.closest("button");if(!b)return;
    const {view:tab,action,discard,key,user,amount}=b.dataset;
    if(tab)return show(tab);
    if(action==="hide")return show(null);
    if(action==="pin"){pinned=!pinned;b.setAttribute("aria-pressed",String(pinned));return;}
    if(action==="install")return install();
    if(action==="hotbar")return addToHotbar(key);
    if(action==="automatic"){
      automatic=!automatic;savePreferences();
      b.setAttribute("aria-pressed",String(automatic));b.textContent=automatic?"Sheet effects on":"Sheet effects off";
      return;
    }
    if(action==="sample")return replay();
    if(action==="family"||action==="preview"){
      const next=action==="family"?Object.keys(effects).find(k=>effects[k][3]===b.dataset.family):key;
      if(!Object.hasOwn(effects,next)||exclusive(next)&&!game.user.isGM)return;
      choice=next;refresh();
      drawer.querySelector('[data-action="'+action+'"][aria-pressed="true"]')?.focus({preventScroll:true});return;
    }
    if(action==="fx"){
      b.disabled=true;
      try{
        await cast(key,preferences.get(key));
        if(!pinned&&b.isConnected&&view==="effects"&&choice===key)show(null);
      }finally{b.disabled=false;}
      return;
    }
    if(discard!==undefined){
      if(picks.has(+discard))picks.delete(+discard);
      else if(picks.size<3)picks.add(+discard);
      else throw Error("Replace at most three cards.");
      return selectCards();
    }
    if(!action)return;
    const cmd={action,id:user};
    if(action==="bet")Object.assign(cmd,{amount:+amount,bet:drawer.querySelector("[data-wager]")?.value});
    if(action==="draw")cmd.cards=[...picks];
    b.disabled=true;
    try{await send(cmd);}finally{b.disabled=false;}
  });
}
Hooks.once("init",()=>{
  game.settings.register(ID,"table",{scope:"world",config:false,restricted:true,type:String,default:"",onChange:refreshTable});
  game.keybindings.register(ID,"open",{name:"Ladies & Gentlemen · Midnight Salon",editable:[{key:"KeyG",modifiers:["Shift"]}],onDown:()=>toggle("table")});
  game.keybindings.register(ID,"effects",{name:"Ladies & Gentlemen · Token effects",editable:[{key:"KeyX",modifiers:["Shift"]}],onDown:()=>toggle("effects")});
  game.modules.get(ID).api={run,playAction,install:()=>handle(install)};
});
Hooks.on("getSceneControlButtons",controls=>{
  const tools=controls.tokens?.tools;
  if(!tools)return;
  tools.lngEffects={name:"lngEffects",title:"Ladies & Gentlemen · Effects (Shift + X) · Salon (Shift + G)",
    icon:"fa-solid fa-wand-magic-sparkles",button:true,order:Math.max(0,...Object.values(tools).map(t=>Number(t.order)||0))+1,onChange:()=>toggle("effects")};
});
Hooks.once("ready",init);
Hooks.on("updateUser",updateUser);
Hooks.on("userConnected",()=>{if(view==="table")refresh();});
Hooks.on("createChatMessage",m=>{if(m.getFlag(ID,"hand")&&view==="table")refresh();});
Hooks.on("canvasTearDown",stop);
