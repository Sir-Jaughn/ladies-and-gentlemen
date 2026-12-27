import {timetables} from '../../../foundry-system/wire.mjs'
import {unwrap} from '../../../foundry-system/living.mjs'
import {project} from '../../../foundry-system/sky.mjs'

// Each service starts on its familiar run, then gets new orders at each stop.
// Water routes are reversible offshore corridors. Never join two random ports
// with a straight line — even the short runs need to keep clear of headlands.
const sea={
 agents:[['Yokohama','Honolulu'],['New York','Bermuda'],['Cebu','Guam'],['Cape Town','Toliara'],['Reykjavík','Liverpool'],['Lyttelton','Ross Sea']],
 regular:[['New York','Liverpool'],['Recife','Dakar'],['Cape Town','Fremantle'],['Bombay','Mombasa'],['Colombo','Singapore'],['Yokohama','Honolulu'],['San Francisco','Valparaíso'],['Manila','Hong Kong'],['Sydney','Wellington'],['Honolulu','San Francisco']]
}
const rail=[['Paris','Berlin'],['Moscow','Irkutsk'],['Chicago','New York']]
const air={
 agents:[
  ['London','Riga','Oslo','Prague','Warsaw','Paris'],['Reykjavík','Nuuk','Halifax','Belfast','Oslo'],
  ['Cairo','Fezzan','Dakar','Khartoum','Athens'],['Omsk','Yenisei','Irkutsk','Tashkent','Ulaanbaatar'],
  ['Cebu','Manila','Hong Kong','Taipei','Singapore','Bangkok'],['Wake patrol','Midway patrol','Honolulu','Guam','Tokyo'],
  ['Rio','Amazon patrol','Lima','Quito','Recife','Buenos Aires']
 ],
 regular:[
  ['San Francisco','New York','Chicago','Havana','Mexico City','Vancouver'],['London','Cairo','Athens','Rome','Lisbon'],
  ['Paris','Moscow','Berlin','Riga','Stockholm'],['Cairo','Nairobi','Khartoum','Cape Town','Zanzibar'],
  ['Karachi','Bangkok','Delhi','Colombo','Singapore'],['Tokyo','Cebu','Taipei','Manila','Shanghai'],
  ['Singapore','Darwin','Sydney','Batavia','Port Moresby'],['Buenos Aires','Rio','Lima','Santiago','Recife'],
  ['Lisbon','Dakar','Casablanca','Algiers','Madrid'],['Wake patrol','Midway patrol','Honolulu','Anchorage','Vancouver']
 ]
}
const fields={
 London:[-.13,51.5],Riga:[24.1,56.95],Oslo:[10.75,59.9],Prague:[14.4,50.1],Warsaw:[21,52.2],Paris:[2.35,48.86],
 Reykjavík:[-22,64],Nuuk:[-51.72,64.18],Halifax:[-63.6,44.65],Belfast:[-5.93,54.6],Cairo:[31.24,30],Fezzan:[14.43,27.04],
 Dakar:[-17.5,14.7],Khartoum:[32.5,15.6],Athens:[23.7,38],Omsk:[73.4,55],Yenisei:[91,62],Irkutsk:[104,52.3],
 Tashkent:[69.3,41.3],Ulaanbaatar:[106.9,47.9],Cebu:[123.9,10.3],Manila:[120.98,14.6],'Hong Kong':[114.18,22.28],
 Taipei:[121.56,25.04],Singapore:[103.85,1.29],Bangkok:[100.5,13.75],'Wake patrol':[166.6,19.3],'Midway patrol':[-177.4,28.2],
 Honolulu:[-157.9,21.3],Guam:[144.8,13.5],Tokyo:[139.75,35.68],Rio:[-43.2,-22.9],'Amazon patrol':[-63,-4],
 Lima:[-77,-12],Quito:[-78.5,-.18],Recife:[-34.86,-8],'Buenos Aires':[-58.4,-34.6],'San Francisco':[-122.4,37.8],
 'New York':[-74,40.7],Chicago:[-87.6,41.9],Havana:[-82.4,23.1],'Mexico City':[-99.1,19.4],Vancouver:[-123.1,49.3],
 Rome:[12.5,41.9],Lisbon:[-9.14,38.72],Moscow:[37.62,55.75],Berlin:[13.4,52.5],Stockholm:[18.1,59.3],
 Nairobi:[36.82,-1.29],'Cape Town':[18.4,-33.9],Zanzibar:[39.2,-6.16],Karachi:[67,24.86],Delhi:[77.2,28.6],
 Colombo:[79.8,6.9],Shanghai:[121.47,31.23],Darwin:[130.84,-12.46],Sydney:[151.21,-33.9],Batavia:[106.8,-6.2],
 'Port Moresby':[147.2,-9.47],Santiago:[-70.67,-33.45],Casablanca:[-7.6,33.57],Algiers:[3,36.75],Madrid:[-3.7,40.4],Anchorage:[-149.9,61.2]
}
const ports={
 'Port of Spain':[-61.61,10.56],Horta:[-28.6,38.5],Suva:[178.4,-18.2],Zanzibar:[39.1,-6.16],
 Shanghai:[122.15,31.23],Naha:[127.6,26.19],Colón:[-79.93,9.45],Balboa:[-79.52,8.9],
 Seward:[-149.4,59.78],'Macquarie Island':[158.9,-54.5],Lisbon:[-9.55,38.62],
 Manila:[120.81,14.46],'Hong Kong':[114.25,22.14],Recife:[-34.79,-8]
}
const lanes=new Map()
function connect(from,to,points){
 for(const [a,b,path] of [[from,to,points],[to,from,[...points].reverse()]]){
  if(!lanes.has(a))lanes.set(a,new Map())
  lanes.get(a).set(b,path)
 }
}
for(const [channel,pairs] of Object.entries(sea)){
 pairs.forEach(([from,to],i)=>{
  const points=timetables[channel].sea[i][1]
  ports[from]??=points[0]
  ports[to]??=points.at(-1)
  connect(from,to,[ports[from],...points.slice(1,-1),ports[to]])
 })
}
function lane(a,b,...via){connect(a,b,[ports[a],...via,ports[b]])}
lane('Honolulu','Guam',[-161,19],[-178,16],[164,15],[145,12.9],[144.5,13.1])
lane('Yokohama','Guam',[140.3,34],[144,29],[147,20],[147,15],[144.4,14.4])
lane('Guam','Naha',[144.3,14],[137,19],[128,25.6],[127.4,25.9])
lane('Naha','Hong Kong',[126,26],[121.8,26],[119,24],[115,21.8])
lane('Naha','Shanghai',[125,27],[123,30])
lane('Yokohama','Naha',[140,34.2],[137,32],[132,29],[127.9,25.7],[127.3,26])
lane('Shanghai','Hong Kong',[123,30],[122,28],[119,24],[115,21.8])
lane('Manila','Singapore',[120.44,14.24],[119.8,14],[119,13],[115,10],[110,6],[105,1.5],[104.24,1.21])
lane('Hong Kong','Singapore',[114,21.7],[112,15],[110,8],[105,3.5],[104.24,1.21])
const surigao=[[123.71,9.76],[123.7,9.45],[124.24,9.17],[125.32,9.92],[125.55,10.58],[126.6,10.7]]
lane('Cebu','Naha',...surigao,[130,17],[127.3,25.8])
lane('Cebu','Guam',...surigao,[132,12])
lane('Honolulu','Suva',[-163,12],[-174,-4],[-178,-17.3],[179,-19.5],[178.3,-18.7])
lane('Suva','Wellington',[179.2,-19.4],[178,-23],[176,-32],[179,-37],[178,-41],[175,-42])
lane('Lyttelton','Wellington',[174.4,-43],[175,-42])
lane('Lyttelton','Sydney',[174.7,-43],[175,-42],[174.62,-41.47],[174.48,-40.9],[173.3,-40.04],[163,-40],[155,-35])
lane('Ross Sea','Macquarie Island',[175,-72],[174,-62])
lane('Macquarie Island','Sydney',[157,-47],[156,-39])
lane('Sydney','Fremantle',[154,-37],[151,-44],[141,-46],[119,-39],[114,-35],[115,-33])
lane('Fremantle','Colombo',[105,-24],[90,-7],[79.8,5.8])
lane('Colombo','Bombay',[79,5.5],[74,9],[72,16])
lane('Colombo','Zanzibar',[79.7,5.7],[69,2],[56,-4],[42,-7],[39.3,-6.7])
lane('Mombasa','Zanzibar',[40,-4.5],[39.2,-5.7])
lane('Toliara','Zanzibar',[42,-20],[42,-13],[42,-8],[39.3,-6.7])
lane('Cape Town','Recife',[12,-33],[-4,-25],[-24,-13])
lane('Dakar','Lisbon',[-19,17],[-19,29],[-12,35])
lane('Lisbon','Liverpool',[-10,41],[-12,49],[-9,50],[-6.1,51.8],[-5.2,53.6])
lane('Reykjavík','Horta',[-25,61],[-31,50],[-29.5,38.6],[-29,38.3],[-28.6,38.3])
lane('Horta','Lisbon',[-28.6,38.2],[-24,38],[-14,38])
lane('Bermuda','Horta',[-56,35],[-40,38])
lane('Bermuda','Port of Spain',[-60,24],[-58,15],[-60,12],[-61.8,11],[-61.8,10.66])
lane('Port of Spain','Recife',[-61.8,10.66],[-61.8,11],[-59,12],[-49,5],[-39,0],[-34,-5])
lane('Port of Spain','Colón',[-62,11.5],[-71,14],[-77,12],[-80,10])
lane('Colón','Balboa',[-79.92,9.23],[-79.66,9.11])
lane('Balboa','Valparaíso',[-79.5,7],[-83,1],[-87,-14],[-82,-24])
lane('Balboa','San Francisco',[-79.5,7],[-84,5],[-98,12],[-116,19],[-126,33])
lane('San Francisco','Seward',[-124,37.8],[-126,41],[-138,51],[-147,57],[-149,59])
lane('Seward','Yokohama',[-149,59],[-149,56],[-165,50],[174,45],[153,39],[141,34],[140.15,34.3])

const shipNames=['Caledonia','Mar Azul','Endeavour','Kaveri','Straits Mail','Kōyō Maru','Estrella','Sampaguita','Southern Cross','Pacific Mail']
const flightNames=['Continental 12','Imperial 05','Air Post 14','Nile 07','Monsoon 08','Orient 21','Southern 17','Condor 04','Atlantic 02','Weather 09']
const choose=(options,rng)=>options[Math.floor(rng()*options.length)]
const start=(type,id,index)=>type==='sea'?sea[id][index]:type==='rail'?rail[index]:air[id][index]

function plan(type,from,to,index,rng){
 let points=type==='air'?[fields[from],fields[to]]:type==='sea'?lanes.get(from).get(to):timetables.regular.rail[index][1]
 if(type==='rail'&&from!==rail[index][0])points=[...points].reverse()
 let path=unwrap(points).map(p=>project(...p))
 if(type==='air'){
  const [a,b]=path
  const lift=Math.min(65,Math.hypot(a.x-b.x,a.y-b.y)*(.16+.28*rng()),Math.min(a.y,b.y)-5)
  path=Array.from({length:37},(_,i)=>{
   const t=i/36
   return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t-4*lift*t*(1-t)}
  })
 }
 let distance=0
 for(const [i,p] of path.entries()){
  if(i)distance+=Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y)
  p.at=distance
 }
 const wrap=path.some(p=>p.x<0)?1200:path.some(p=>p.x>1200)?-1200:0
 const duration=(type==='air'?11000+distance*44:19500+distance*92)*(.85+rng()*.3)
 return {path,distance,wrap,from,to,duration,layover:1600+Math.round(rng()*3200)}
}
export function createFleet(channel,rng=Math.random){
 const fleet=[]
 for(const type of ['sea','air','rail']){
  timetables[channel][type].forEach(([service],index)=>{
   const [from,to]=start(type,channel,index)
   const leg=plan(type,from,to,index,rng)
   const name=channel==='agents'||type==='rail'?service.split(' · ')[0]:(type==='sea'?shipNames:flightNames)[index]
   const unit={name,type,service,leg,start:-(.05+.86*rng())*leg.duration,turn:0}
   unit.advance=now=>{
    while(now-unit.start>=unit.leg.duration+unit.leg.layover){
     const {from,to,duration,layover}=unit.leg
     const choices=type==='sea'?[...lanes.get(to).keys()]:start(type,channel,index)
     const onward=choices.filter(place=>place!==from&&place!==to)
     const next=choose(onward.length?onward:[from],rng)
     unit.start+=duration+layover
     unit.leg=plan(type,to,next,index,rng)
     unit.turn++
    }
    const {path,distance,duration}=unit.leg
    const fraction=Math.min(1,(now-unit.start)/duration),at=distance*fraction
    let i=1
    while(i<path.length-1&&path[i].at<at)i++
    const a=path[i-1],b=path[i],u=(at-a.at)/(b.at-a.at||1)
    const x=a.x+u*(b.x-a.x),y=a.y+u*(b.y-a.y)
    unit.position={x:(x+1200)%1200,y,stopped:fraction===1}
    return {x,y,angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,fraction}
   }
   fleet.push(unit)
  })
 }
 return fleet
}
