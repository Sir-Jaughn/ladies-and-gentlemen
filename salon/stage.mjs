import {createClip} from "./packs.mjs";
import {routines} from "./routines.mjs";

let serial=0;
// The Salon already delivers one validated cue to each viewer. Never relay
// a second Sequencer broadcast. Keep direction-sensitive shots on the same
// canvas path as the preview, where their custom travel geometry is drawn.
export function sceneClip(spec,ms,key,source,target){
  if(!spec)return;
  if(spec.parts){
    const clips=spec.parts.map((part,i)=>{
      const beat=routines[key].parts[i];
      return sceneClip(part.spec,part.ms,beat.key,source,beat.origin?source:target);
    });
    return {clips,count:clips.filter(Boolean).length,get ready(){return clips.every(c=>!c||c.ready)},
      close(){for(const clip of clips)clip?.close()}};
  }
  const manager=globalThis.Sequencer?.EffectManager;
  if(typeof globalThis.Sequence!=="function"||!manager?.endEffects||!spec.dbPath||
    !["target","source"].includes(spec.position))return createClip(spec,ms);
  const token=spec.position==="source"?source:target;
  const name="lng-salon-cue-"+(++serial);
  let started=false,closed=false,alternate,ready=true;
  // Preload each selected layer on this viewer only. The render loop caps the
  // warm-up at 240 ms so a slow pack never holds up the built-in effect.
  if(Sequencer.Preloader?.preload){
    ready=false;
    try{
      Promise.resolve(Sequencer.Preloader.preload([spec.file]))
        .catch(fallback).finally(()=>{ready=true});
    }catch{ready=true;fallback();}
  }
  function end(){
    // Only this transient local layer. Never clear another module's effects.
    try{Promise.resolve(manager.endEffects({name},false)).catch(()=>{});}catch{}
  }
  function fallback(){
    if(!closed&&!alternate)alternate=createClip(spec,ms);
  }
  function close(){
    if(closed)return;
    closed=true;alternate?.close();
    if(started)end();
  }
  function draw(g,p,x,y){
    if(closed||p<spec.delay||p>=1)return;
    if(alternate)return alternate.draw(g,p,x,y);
    if(started)return;
    if(!token?.visible||token.destroyed)return;
    started=true;
    try{
      const left=Math.max(1,Math.round(ms*(1-p)));
      const sequence=new Sequence({inModuleName:"lng-salon"});
      const layer=sequence.effect().file(spec.dbPath).name(name)
        .attachTo(token,{bindVisibility:true,bindAlpha:true,bindRotation:false})
        .scaleToObject(spec.width*.65,{uniform:true}).opacity(spec.alpha)
        .duration(left).fadeIn(Math.min(85,left*.15)).fadeOut(Math.min(280,left*.18));
      if(key==="circle"||key==="wave")layer.belowTokens();
      Promise.resolve(sequence.play({local:true})).then(()=>{if(closed)end()},fallback);
    }catch{fallback();}
  }
  return {count:1,get ready(){return alternate?.ready??ready},draw,close};
}
