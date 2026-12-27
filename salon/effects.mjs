import {variants,selectLayer,createClip,reduced} from "./packs.mjs";
import {sceneClip} from "./stage.mjs";
import {routines,routineEntries} from "./routines.mjs";
import {arts,renderArt} from "./arts.mjs";
export const ID="lng-salon";
export const commandFor=key=>'return game.modules.get("lng-salon")?.api?.run("'+key+'")';
const wolf="icons/creatures/mammals/wolf-shadow-black.webp";
const moon="icons/creatures/abilities/wolf-howl-moon-purple.webp";
export const effects={
  ...arts,
  ...routineEntries,
  watch:["Second sight","eye","#d0b2ff","Ritual",1690,"A violet eye opens in a turning halo."],
  waymark:["Trail mark","target","#aafc82","Ritual",1540,"A four-point compass flares over the chosen token and fades."],
  wave:["Shock wave","lightning","#9cdcff","Strike",1260,"Two concentric ripples burst from the selected point of impact."],
  fog:["Blackwood fog","invisible","#b0ccd1","Director",8875,"Roll a bank of fog across a token for nine seconds. It obscures no sight lines and leaves no scene changes."],
  punch:["Close strike","icons/skills/melee/unarmed-punch-fist-yellow-red.webp","#ffd098","Strike",810,"A short impact and expanding shock ring for a close hit."],
  arrow:["Bow shot","target","#a3e8fc","Strike",1080,"An arrow follows a shallow arc from the archer to the mark."],
  thread:["Guiding thread","aura","#98edd9","Ritual",1450,"A filament of light ties the two seals together."],
  bullet:["Bullet trail","icons/weapons/guns/gun-pistol-brass.webp","#ffc36b","Strike"],
  sword:["Sword arc","icons/skills/melee/strike-sword-slashing-red.webp","#d9eeff","Strike"],
  claw:["Claw rake","icons/skills/melee/strike-slashes-red.webp","#ff624d","Strike"],
  arc:["Storm bolt","lightning","#84ceff","Strike"],
  chant:["Incantation","book","#ffe29d","Ritual"],
  enchant:["Enchantment","aura","#dea4ff","Ritual"],
  medicine:["Field medicine","heal","#88efb6","Ritual"],
  circle:["Magic circle","circle","#f9cc78","Ritual"],
  shield:["Aegis shield","mage-shield","#7becfc","Ritual"],
  curse:["Curse","skull","#c07cff","Ritual"],
  wolf:["Wolf form",wolf,"#88cec8","Form"],
  restore:["Restore form","regen","#ebe5b8","Form"],
  eclipse:["Eclipse","sun","#ffad68","Director"],
  rift:["Open a rift","eye","#db81ff","Director"],
  beast:["Moon beast",moon,"#d595ff","Director"],
  clear:["Clear effects","daze","#eee","Director"]
};
export const image=icon=>icon.includes("/")?icon:"icons/svg/"+icon+".svg";
const forms={wolf,beast:moon};
export const exclusive=k=>effects[k]?.[3]==="Director";
const transforming=k=>Object.hasOwn(forms,k)||k==="restore";
export const sceneWide=k=>["bloodmoon","requiem","eclipse","clear","omen"].includes(k);
export const selfOnly=k=>transforming(k)||["rift","breach","ward","sight","lantern","echo"].includes(k);
export const families=[...new Set(Object.values(effects).map(e=>e[3]).filter(g=>g!=="Director")),"Director"];
export const duration=k=>effects[k][4]??(k==="bullet"?560:k==="eclipse"?3000:effects[k][3]==="Strike"?820:1900);
export const still=k=>({step:.47,flock:.58,lance:.42,quickdraw:.26,volley:.43,ricochet:.36,deadeye:.64,scatter:.28,bullet:.36,bloodmoon:.43})[k]??.52;
const owns=(token,user)=>user.isGM||!!token?.actor?.testUserPermission(user,"OWNER");
export async function cast(k,preference,action){
  if(typeof k!=="string"||!Object.hasOwn(effects,k)||exclusive(k)&&!game.user.isGM)throw Error("GM effect only.");
  if(!globalThis.canvas?.ready)throw Error("View a scene first.");
  const src=action?action.source:canvas.tokens.controlled[0];
  if(!sceneWide(k)&&!action&&canvas.tokens.controlled.length>1)throw Error("Select one acting token.");
  if(!sceneWide(k)&&(!src||!owns(src,game.user)))throw Error("Select a token you own.");
  const targets=action?[action.target]:[...game.user.targets];
  if(!selfOnly(k)&&!sceneWide(k)&&targets.length>1)throw Error("Choose one visible target.");
  const dest=selfOnly(k)?src:targets[0]||src;
  if(!sceneWide(k)&&[src,dest].some(t=>!t?.visible||t.destroyed||canvas.tokens.get(t.id)!==t))throw Error("Choose visible tokens on this scene.");
  if(transforming(k)){
    const d=src.document, before=d.getFlag(ID,"form");
    if(k==="restore"&&!before)throw Error("No saved form on this token.");
    if(before&&d.texture.src!==before.mask)throw Error("Token art changed since transformation. Restore it manually to keep that change.");
    const patch=k==="restore"?{"texture.src":before.src,["flags."+ID+".-=form"]:null}:
      {"texture.src":forms[k],["flags."+ID+".form"]:{src:before?.src??d.texture.src,mask:forms[k]}};
    // Keep changes local to this token, including when the LnG appearance sync is enabled.
    await d.update(patch,{lngMirror030:true});
  }
  const pack=selectLayer(variants(k),preference)?.pack??"base";
  const event={k,pack,scene:canvas.scene.id,source:sceneWide(k)?null:src.id,target:sceneWide(k)?null:dest.id,id:foundry.utils.randomID()};
  await game.user.setFlag(ID,"cue",JSON.stringify(event));
  receive(game.user,event);
}
let layer,frame;
const playing=[],recent=new Map();
export function stop(){
  for(const fx of playing)fx.clip?.close();
  playing.length=0; cancelAnimationFrame(frame);layer?.remove();layer=null;
}
export function receive(user,event){
  if(!globalThis.canvas?.ready||canvas.scene.id!==event?.scene||typeof event?.k!=="string"||!Object.hasOwn(effects,event.k))return;
  const k=event.k,now=performance.now();
  if(exclusive(k)&&!user.isGM)return;
  if(k==="clear"){stop();return;}
  const src=canvas.tokens.get(event.source),dst=canvas.tokens.get(event.target);
  if(!sceneWide(k)&&(!src?.visible||!dst?.visible||!owns(src,user)))return;
  const seen=recent.get(user.id);
  if(seen&&(seen.id===event.id||now-seen.when<180))return;
  recent.set(user.id,{id:event.id,when:now});
  if(playing.length>=14)playing.shift().clip?.close();
  const reduce=reduced();
  const ms=reduce?450:duration(k);
  // Keep a bounded number of active decoders. Basic effects always render,
  // even when the optional pack is missing, disabled, late or incompatible.
  const used=playing.reduce((n,v)=>n+(v.clip?.count||0),0);
  const spec=!reduce&&event.pack!=="base"&&used<6?
    selectLayer(variants(k,user),event.pack):undefined;
  const needed=spec?.parts?.filter(p=>p.spec).length??1;
  const clip=used+needed<=6?(sceneWide(k)?createClip(spec,ms):sceneClip(spec,ms,k,src,dst)):undefined;
  playing.push({src,dst,k,now,reduce,duration:ms,clip});
  if(!layer){
    layer=document.createElement("canvas");layer.id="lng-stage-fx";layer.setAttribute("aria-hidden","true");
    document.body.append(layer);frame=requestAnimationFrame(tick);
  }
}
function tick(ts){
  if(!canvas.ready||!layer)return stop();
  const view=canvas.app.canvas??canvas.app.view,rect=view.getBoundingClientRect();
  if(layer.width!==innerWidth||layer.height!==innerHeight){layer.width=innerWidth;layer.height=innerHeight;}
  const g=layer.getContext("2d");g.clearRect(0,0,layer.width,layer.height);
  const point=t=>{
    const p=canvas.stage.toGlobal(t.center),screen=canvas.app.screen;
    return [rect.left+p.x*rect.width/screen.width,rect.top+p.y*rect.height/screen.height];
  };
  for(let i=playing.length-1;i>=0;i--){
    const fx=playing[i],{src,dst,k,now,duration,reduce,clip}=fx;
    // A bounded warm-up keeps the first muzzle flash from being skipped on a cold cache.
    if(!fx.start&&clip&&!clip.ready&&ts-now<240)continue;
    fx.start??=ts;
    const u=Math.max(0,(ts-fx.start)/duration);
    if(u>=1||!sceneWide(k)&&(!src?.visible||!dst?.visible||dst.destroyed||src.destroyed)){clip?.close();playing.splice(i,1);continue;}
    const [x,y]=sceneWide(k)?[innerWidth/2,innerHeight/2]:point(dst);
    const [a,b]=sceneWide(k)?[x,y]:point(src);
    const r=sceneWide(k)?Math.min(innerWidth,innerHeight)*.38:Math.max(18,Math.min(225,Math.max(dst.w,dst.h)*canvas.stage.scale.x*.65));
    g.save();g.translate(x,y);g.scale(r,r);
    composite(g,k,reduce?still(k):u,(a-x)/r,(b-y)/r,clip,reduce?Math.sin(Math.PI*u):1);
    g.restore();
  }
  if(playing.length)frame=requestAnimationFrame(tick);else stop();
}
const tau=2*Math.PI;
const sat=x=>Math.min(1,Math.max(0,x));
export function composite(g,k,p,x,y,clip,opacity=1){
  if(Object.hasOwn(routines,k)){
    const time=p*duration(k);
    routines[k].parts.forEach(({key,start,ms,origin},i)=>{
      if(time<start||time>start+ms)return;
      g.save();
      if(origin)g.translate(x,y);
      composite(g,key,(time-start)/ms,origin?0:x,origin?0:y,clip?.clips[i],opacity);
      g.restore();
    });
    return;
  }
  const overlay=k==="bloodmoon"||k==="eclipse";
  if(!overlay)clip?.draw(g,p,x,y);
  g.save();paint(g,k,p,x,y,opacity);g.restore();
  if(overlay)clip?.draw(g,p,x,y);
}
export function paint(g,k,p,dx,dy,opacity=1){
  if(Object.hasOwn(arts,k))return renderArt(g,k,p,dx,dy,opacity);
  const hue=effects[k][2],fade=opacity*Math.min(1,(1-p)*3,p*12);
  g.globalAlpha=fade;g.lineCap="round";g.lineJoin="round";
  g.strokeStyle=g.shadowColor=hue;g.fillStyle=hue;g.shadowBlur=9;g.lineWidth=.027;
  function ring(r,a=0,len=tau){g.beginPath();g.arc(0,0,r,a,a+len);g.stroke();}
  function path(coords,width=.03,col=hue){
    g.beginPath();g.strokeStyle=col;g.lineWidth=width;
    coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  }
  function gem(x,y,r,col=hue){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
  }
  function radial(n,r,start,step=1){return Array.from({length:n+1},(_,i)=>[Math.cos(start+i*step*tau/n)*r,Math.sin(start+i*step*tau/n)*r]);}
  if(k==="fog"){
    g.shadowBlur=0;
    for(let i=0;i<23;i++){
      const angle=i*2.4+p*1.5,dist=(.25+i%6*.35)*Math.sin(p*Math.PI*.87);
      const x=Math.cos(angle)*dist+(p-.5)*1.4,y=Math.sin(angle)*dist*.69,r=.56+.55*Math.sin(Math.PI*p);
      const cloud=g.createRadialGradient(x,y,0,x,y,r);
      cloud.addColorStop(0,i%2?"#6c909b4a":"#d4e7ef48");cloud.addColorStop(1,"#789daa00");
      g.fillStyle=cloud;g.fillRect(x-r,y-r,2*r,2*r);
    }
    return;
  }
  if(k==="wave"){
    for(let i=0;i<3;i++){
      const u=sat((p-i*.12)*1.4);
      g.globalAlpha=fade*(1-u);g.lineWidth=.1*(1-u)+.016;ring(.1+2*Math.sqrt(u));
    }
    return;
  }
  if(k==="watch"||k==="waymark"){
    const u=Math.sin(sat(p*2)*Math.PI/2);
    g.rotate(.4*(1-u));
    for(let i=0;i<4;i++)ring(.98*u,i*tau/4+p,i*tau/4+p+1.17);
    if(k==="waymark"){
      for(let i=0;i<4;i++){g.rotate(Math.PI/2);path([[-.18,.17],[0,1.32*u],[.18,.17]],.058);}
      gem(0,0,.1,"#fff9cb");
    }else{
      g.scale(1,Math.max(.03,Math.sin(Math.PI*p)**.5));
      path(Array.from({length:49},(_,i)=>[Math.cos(i*tau/48)*.87,Math.sin(i*tau/48)*.47]),.049);
      ring(.32);gem(0,0,.14);gem(.1,-.09,.057,"#ffffff");
    }
    return;
  }
  if(k==="thread"||k==="arrow"){
    if(Math.hypot(dx,dy)<.1){dx=-2.75;dy=.3;}
    const arrow=k==="arrow",u=sat(p/(arrow?.58:.72)),height=Math.min(1.1,Math.hypot(dx,dy)*.08);
    const at=t=>[dx*(1-t),dy*(1-t)-height*4*t*(1-t)];
    const tail=arrow?Math.max(0,u-.22):sat((p-.55)*2.25);
    if(u<1||!arrow){
      path(Array.from({length:27},(_,i)=>at(tail+(u-tail)*i/26)),arrow?.036:.022);
      const [x,y]=at(u);gem(x,y,.072,"#fffbe6");
      if(arrow){
        g.save();g.translate(x,y);g.rotate(Math.atan2(-dy+height*(8*u-4),-dx));
        path([[-.62,0],[0,0],[-.14,-.08],[0,0],[-.14,.08]],.033,"#fff");
        g.restore();
      }else for(let i=0;i<8;i++)gem(...at(tail+(u-tail)*i/8),.036);
    }
    if(p>.49){ring(.12+(p-.49)*1.7);ring(.09+(p-.49)*1.22);}
    return;
  }
  if(k==="punch"){
    const q=sat((p-.12)*1.3);
    g.rotate(Math.atan2(-dy,-dx));
    for(let i=-1;i<2;i++)path([[-1.36+q,i*.18],[-.12+q*.38,i*.11]],.052);
    ring(.06+q*.92);
    for(let i=0;i<13;i++){
      g.rotate(tau/13);
      const d=q*(1.12+(i%3)*.24);
      path([[d*.72,0],[d+.12,0]],.038,i%2?hue:"#fff");
    }
    return;
  }
  if(k==="bullet"||k==="arc"){
    if(Math.hypot(dx,dy)<.1){dx=-2.6;dy=1.2;}
    const f=sat(1-p*2.6),a=sat(1.77-p*2.6);
    if(k==="bullet"&&p<.69){
      path([[dx*a,dy*a],[dx*f,dy*f]],.06);path([[dx*a,dy*a],[dx*f,dy*f]],.015,"#fff");gem(dx*f,dy*f,.085,"#fffbe0");
    }else if(k==="arc"&&p<.76){
      const points=Array.from({length:19},(_,i)=>{
        const x=i/18,j=Math.sin(i*394+Math.floor(p*14)*94)*Math.sin(x*Math.PI)*.25;
        return [dx*x+j,dy*x+j*Math.cos(i*3)];
      });
      path(points,.09);path(points,.026,"#fff");
    }
    const h=sat((p-.33)*1.6); if(!h)return;
    g.globalAlpha=fade*(1-h);ring(h*.81);
    for(let i=0;i<17;i++){
      g.rotate(2.4);const d=h*(.6+i%4*.27);path([[d,0],[d+.16,0]],.032,i%2?hue:"#fff");
    }
    return;
  }
  if(k==="sword"||k==="claw"){
    const blade=k==="sword",angle=Math.hypot(dx,dy)<.1?0:Math.atan2(-dy,-dx);
    g.rotate(angle-(blade?.64:.92));
    // A moving, tapered cutting edge, then separate flecks of metal or embers.
    for(let i=0;i<(blade?1:3);i++){
      const q=sat((p-i*.056)*1.98),y=blade?0:i*.34-.34;
      if(!q)continue;
      const xy=t=>[(t-.5)*2.98,y+(blade?.69:.29)*Math.sin(t*Math.PI)];
      const tail=sat((p-.3)*1.56-i*.03),edge=xy(q);
      const curve=Array.from({length:24},(_,j)=>xy(tail+(q-tail)*j/23));
      g.globalAlpha=fade*.53;g.shadowBlur=10;
      path(curve,blade?.1:.07);
      g.globalAlpha=fade;g.shadowBlur=0;
      for(let j=1;j<24;j++){
        const w=(blade?.14:.084)*Math.sin(j*Math.PI/24)*(1-tail);
        path(curve.slice(j-1,j+1),w,"#fff8ed");
      }
      if(q<1)gem(...edge,.085,"#fffde2");
      const t=sat((p-.22-i*.045)*1.46);
      if(t>0){
        g.globalAlpha=fade*(1-t);
        for(let j=0;j<(blade?19:9);j++){
          const a=j*2.39+i,r=t*(.49+j%6*.24),v=r-.21*(1-t);
          const pt=d=>[Math.cos(a)*d+.28,y+Math.sin(a)*d+.49+t*t*.31];
          path([pt(v),pt(r)],.026,j%3?hue:"#ffe197");
        }
      }
    }return;
  }
  if(k==="eclipse"){
    g.fillStyle="rgba(4,1,17,.46)";g.fillRect(-20,-20,40,40);
    g.shadowBlur=28;gem(0,0,.76);gem(.9*Math.cos(p*Math.PI),.04,.77,"#100f15");
    ring(.81);ring(.88);return;
  }
  if(k==="medicine"){
    for(let i=0;i<9;i++){
      const q=(i/9+p)%1,x=Math.sin(i*7)*.82,y=1.1-q*2.6;
      g.globalAlpha=fade*Math.sin(q*Math.PI);path([[x-.11,y],[x+.11,y]],.065);path([[x,y-.11],[x,y+.11]],.065);
    }return;
  }
  const opening=.35+.65*(1-(1-sat(p*4))**3);
  g.scale(opening,opening);
  if(k==="shield"){
    g.fillStyle="#64e8ff24";g.beginPath();g.arc(0,0,1,0,tau);g.fill();
    ring(1);path([[0,-.86],[.72,-.57],[.63,.23],[.42,.53],[0,.84],[-.42,.53],[-.63,.23],[-.72,-.57],[0,-.86]],.055);
    path([[0,-.85],[0,.82]],.026,"white");ring(1.09,p*tau,1.1);return;
  }
  if(k==="rift"||transforming(k)){
    g.save();g.scale(.1+.64*Math.sin(Math.PI*p),1.44);gem(0,0,.9,"#121122dd");ring(.9);ring(1.03);
    path([[-1,0],[0,-.32],[1,0],[0,.32],[-1,0]],.05);gem(0,0,.17);g.restore();
  }else if(k==="enchant"){
    for(let i=0;i<3;i++){
      g.save();g.rotate(p*tau+i*tau/3);g.scale(1.1,.47);ring(1);gem(Math.cos(p*tau),Math.sin(p*tau),.095,"#fff");g.restore();
    }
  }else{
    const sign=k==="curse"?-1:1;
    g.rotate(sign*p*2);ring(1.1);ring(.92);
    path(radial(k==="chant"?7:5,.89,-sign*Math.PI/2,k==="chant"?3:2),.034);
    g.rotate(-p*4*sign);
    for(let i=0;i<24;i++){g.rotate(tau/24);path([[.96,0],[1.06,.026],[1,.06]],.022);if(i%4===0)gem(1.13,0,.055);}
    if(k==="curse")path([[0,-.59],[.2,0],[0,.59],[-.2,0],[0,-.59]],.08,"#ff6381");
  }
  for(let i=0;i<26;i++){
    const f=(i/26+p)%1;g.rotate(2.39);g.globalAlpha=fade*Math.sin(f*Math.PI);
    gem((k==="curse"?1-f:f)*.83+.64,0,.015+i%3*.012,i%2?hue:"white");
  }
}
