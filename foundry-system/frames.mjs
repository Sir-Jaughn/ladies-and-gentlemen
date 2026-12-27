// Draw one transparent square plate per calling. Portraits and token files stay independent.
export const designs={
 Investigator:['Amber lens','#512d10','#ffb941','#ffe3a1','M-13 -4 A9 9 0 1 0 5 -4 A9 9 0 1 0 -13 -4 M3 3 L13 13 M-9 -5 L-6 -8'],
 Enforcer:['Crimson shield','#5e121e','#ff5550','#ffdb9c','M-11 -9 L0 -13 11 -9 V-1 Q10 8 0 14 Q-10 8 -11 -1 Z M-6 -1 L0 -5 6 -1 M-5 5 L0 2 5 5'],
 Medium:['Amethyst moon','#321552','#c983ff','#f6e0ff','M4 -13 A13 13 0 1 0 12 5 A12 12 0 0 1 4 -13 Z M9 -10 V-3 M5.5 -6.5 H12.5'],
 Scholar:['Sapphire volume','#102c63','#68a8ff','#f3ebc4','M0 -7 Q-5 -12 -13 -10 V9 Q-6 7 0 12 Q6 7 13 9 V-10 Q5 -12 0 -7 Z M0 -7 V12 M-9 -4 L-5 -3 M9 -4 L5 -3'],
 Physician:['Jade cross','#06463e','#3eeee2','#fff4d7','M-4 -12 H4 V-4 H12 V4 H4 V12 H-4 V4 H-12 V-4 H-4 Z'],
 Scout:['Verdant compass','#214216','#a8df50','#ffedac','M-14 0 L-4 -3 0 -14 4 -3 14 0 4 3 0 14 -4 3 Z M-9 -9 L-7 -7 M9 -9 L7 -7 M9 9 L7 7 M-9 9 L-7 7'],
 brass:['Brass trim','#372619','#c49953','#ffecb9','']
}
export const frameOptions=[['auto','Match class'],...Object.entries(designs).map(([k,[name]])=>[k,k==='brass'?name:k+' · '+name]),['none','No border']]
export const framePref=v=>frameOptions.some(([key])=>key===v)?v:'auto'
export function frameKey(actor){
 const s=actor?.system,k=framePref(s?.tokenPrefs?.frame)
 if(k!=='auto')return k
 const name=typeof s?.calling==='string'?s.calling.trim().toLowerCase():''
 return actor?.type==='agent'?Object.keys(designs).find(k=>k.toLowerCase()===name)||'brass':'brass'
}
const plates=new Map()
export function framePlate(key){
 if(!Object.hasOwn(designs,key)||!globalThis.document?.createElement||!globalThis.Path2D)return
 if(plates.has(key))return plates.get(key)
 const [name,ink,enamel,foil,glyph]=designs[key],surface=document.createElement('canvas')
 surface.width=surface.height=512
 const g=surface.getContext('2d')
 if(!g)return
 g.scale(2,2)
 const metal=g.createLinearGradient(0,0,205,272)
 for(const [at,color] of [[0,foil],[.19,'#bd8b45'],[.33,foil],[.55,'#a0793c'],[.82,foil],[1,'#ac7637']])metal.addColorStop(at,color)
 function stroke(d,color,w){g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d))}
 function fill(d,color){g.fillStyle=color;g.fill(new Path2D(d))}
 function rail(inset,w,color){g.strokeStyle=color;g.lineWidth=w;g.strokeRect(inset,inset,256-inset*2,256-inset*2)}
 rail(6,12,'#100e0d')
 rail(6,9,ink)
 rail(2.5,2,metal)
 rail(6.5,3,enamel)
 rail(10,1.5,metal)
 // Layered stepped corner caps and a class-specific inlay, legible at table scale.
 const cut={Investigator:'M7 7 H27 L7 27 Z',Enforcer:'M7 7 H29 L20 16 H16 V20 L7 29 Z',
  Medium:'M7 7 H26 Q11 11 7 26 Z',Scholar:'M7 7 H26 V12 H12 V26 H7 Z',
  Physician:'M7 7 H14 V12 H19 V18 H12 V24 H7 Z',Scout:'M6 6 L28 10 15 15 10 28 Z'}
 for(let i=0;i<4;i++){
  g.save();g.translate(128,128);g.rotate(i*Math.PI/2);g.translate(-128,-128)
  const cap='M2 2 H52 L44 10 H31 V15 H22 V22 H15 V31 H10 V44 L2 52 Z'
  fill(cap,ink);stroke(cap,metal,2)
  fill(cut[key]||'M7 7 H21 L7 21 Z',enamel)
  stroke('M6 17 V6 H17',foil,2)
  fill('M123 6 L128 2 133 6 128 10 Z',foil)
  g.restore()
 }
 if(glyph){
  g.translate(128,232)
  const wings='M-60 16 H-42 L-32 8 H32 L42 16 H60 L53 22 H-53 Z'
  fill(wings,ink);stroke(wings,metal,2)
  stroke('M-40 16 H-21 M21 16 H40',enamel,3)
  const seal='M-22 -11 L-11 -22 H11 L22 -11 V11 L11 22 H-11 L-22 11 Z'
  fill(seal,ink);stroke(seal,'#130f0a',5);stroke(seal,metal,3)
  g.lineJoin='round';g.lineCap='round'
  stroke(glyph,foil,3)
 }
 const plate={name,surface}
 plates.set(key,plate)
 return plate
}
export function frameImage(key){
 const plate=framePlate(key)
 if(!plate)return ''
 return plate.url??=plate.surface.toDataURL('image/png')
}
