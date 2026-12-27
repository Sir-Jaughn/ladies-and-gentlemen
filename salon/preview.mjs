import {effects,duration,composite,still,sceneWide} from "./effects.mjs";
import {createClip} from "./packs.mjs";
import {routines} from "./routines.mjs";

const travel=new Set(["bullet","arc","step","lance","siphon","flock","quickdraw","volley","ricochet","deadeye","scatter","arrow","thread"]);
for(const [key,{parts}] of Object.entries(routines))if(parts.some(p=>p.origin||travel.has(p.key)))travel.add(key);

// The stage never calls cast or modifies a token. Both clients render the same
// animation against a pair of stand-in brass seals instead of live scene data.
function seal(g,x,y,r,target){
  g.save();g.translate(x,y);g.scale(r,r);
  const tau=2*Math.PI;
  const ring=(radius,colour,w)=>{
    g.beginPath();g.arc(0,0,radius,0,tau);
    g.lineWidth=w;g.strokeStyle=colour;g.stroke();
  };
  const color=target?"#f4cd8c":"#85c7bf";
  const metal=g.createLinearGradient(-.6,-.6,.6,.6);
  metal.addColorStop(0,"#405456");metal.addColorStop(.5,"#10262a");metal.addColorStop(1,"#1a2d30");
  g.fillStyle=metal;g.beginPath();g.arc(0,0,.76,0,tau);g.fill();
  ring(.82,color+"68",.014);ring(.75,color,.026);ring(.62,color+"88",.012);
  for(let i=0;i<24;i++){
    g.rotate(tau/24);g.fillStyle=color+"a8";g.fillRect(-.013,.65,.026,i%3?.03:.08);
  }
  for(let i=0;i<8;i++){
    g.rotate(tau/8);
    const tip=i%2?.54:.32;
    g.beginPath();g.moveTo(0,0);g.lineTo(-.084,.098);g.lineTo(0,tip);g.closePath();
    g.fillStyle=color;g.fill();
    g.lineTo(.084,.098);g.lineTo(0,tip);g.fillStyle=color+"70";g.fill();
  }
  ring(.105,color,.021);g.restore();
}
export function drawSample(g,key,p,clip){
  const w=g.canvas.width,h=g.canvas.height;
  const pair=travel.has(key),wide=sceneWide(key);
  const x=pair?w*.78:w/2,y=h/2,r=Math.min(h/(wide?2.55:3.75),w/(pair?8.45:4.55));
  const src=pair?w*.22:x;
  g.save();
  const felt=g.createRadialGradient(w/2,y,0,w/2,y,w*.61);
  felt.addColorStop(0,"#163639");felt.addColorStop(.65,"#0a1e20");felt.addColorStop(1,"#061013");
  g.fillStyle=felt;g.fillRect(0,0,w,h);
  g.lineWidth=1.3;g.strokeStyle="#8abad521";
  g.beginPath();
  for(let i=-w;i<2*w;i+=h/4){
    g.moveTo(i,h);g.lineTo(i+h,0);g.moveTo(i,0);g.lineTo(i+h,h);
  }g.stroke();
  g.strokeStyle="#ddb97885";g.lineWidth=h*.004;
  for(const a of [0,1])for(const b of [0,1]){
    g.save();g.translate(w*a,h*b);g.scale(a?-1:1,b?-1:1);
    const d=h*.045;g.beginPath();g.moveTo(d*5,d);g.lineTo(d,d);g.lineTo(d,d*4);
    g.moveTo(0,d*1.8);g.lineTo(d*1.8,d*1.8);g.lineTo(d*1.8,0);g.stroke();g.restore();
  }
  if(pair)seal(g,src,y,r,false);
  if(!wide)seal(g,x,y,r,true);
  g.translate(x,y);g.scale(r,r);
  composite(g,key,p,(src-x)/r,0,clip);
  g.restore();
}
export function preview(canvas,key,spec,onError,reduced=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
  if(!canvas||!Object.hasOwn(effects,key)||key==="clear")return;
  const g=canvas.getContext("2d");if(!g)return;
  let frame,start;
  const queued=performance.now();
  const clip=reduced?undefined:createClip(spec,duration(key),onError);
  function draw(time){
    if(start==null&&clip&&!clip.ready&&time-queued<420){
      drawSample(g,key,0);frame=requestAnimationFrame(draw);return;
    }
    start??=time;
    const p=Math.max(0,(time-start)/duration(key));
    if(reduced||p>=1){clip?.close();drawSample(g,key,still(key));return;}
    drawSample(g,key,p,clip);
    frame=requestAnimationFrame(draw);
  }
  draw(performance.now());
  return ()=>{cancelAnimationFrame(frame);clip?.close();};
}
