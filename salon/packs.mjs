// Only catalog keys cross the network. Keep the installed WebMs local.
import {routines} from "./routines.mjs";
export const packs={jb2a:"JB2A","eskie-free":"Eskie",blfx:"BLFX"};
const j=(path,...opts)=>layer("jb2a",path,...opts);
const e=(path,...opts)=>layer("eskie-free",path,...opts);
const b=(path,...opts)=>layer("blfx",path,...opts);
function layer(pack,path,width=3,alpha=.8,delay=0,position="target"){
  return {pack,key:pack+"."+path,width,alpha,delay,position};
}
const strike=j("impact.007.orange",2.4,.93,.33);
const flash=j("muzzle_flash.single.01.yellow",3.1,.98,0,"muzzle");
const pierce=e("damage.piercing.01.yellow",2.5,.86,.36);
const holy=e("casting.divine.01.center.one_shot.yellow",3.2,.77);
const mist=b("spell.impact.explosion1.smoke1.purple",3.3,.78);
const blood=b("spell.template.circle.wave2.blood1.splatter.red",3.1,.81,.18);
const sparkle=j("glint.yellow.many",2.8,.82);
const arcane=b("spell.cast.circles1.energy1.blue",3.1,.72);
const cure=b("spell.melee.heal1.particles1.glow.green",3.1,.8);
const bats=j("bats.complete.01.red",3.5,.85);
const shock=b("spell.melee.radial1.lightning1.shock1.blue",3,.83,.26);
export const layers={
  fog:[j("ambient_fog.001.complete.large.white",6.1,.74),e("environment.fog.rolling.01.blue.few",5.9,.66),b("spell.template.circle.wave3.shockwave1.ring.smoke.azure",5.7,.68)],
  watch:[e("symbol.eye.01.purple",2.65,.92),j("detect_magic.circle.blue",3.75,.8),b("steampunk.gears1.clockwork1.yellow",3.2,.83)],
  waymark:[j("hunters_mark.pulse.01.green",2.85,.92),e("symbol.constellation.complete.01.balance.blue",3.4,.89),b("misc.flare2.star1.blue",2.85,.95)],
  wave:[b("spell.template.circle.wave1.energy1.white",4.6,.86),j("impact.004.blue",3.5,.88),e("damage.thunder.01.lightpurple",3.7,.78)],
  punch:[b("ability.unarmed.strike.punch1.attack1.color1",3.1,.9,0,"swing"),j("unarmed_strike.physical.01.blue",3,.92,0,"swing"),e("damage.force.01.white",2.6,.9,.2)],
  arrow:[j("arrow.physical.white.01",2.5,.98,0,"flight"),e("attack.ranged.arrow.01.physical.heavy.blue.fast",2.6,.94,0,"flight"),b("weapon.range.snipe.arrow1.physical.impact1.blue",2.9,.92,0,"flight")],
  thread:[e("star.01.white",2.5,.83,.45),sparkle,b("spell.cast.circles1.energy1.blue",2.6,.85,.56)],
  step:[e("void.01.purple",3,.8,.36),j("misty_step.01.blue",3,.75,.34),mist],
  chains:[j("black_tentacles.dark_purple",3.55,.86),e("void.circle.02.purple",3.4),mist],
  veil:[e("aura.token.ribbon.01.purple",3.25),mist,j("darkness.black",3,.7)],
  lance:[b("spell.melee.lightning1.sparks1.shock.attack1.black-purple",2.7,.92,.44),e("void.01.purple",2.7,.93,.46),j("impact.003.blue",2.7,.83,.43)],
  gate:[e("void.circle.03.purple",3.52),b("spell.template.circle.tornado2.vortex1.hole.clockwise.loop.black",3.3),j("magic_signs.circle.02.illusion.intro.dark_purple",3.3)],
  siphon:[e("aura.token.generic.01.red",2.8,.75,.12,"source"),b("steampunk.heart1.pulse.shell.yellow",2.3,.55,.22,"source"),j("bite.200px.red",2.5,.7)],
  flock:[bats,e("aura.token.generic.02.red",2.7,.62,.28),blood],
  fangs:[b("ability.bite1.fangs1.attack1.color1",3.25,.93),j("bite.400px.red",2.8),e("damage.critical.01.red",3,.84,.2)],
  rose:[blood,e("aura.token.generic.02.red",3.25),j("bats.complete.01.red",3.6,.48,.31)],
  mist:[e("aura.token.generic.01.red",3.35),bats,blood],
  grace:[j("bless.400px.intro.yellow",3.3),holy,cure],
  seraph:[j("swirling_feathers.outburst.01.textured",3.9,.98,.15),e("wings.bird.01",4.4,.78),cure],
  absolve:[cure,j("healing_generic.03.burst.bluegreen",3.3,.88),e("buff.one_shot.health.green",3.1)],
  exorcise:[holy,j("divine_smite.target.blueyellow",3.5),b("spell.template.circle.wave1.energy1.white",3.2,.88,.23)],
  judgement:[j("sacred_flame.target.yellow",3.4),e("damage.radiant.01.yellow",3.1,.94,.21),b("spell.template.circle.explosion2.shockwave1.ring.fire.orange",3,.8,.32)],
  quickdraw:[flash,pierce,b("misc.flare1.point1.red",1.9,.9,.37)],
  volley:[j("impact.013.002.orangeyellow",2.7,.83,.19),e("particle.05.orange",2.9,.89,.14),b("spell.template.circle.explosion3.dust.smoke.puff.color1",2.9,.85,.24)],
  ricochet:[j("impact.002.blue",2.6,.9,.6),e("damage.force.01.white",2.65,.87,.58),shock],
  deadeye:[e("crosshair.reticle.generic_01.white",2.75,.77),j("impact.009.orange",2.8,.95,.69),b("misc.flare1.point1.red",2.35,.96,.68)],
  scatter:[b("spell.template.circle.explosion3.dust.smoke.puff.color1",3.25,.84,.34),j("impact.014.002.orangeyellow",2.7,.95,.33),pierce],
  bullet:[strike,pierce,b("misc.flare1.point1.red",2.4,.9,.31)],
  sword:[e("slice.01.white.blue",3.48,.92,0,"cut"),j("sword.melee.01.white",3.85,.93,0,"swing"),b("spell.weapon.melee.sword1.arcane.attack1.swing.trail1.blue",4.25,.9,0,"swing")],
  claw:[b("ability.claw1.attack1.color1",3.18,.96),j("claws.400px.red",2.98,.95),e("wounds.cut.01",2.98,.9)],
  arc:[shock,j("lightning_strike.blue",3.45,.9,.07),e("lightning.02.blue",3)],
  chant:[holy,j("cast_generic.01.yellow",3,.75),arcane],
  enchant:[e("casting.arcane.01.center.one_shot.blue",3.15),arcane,sparkle],
  medicine:[j("healing_generic.400px.green",3.15),cure,e("buff.one_shot.health.green",3)],
  circle:[j("magic_signs.circle.02.conjuration.intro.yellow",3.4,.74),e("symbol.filigree.01.yellow",3.3),arcane],
  shield:[j("shield.01.intro.blue",3.1,.87),e("buff.one_shot.defense.blue",3.2),b("spell.melee.shield1.flame1.loop.orange",3.15)],
  curse:[e("symbol.evil_face.01.purple",2.6),b("condition.frightened1.dread.fear.skull.loop.green",2.9),j("toll_the_dead.green.skull_smoke",3.1)],
  wolf:[e("symbol.animal.wolf.green",2.72),j("misty_step.02.blue",3.15),mist],
  restore:[sparkle,e("particle.01.one_shot.white",3.28),cure],
  eclipse:[e("void.circle.01.purple",2.6,.56),j("magic_signs.circle.02.illusion.intro.dark_purple",2.5,.51),mist],
  rift:[b("spell.template.circle.tornado2.vortex1.hole.clockwise.loop.black",3.3),e("void.circle.01.purple",3.33),j("black_tentacles.dark_purple",3.5)],
  beast:[e("symbol.animal.tiger.orange",2.92),mist,bats],
  bloodmoon:[j("bats.complete.01.red",3.3,.74),e("aura.token.generic.01.red",2.78,.58),blood],
  requiem:[b("steampunk.gears1.clockwork1.yellow",2.48,.83),e("symbol.filigree.01.yellow",2.5,.52),sparkle]
};

export function reduced(){
  if(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return true;
  try{return globalThis.game?.settings.get("core","photosensitiveMode")===true;}catch{return false;}
}
export function packIssue(user=globalThis.game?.user){
  if(reduced())return "Reduced motion or photosensitive mode is on. Effects use still frames.";
  const api=globalThis.Sequencer?.Database,game=globalThis.game;
  if(!game?.modules?.get("sequencer")?.active)return "Enable Sequencer in Manage Modules for pack animations.";
  if(typeof api?.getEntry!=="function")return "Sequencer is still loading. Reopen Effects when the scene is ready.";
  try{
    if(game.settings.get("sequencer","effectsEnabled")===false)return "Effects are disabled in Sequencer.";
    if(!user||user.role<=game.settings.get("sequencer","permissions-effect-create"))return "Sequencer limits effect creation for this role.";
  }catch{return "Sequencer settings are unavailable.";}
  return "";
}
// Prefix results can include both an exact match and numbered takes.
function available(key){
  const api=globalThis.Sequencer.Database;
  return layers[key].flatMap(spec=>{
    try{
      const entry=api.getEntry(spec.key,{softFail:true});
      // Sequencer expands some JB2A lists to indexed leaves. Choose the
      // same first take on every client, never an arbitrary prefix match.
      const row=Array.isArray(entry)?entry.find(v=>v.dbPath===spec.key)??entry.find(v=>v.dbPath===spec.key+".0"):entry;
      if(!row||(row.dbPath!==spec.key&&row.dbPath!==spec.key+".0"))return [];
      const files=row.getAllFiles?.()??[];
      const file=spec.position==="flight"?files.find(f=>/_15ft[_.]/i.test(f))??files[0]:files[0]??row.file;
      if(typeof file!=="string"||!/^modules\/[^?#\\]+\.webm$/i.test(file)||file.includes(".."))return [];
      return [{...spec,file,dbPath:row.dbPath}];
    }catch{return []}
  });
}
export function variants(key,user=globalThis.game?.user){
  if(packIssue(user))return [];
  if(Object.hasOwn(layers,key))return available(key);
  if(!Object.hasOwn(routines,key))return [];
  const parts=routines[key].parts.map(p=>({...p,options:available(p.key)}));
  const plan=pack=>({pack,parts:parts.map(p=>{
    const spec=p.options.find(s=>s.pack===(pack==="auto"?p.pack:pack))??(pack==="auto"?p.options[0]:null);
    return {ms:p.ms,spec};
  })});
  const choices=Object.keys(packs).map(plan).filter(row=>row.parts.some(p=>p.spec));
  return choices.length?[plan("auto"),...choices]:[];
}
export function selectLayer(available,preference){
  if(preference==="base")return;
  return available.find(s=>s.pack===preference)??available[0];
}
export function createClip(spec,ms,onError){
  if(!spec)return;
  if(spec.parts){
    const clips=spec.parts.map(p=>createClip(p.spec,p.ms,onError));
    return {clips,count:clips.filter(Boolean).length,get ready(){return clips.every(c=>!c||c.ready);},
      close(){for(const c of clips)c?.close();}};
  }
  let video,stopped=false,started=false,ready=false;
  function close(){
    if(stopped)return;
    stopped=true;
    if(!video)return;
    video.onerror=video.onloadeddata=null;
    video.pause();video.removeAttribute("src");video.load();
  }
  function fail(){if(!stopped){close();onError?.();}}
  try{
    video=document.createElement("video");
    video.muted=true;video.playsInline=true;video.preload="auto";video.disablePictureInPicture=true;
    video.onloadeddata=()=>{ready=true;};
    video.onerror=fail;
    video.src=globalThis.foundry?.utils?.getRoute?.(spec.file)??spec.file;
  }catch{fail();return;}
  const {delay,alpha,width,position}=spec;
  function draw(g,p,x,y){
    if(stopped||!ready||p<delay||p>=1)return;
    if(!started){
      // Never restart a finished shot for a late download.
      if(p>delay+(1-delay)*.57){fail();return;}
      started=true;
      try{
        const seconds=(1-p)*ms/1000;
        const rate=video.duration/seconds;
        video.playbackRate=Number.isFinite(rate)?Math.max(.65,Math.min(3.35,rate)):1;
        video.play()?.catch(fail);
      }catch{fail();return;}
    }
    if(video.ended||video.readyState<2||!video.videoWidth)return;
    const h=width*video.videoHeight/video.videoWidth;
    const theta=Math.hypot(x,y)<.1?0:Math.atan2(-y,-x);
    g.save();
    try{
      g.globalAlpha=alpha*Math.min(1,(1-p)*7,(p-delay)*26);
      if(position==="source")g.translate(x,y);
      if(position==="muzzle"){
        if(Math.hypot(x,y)<.1){x=-2.7;y=.48;}
        g.translate(x,y);g.rotate(Math.atan2(-y,-x));g.translate(.85,0);
      }
      if(position==="swing"){g.rotate(theta);g.translate(-.55,0);}
      if(position==="cut")g.rotate(theta-.59);
      if(position==="flight"){
        const distance=Math.hypot(x,y)||3;
        g.rotate(theta);g.translate(-distance/2,0);
        const factor=(distance+2.1)/width;
        g.scale(factor,Math.min(2.3,factor));
      }
      g.drawImage(video,-width/2,-h/2,width,h);
    }catch{fail();}finally{g.restore();}
  }
  return {draw,close,count:1,get ready(){return ready||stopped;}};
}
