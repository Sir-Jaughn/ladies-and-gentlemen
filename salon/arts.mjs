// Draw in token radii, in the local coordinate system of the recipient.
// X and Y point back to the caster. No document, asset or network dependencies.
export const schools=["Shadow","Vampire","Priest","Gunslinger"];
const magic="icons/magic/",bats="icons/creatures/mammals/",gun="icons/weapons/guns/";
export const arts={
  step:["Shadow step","invisible","#ba9fff","Shadow",1450,"A wisp follows the path from caster to target. Move the token separately."],
  chains:["Umbral chains",magic+"control/debuff-chains-purple.webp","#b39bff","Shadow",2260,"Spectral links close around the target and lock."],
  veil:["Night veil",magic+"air/fog-gas-smoke-purple.webp","#9488ee","Shadow",2400,"A mantle of smoke curls up around the target."],
  lance:["Void lance",magic+"unholy/orb-glowing-purple.webp","#be8bff","Shadow",1250,"An obsidian spear pierces a ring of violet light."],
  gate:["Eclipse gate","eye","#aa91ff","Shadow",2500,"Two silver crescents part over a dark portal."],
  siphon:["Crimson siphon","blood","#ff465b","Vampire",2150,"Blood-red threads travel from the target back to the caster."],
  flock:["Bat swarm",bats+"bat-movement-flying-purple.webp","#df7196","Vampire",2100,"A flock spirals from the caster around the target."],
  fangs:["Fang strike",magic+"death/mouth-bite-fangs-vampire.webp","#ff6e70","Vampire",1380,"Two ivory fangs snap shut over the target."],
  rose:["Blood rose",magic+"unholy/orb-droplet-pink.webp","#ff3b65","Vampire",2250,"A crimson rose unfolds and scatters its petals."],
  mist:["Sanguine mist",magic+"air/fog-gas-smoke-dense-pink.webp","#e34e6f","Vampire",2400,"Scarlet vapour conceals the token for a moment."],
  grace:["Consecration",magic+"holy/barrier-shield-winged-cross.webp","#ffda7a","Priest",2400,"A gilded cross descends through a pool of light."],
  seraph:["Seraph wings",magic+"holy/angel-wings-gray.webp","#fff0b5","Priest",2350,"Two feathered wings open behind a gold halo."],
  absolve:["Absolution","heal","#8fefce","Priest",2100,"Restorative rings rise with mint-green embers."],
  exorcise:["Exorcism","holy-shield","#ffe699","Priest",2450,"A holy seal drives shards of darkness away."],
  judgement:["Judgement",magic+"light/beam-horizon-strike-yellow.webp","#ffd876","Priest",1860,"Three shafts of light strike in sequence."],
  quickdraw:["Quick draw",gun+"gun-pistol-brass.webp","#ffc272","Gunslinger",970,"A muzzle flare, tracer and falling brass casing."],
  volley:["Fan the hammer",gun+"gun-pistol-brown.webp","#ffac62","Gunslinger",1620,"Six staggered shots with slight recoil."],
  ricochet:["Ricochet",magic+"light/beam-deflect-path-yellow.webp","#8bdcfd","Gunslinger",1420,"A blue tracer changes direction twice on its way in."],
  deadeye:["Deadeye","target","#f6c779","Gunslinger",2030,"The sights converge before one precise shot."],
  scatter:["Scattershot",gun+"gun-double-barrel.webp","#ffae67","Gunslinger",1170,"A cone of pellets disperses into a cloud of smoke."],
  bloodmoon:["Blood moon",bats+"bat-giant-tattered-purple.webp","#ff5561","Director",3600,"A crimson moon and a flight of bats fill the scene."],
  requiem:["Blackwood requiem","sun","#ffdf89","Director",3800,"The agency clock runs backwards across the scene."]
};
const {PI,cos,sin,abs,max,min,pow}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x)),ease=x=>1-pow(1-clamp(x),3), smooth=x=>clamp(x)**2*(3-2*clamp(x));
const ivory="#fff4d3",ink="#0c0819";
export function renderArt(g,key,p,x,y,alpha){
  const [, ,tone,school]=arts[key];
  const base=alpha*min(1,p*12,(1-p)*6);
  const size=clamp(p*7)*clamp((1-p)*5);
  const paint=(a=1)=>{g.globalAlpha=base*clamp(a)};
  function at(x,y,angle,f){
    g.save();g.translate(x,y);g.rotate(angle);f();g.restore();
  }
  function outline(col=tone,w=.027,a=1){
    paint(a);g.lineWidth=w;g.strokeStyle=col;g.stroke();
  }
  function fill(col,a=1){
    paint(a);g.fillStyle=col;g.fill();
  }
  function poly(points,col,a=1,w=0){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    if(w)outline(col,w,a);else{g.closePath();fill(col,a);}
  }
  const line=(x0,y0,x1,y1,col,w=.02,a=1)=>poly([[x0,y0],[x1,y1]],col,a,w);
  function dot(x,y,r,col,a=1){
    if(r<=0)return;
    g.beginPath();g.arc(x,y,r,0,TAU);fill(col,a);
  }
  function arc(r,col=tone,w=.022,a=1,start=0,length=TAU,sy=1){
    if(r<=0)return;
    g.beginPath();g.ellipse(0,0,r,r*sy,0,start,start+length);outline(col,w,a);
  }
  function glow(x,y,r,col,a=1){
    if(r<=.001)return;
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(.48,col+"68");grad.addColorStop(1,col+"00");
    paint(a);g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(x,y,r,a=1){
    if(r<=0)return;
    glow(x,y,r*1.7,tone,.72*a);
    poly([[x-r,y],[x-r*.14,y-r*.12],[x,y-r*1.3],[x+r*.14,y-r*.12],[x+r,y],[x+r*.14,y+r*.12],[x,y+r*1.3],[x-r*.14,y+r*.12]],ivory,a);
  }
  function sparks(x,y,q,num=16,spread=1){
    if(q<=0||q>=1)return;
    for(let i=0;i<num;i++){
      const angle=i*2.399+q*.2,r=(.23+(i*7%13)*.081)*spread*ease(q);
      const dx=cos(angle)*r,dy=sin(angle)*r;
      line(x+dx*.74,y+dy*.74+q*q*.28,x+dx,y+dy+q*q*.28,i%3?tone:ivory,.009+.016*(1-q),1-q);
    }
  }
  function rune(r,turn,count=16){
    arc(r);arc(r-.09,ivory,.012,.77);
    for(let i=0;i<count;i++)at(0,0,i*TAU/count+turn,()=>{
      line(0,-r,0,-r+(i%2?.06:.18),ivory,.016,.94);
      if(i%4===0)poly([[0,-r-.12],[.046,-r+.02],[0,-r+.16],[-.046,-r+.02]],tone);
    });
  }
  function cross(r,a=1){
    line(0,-r*.88,0,r,tone,.18*r,a);line(-r*.6,-r*.28,r*.6,-r*.28,tone,.18*r,a);
    line(0,-r*.88,0,r,ivory,.057*r,a);line(-r*.6,-r*.28,r*.6,-r*.28,ivory,.057*r,a);
    for(const [i,j] of [[0,-.88],[0,1],[-.6,-.28],[.6,-.28]])star(i*r,j*r,.13*r,a);
  }
  function bat(x,y,i,s){
    at(x,y,.3*sin(i+p*9),()=>{
      g.scale(s,s);const flap=sin(p*45+i)*.67;
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        g.beginPath();g.moveTo(0,.1);g.quadraticCurveTo(.22,-.52,.95,flap-.24);
        g.quadraticCurveTo(.67,flap+.02,.77,flap+.35);
        g.quadraticCurveTo(.43,flap*.45+.02,.49,.42);
        g.quadraticCurveTo(.26,.18,0,.5);fill(ink);outline(tone,.042,.77);g.restore();
      }
      dot(0,-.04,.155,ink);
      poly([[-.14,-.11],[-.08,-.37],[0,-.16],[.11,-.37],[.15,.02]],ink);
    });
  }
  function mist(red){
    for(let i=0;i<30;i++){
      const t=(i*.618+p*1.36)%1,a=i*4.71+p*4*(i%2?1:-1);
      glow(cos(a)*(.96-.4*t),.9-1.9*t+.2*sin(a),.42+.64*t,i%4?red?"#660421":ink:tone,sin(t*PI)*.8);
    }
    for(let i=0;i<8;i++){
      const t=(i/8+p)%1;
      at(0,1-2*t,p*(i%2?.15:-.15),()=>arc(.95-.25*t,tone,.017,sin(t*PI),p*9+i*4,PI*.92,.42));
    }
  }
  // A target-less shot enters from the left edge of the token.
  if(Math.hypot(x,y)<.1){x=-2.7;y=.48;}
  const dist=Math.hypot(x,y),theta=Math.atan2(-y,-x);
  const route=(u,h=0)=>[x*(1-u)-sin(theta)*h,y*(1-u)+cos(theta)*h];
  g.lineCap="round";g.lineJoin="round";g.shadowBlur=0;
  if(key==="bloodmoon"||key==="requiem"){
    paint(.38*size);g.fillStyle=ink;g.fillRect(-9,-5,18,10);
    if(key==="bloodmoon"){
      glow(0,0,1.33,tone,.67);dot(0,0,.74,"#8c1729");arc(.74,tone,.011);
      g.save();g.beginPath();g.arc(0,0,.74,0,TAU);g.clip();
      for(let i=0;i<38;i++)dot(.68*sin(i*18),.67*cos(i*17),.025+.009*(i%12),ink,.1);
      dot(-1.42+2*p,.08,.74,ink,.95);g.restore();
      for(let i=0;i<17;i++)bat(-3+p*5.1+(i%6)*.29,.79*sin(4*p+i*2.1),i,.045+.019*(i%5));
    }else{
      dot(0,0,.99,"#0b1c1c",.74);rune(.94,-p*TAU,60);arc(.66);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        at(0,0,a,()=>poly([[0,-.82],[.024,-.73],[0,-.68],[-.024,-.73]],ivory));
      }
      for(const [turn,r] of [[-p*TAU*2,.84],[-p*PI/3-.34,.51]])at(0,0,turn,()=>{
        poly([[0,-r],[-.048,-.32],[0,.11],[.048,-.32]],tone);
        line(0,-r,0,-.04,ivory,.014);
      });
      star(0,0,.13);
    }return;
  }
  if(school==="Gunslinger"){
    const firing=key==="volley"?6:1;
    if(key==="deadeye"){
      const r=1.52-ease(p*1.72)*.97,alpha=clamp(4-p*5);
      arc(r,tone,.026,alpha);arc(r+.09,ivory,.013,alpha*.6);
      for(let i=0;i<4;i++)at(0,0,i*PI/2+p*.38,()=>{
        line(0,-r-.23,0,-r+.26,tone,.045,alpha);
        for(let j=1;j<5;j++)line(.05*j,-r-.038,.05*j,-r+.04,ivory,.014,alpha*.67);
      });
      dot(0,0,.04,ivory,alpha);glow(0,0,.24,tone,.77*alpha);
    }
    for(let i=0;i<firing;i++){
      const q=key==="volley"?(p-i*.124)*2.68:key==="deadeye"?(p-.56)*2.35:p;
      if(q<=0||q>=1)continue;
      const recoil=sin(i*7)*.38,flash=clamp(1-q*3.6);
      at(x,y,theta,()=>{
        glow(.1,recoil,.61,tone,flash*.9);
        poly([[0,recoil],[.46,recoil-.18],[.3,recoil-.04],[.85,recoil],[.27,recoil+.06],[.41,recoil+.15]],ivory,flash);
        const side=i%2?1:-1;
        at(-q*.7,side*q+q*q*.3,i+q*11,()=>{
          line(-.08,0,.08,0,"#dca05c",.065,1-q);line(-.08,-.024,.05,-.024,ivory,.015,1-q);
        });
      });
      const pellet=key==="scatter"?9:1;
      const path=key==="ricochet"?[[x,y],route(.33,-.85),route(.73,.71),[0,0]]:null;
      for(let j=0;j<pellet;j++){
        const impact=pellet===1?recoil*.48:(j-4)*.173;
        const f=q*(path?1.38:2.24)-j*.014;
        const parts=path?3:1;
        for(let k=0;k<parts;k++){
          const pt=path?path[k]:[x,y+recoil],end=path?path[k+1]:[.11*sin(j*31),impact];
          const t=f*parts-k;
          if(t<=0)continue;
          const segment=a=>[pt[0]+(end[0]-pt[0])*clamp(a),pt[1]+(end[1]-pt[1])*clamp(a)];
          const z=segment(t),start=segment(t-.55);
          if(t<1.55){
            line(...start,...z,tone,pellet===1?.067:.02,.73);
            line(...start,...z,ivory,pellet===1?.019:.011);
            glow(...z,.16,ivory,.85);
          }
          const b=(t-1)*(path?.88:1.07);
          if(b>0){
            star(...end,.33*clamp(1-4*b)/Math.sqrt(pellet));
            sparks(...end,b,pellet===1?13:4,pellet===1?.85:.42);
          }
        }
      }
      if(firing===1)for(let j=0;j<7;j++)glow(x+sin(7*j)*q*.55,y-q*.63+.12*cos(j),.18+.32*q,"#cebda7",.08*sin(PI*q));
    }return;
  }
  if(key==="veil"||key==="mist"){mist(key==="mist");return;}
  if(key==="step"){
    const f=smooth(p*1.28);
    for(let i=0;i<16;i++){
      const a=clamp(f-i*.029),[u,v]=route(a,-.54*sin(a*PI)+.14*sin(a*14+i));
      glow(u,v,.55-i*.015,i%3?ink:tone,1-i/16);
      if(!(i%4))at(u,v,theta,()=>arc(.29,tone,.023,1-i/16,PI/2,PI,.87));
    }
    for(const [u,v,f] of [[x,y,clamp(1-p*2)],[0,0,smooth((p-.36)*2.9)]])
      at(u,v,0,()=>{arc(f,tone,.038,f,0,TAU,.52);arc(f*.76,ivory,.015,f,0,TAU,.52);});
    return;
  }
  if(key==="chains"){
    for(let j=0;j<3;j++)at(0,0,j*TAU/3+.15*sin(p*6),()=>{
      const end=.28+1.66*(1-ease((p-j*.062)*2.9));
      for(let i=0;i<8;i++)at(end+i*.204,0,0,()=>{
        arc(.139,ink,.064,1,0,TAU,i%2?.18:.58);arc(.139,tone,.029,1,0,TAU,i%2?.18:.58);
      });
    });
    if(p>.32){
      const q=ease((p-.32)*6);dot(0,0,.39*q,ink);arc(.4*q);arc(.34*q,ivory,.013);
      dot(0,-.06,.081*q,tone);poly([[-.028,-.08],[-.075,.17],[.075,.17],[.028,-.08]],tone,q);
    }return;
  }
  if(key==="lance"){
    const f=smooth(p*1.64);
    at(...route(f),theta,()=>{
      const l=min(2,dist*.6);
      glow(0,0,.69,tone,.7);
      poly([[-l,0],[-.29,-.17],[.27,0],[-.29,.17]],ink);line(-l,0,.27,0,tone,.048);
      line(-.29,-.17,.27,0,ivory);line(-.29,.17,.27,0,tone);
    });
    if(p>.42){const q=ease((p-.42)*2);at(0,0,theta+PI/2,()=>arc(q*1.26,tone,.034,.9,0,TAU,.4));sparks(0,0,p*2-1);}
    return;
  }
  if(key==="gate"){
    const q=sin(PI*p)**.66;
    g.scale(.75*q+.014,1.18);glow(0,0,1.45,tone,.8);dot(0,0,1,ink);rune(1,p*3);
    for(let i=0;i<2;i++)at(0,0,i*PI+p*2,()=>{
      g.beginPath();g.moveTo(0,-.77);g.bezierCurveTo(-1.08,-.66,-.85,.77,.02,.75);g.bezierCurveTo(-.55,.43,-.53,-.42,0,-.77);fill(tone,.88);
    });star(0,0,.23);return;
  }
  if(key==="siphon"){
    for(let i=0;i<3;i++){
      const track=t=>route(1-t,sin(t*PI)*(.55*sin(i*TAU/3+6*t+p*8)+.17));
      poly(Array.from({length:35},(_,j)=>track(j/34)),tone,.51,.019);
      for(let j=0;j<4;j++){
        const t=(j/4+i*.22+p*1.6)%1,pt=track(t);
        glow(...pt,.239,tone,.75);dot(...pt,.047,ivory);
      }
    }
    at(x,y,0,()=>arc(.5+(p*3%1)*.54,tone,.026,1-(p*3%1)));return;
  }
  if(key==="flock"){
    for(let i=0;i<15;i++){
      const t=clamp((p-i*.018)*1.48),a=i*4.1+p*9,r=.27+sin(t*PI)*(.54+i%3*.14);
      const [u,v]=route(smooth(t));
      if(t>0&&t<1)bat(u+cos(a)*r,v+sin(a)*r,i,(.142+.037*(i%5))*sin(PI*t)**.33);
    }return;
  }
  if(key==="fangs"){
    const q=ease(p*2.85)-smooth((p-.57)*2.8),d=.64*(1-q);
    glow(0,0,1.24,tone,.38);
    for(const s of [-1,1])for(const dir of [-1,1]){
      const u=s*(dir>0?.53:.36);
      at(u,dir*(d+.55),dir>0?PI:0,()=>{
        g.beginPath();g.moveTo(-.19,0);g.quadraticCurveTo(-.16,.56,.09,.85);
        g.quadraticCurveTo(.06,.38,.2,0);g.closePath();fill(ivory,.96);outline(tone);
      });
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const q=clamp((p-.31-i*.045)*2.1);
      if(q)dot(.44*s+.07*sin(i*7),q*q*(.8+i*.16),.092*(1-q),tone);
    }return;
  }
  if(key==="rose"){
    for(let i=25;i>=0;i--){
      const t=ease((p-.008*i)*3.35),a=i*2.399+p*.48,r=(.16+i*.039)*t;
      at(0,0,a,()=>{
        g.translate(smooth((p-.7)*3.34)*(i%4)*.42,0);
        g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.32*r,-.66*r,1.08*r,-.58*r,r,0);
        g.bezierCurveTo(r,.45*r,.34*r,.52*r,0,0);
        fill(i%2?"#7d0d30":"#ad1743",.86);outline(tone,.022);
      });
    }star(0,0,.19);return;
  }
  if(key==="seraph"){
    const q=ease(p*3.5);
    for(const side of [-1,1])for(let i=0;i<13;i++){
      const a=-1.23+(.58+i*.099)*q+.08*sin(p*7);
      const len=(1.82-i*.069)*(.73+.18*q);
      at(side*.27,.22,a*side,()=>{
        g.scale(side,1);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.47,-.4,len,-.1);
        g.quadraticCurveTo(.39,.16,0,0);fill(ivory,.86);outline("#d9a84e",.016);
        line(.1,0,len*.93,-.11,"#bf913f",.009,.7);
      });
    }
    at(0,-.98+.08*sin(p*6),0,()=>{arc(.42,tone,.056,1,0,TAU,.23);star(-.4,0,.12);});return;
  }
  if(key==="grace"||key==="exorcise"){
    const q=ease(p*3);
    glow(0,0,1.54,tone,.48);
    if(key==="grace"){
      for(let i=-3;i<=3;i++)line(i*.28,-2.8,i*.19,.82,tone,.12,.08+.08*sin(p*12+i));
      at(0,.81,0,()=>arc(1.23*q,tone,.035,.98,0,TAU,.28));
    }else{
      rune(1.16*q,p*2);
      for(let i=0;i<17;i++)at(0,0,i*2.39-p,()=>{
        const h=(.22+i%3*.065)+smooth((p-.32)*2.25)*1.25;
        poly([[h,-.08],[h+.32,0],[h-.11,.11]],ink,clamp(1.55-p*1.6));
      });
    }
    at(0,key==="grace"?-1.86*(1-q):0,0,()=>cross(.82*q));return;
  }
  if(key==="absolve"){
    for(let i=0;i<3;i++){
      const t=(p*1.29+i/3)%1;
      at(0,1-2*t,0,()=>arc(.84+t*.21,tone,.044,sin(t*PI),0,TAU,.32));
    }
    for(let i=0;i<20;i++){
      const t=(i*.618+p)%1;
      star(sin(i*4.87)*1.04,1.23-2.52*t,.12*sin(PI*t));
    }return;
  }
  if(key==="judgement"){
    for(let i=-1;i<=1;i++){
      const t=clamp(p*1.52-(i+1)*.21),u=i*.5,h=.49-(1-smooth(t*3))*3.45;
      if(t>0&&t<1){
        const col=1-t;line(u+.43,-3,u,h,tone,.32,col*.28);line(u+.43,-3,u,h,ivory,.068,col);
        star(u,h,col*.38);sparks(u,.49,(t-.28)*1.42,11,.86);
      }
    }
    at(0,.53,0,()=>arc(1.34*ease(p*2),tone,.033,1,0,TAU,.36));
  }
}
