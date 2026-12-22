// Only catalog keys ever cross the network. Resolve one local, muted video per
// cue, and composite it inside the existing visibility-checked token renderer.
// The same frame, scale and timing are used in the private preview.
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

// Resolve exact names from the local Sequencer registry. No user flags, chat
// messages, or macro arguments are ever interpreted as URLs or file names.
export function variants(key,user=globalThis.game?.user){
  if(!Object.hasOwn(layers,key)||!user||globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return [];
  const api=globalThis.Sequencer?.Database,game=globalThis.game;
  if(!game?.modules?.get("sequencer")?.active||typeof api?.getEntry!=="function")return [];
  try{
    if(game.settings.get("sequencer","effectsEnabled")===false||
        user.role<=game.settings.get("sequencer","permissions-effect-create"))return [];
  }catch{return []}
  return layers[key].flatMap(spec=>{
    try{
      const entry=api.getEntry(spec.key,{softFail:true});
      // Sequencer expands some JB2A lists to indexed leaves. Choose the
      // same first take on every client, never an arbitrary prefix match.
      const row=Array.isArray(entry)?entry.find(v=>v.dbPath===spec.key+".0"):entry;
      if(!row||(row.dbPath!==spec.key&&row.dbPath!==spec.key+".0"))return [];
      const file=row.getAllFiles?.()?.[0]??row.file;
      if(typeof file!=="string"||!/^modules\/[^?#\\]+\.webm$/i.test(file)||file.includes(".."))return [];
      return [{...spec,file}];
    }catch{return []}
  });
}
export function selectLayer(available,preference){
  if(preference==="base")return;
  return available.find(s=>s.pack===preference)??available[0];
}
export function createClip(spec,ms,onError){
  if(!spec)return;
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
      if(p>delay+(1-delay)*.57){close();return;}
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
      g.drawImage(video,-width/2,-h/2,width,h);
    }catch{fail();}finally{g.restore();}
  }
  return {draw,close};
}
