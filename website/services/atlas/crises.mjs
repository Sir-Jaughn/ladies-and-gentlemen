// The hazard is independent of urgency, delivery and the audible signal.
export const levels={
 watch:{label:'Watch',color:'#f4cd77',tone:'none',rank:2},
 warning:{label:'Warning',color:'#ffa063',tone:'bell',rank:3},
 red:{label:'Code Red',color:'#ff7167',tone:'siren',rank:4},
 clear:{label:'All clear',color:'#8eddbc',tone:'none',rank:1}
}
export const alarms={none:'Silent',bell:'Warning bell',horn:'Harbour horn',siren:'Air raid siren'}
export const durations={15:'15 minutes',60:'1 hour',360:'6 hours',1440:'24 hours',0:'Until cleared'}
export const radii={0:'Worldwide',25:'25 km',100:'100 km',300:'300 km',750:'750 km',1500:'1,500 km'}
export const families={
 'Earth & sea':{
  quake:['Earthquake','The branch reports a tremor. Mark damaged crossings on your chart and await the survey party.'],
  tsunami:['Tsunami','The tide gauge has gone off scale. Recall the waterfront detail and report to the hill station.'],
  volcano:['Volcanic eruption','Ash has reached the airfield. All flights are grounded pending a report from the observatory.'],
  slide:['Landslide','A hillside has buried the pass. Account for the mountain patrol and flag alternate routes.'],
  flood:['Flood','The river has crossed the quay. Move the archives upstairs and muster the launch crews.']
 },
 'Weather & fire':{
  storm:['Typhoon / hurricane','The pressure is falling fast. Suspend coastal departures and check in by wireless.'],
  tornado:['Tornado','A funnel was sighted near the rail depot. The station master is suspending service.'],
  blizzard:['Blizzard','The north road has disappeared under snow. Report overdue couriers to the branch.'],
  heat:['Extreme heat','The district office has suspended daytime patrols. Confirm water stocks at each outpost.'],
  fire:['Wildfire','A wall of smoke has cut off the forest road. Send the last position of each field team.']
 },
 'Public safety & infrastructure':{
  outbreak:['Disease outbreak','The infirmary reports a cluster of cases. All agents must check in with the branch physician.'],
  spill:['Chemical spill','A freight car has ruptured at the sidings. The station is closed. Route arrivals to the old depot.'],
  blackout:['Power failure','The grid is down. Switch to battery wireless and account for every night watchman.'],
  collision:['Transport disaster','A service has missed its destination. Send the passenger manifest and last confirmed sighting.'],
  breach:['Outpost breach','The duty officer has missed the countersign. Suspend entry and verify orders with headquarters.'],
  raid:['Air raid','Aircraft have crossed the perimeter. The branch has sounded the siren. Report to your assigned post.'],
  unrest:['Civil unrest','The square is closed. Redirect field teams and report separated members to the duty officer.']
 },
 'Unnatural events':{
  rift:['Dimensional rift','A second skyline is visible through the breach. Seal the perimeter. Do not answer calls from the other side.'],
  incursion:['Eldritch incursion','An unregistered presence has crossed the ward. Recall field agents and request a Medium.'],
  containment:['Containment failure','The vault seal is broken. Halt all transfers and verify the inventory with two witnesses.'],
  time:['Temporal distortion','The station clocks disagree. Log each transmission twice and await the branch time signal.'],
  signal:['Anomalous broadcast','A duplicate station is using our call sign. Disregard its instructions and verify dispatches by courier.']
 },
 'General':{custom:['General alert','All branches, acknowledge this dispatch and stand by for instructions.']}
}
export const hazards=Object.assign({},...Object.values(families))
const allowed=(table,k)=>typeof k==='string'&&Object.hasOwn(table,k)
export const crisis=d=>d.kind==='crisis'
export const globalAlert=d=>crisis(d)&&d.radius===0
export const revision=d=>d.id+'@'+d.updated_at
export const expires=d=>d.duration?Date.parse(d.updated_at)+d.duration*60000:Infinity
export const status=(d,now=Date.now())=>d.hidden?'Hidden':expires(d)<=now?'Expired':d.severity==='clear'?'All clear':'Live'
export const priority=(a,b)=>(levels[b.severity]?.rank||0)-(levels[a.severity]?.rank||0)||Date.parse(b.updated_at)-Date.parse(a.updated_at)
export function onAir(rows,now=Date.now()){
 return rows.filter(d=>!d.hidden&&expires(d)>now).sort(priority)
}
export const scope=d=>d.site?'Website + Atlas':d.band==='both'?'Both Atlas channels':d.band==='agents'?'Agents Channel':'Regular Channel'
export const properties=({severity,hazard,alarm,site,duration,radius})=>({severity,hazard,alarm,site,duration,radius})
export function validCrisis(d){
 return allowed(levels,d.severity)&&allowed(hazards,d.hazard)&&allowed(alarms,d.alarm)&&
  typeof d.site==='boolean'&&(!d.site||d.band==='both')&&
  Number.isInteger(d.duration)&&Object.hasOwn(durations,d.duration)&&Number.isInteger(d.radius)&&Object.hasOwn(radii,d.radius)&&
  (!globalAlert(d)||(d.lat===0&&d.lon===0))&&
  (d.severity!=='clear'||(d.alarm==='none'&&d.duration===15))
}
export function newAlert(red=false){
 return {kind:'crisis',band:'both',site:red,severity:red?'red':'warning',hazard:'custom',
  alarm:red?'siren':'bell',duration:60,radius:red?0:100,title:hazards.custom[0],text:hazards.custom[1],lat:'',lon:''}
}
export function standDown(d){
 return {...d,severity:'clear',alarm:'none',duration:15,text:'All clear. The alert for “'+d.title+'” has ended. Resume normal operations.'}
}
// Approximate distances on the Atlas equirectangular projection, including the date line.
export function perimeter(d,{x,y}){
 if(!crisis(d)||globalAlert(d)||d.severity==='clear')return []
 const ry=d.radius/(111.2*.3),rx=Math.min(600,ry/Math.max(.01,Math.cos(d.lat*Math.PI/180)))
 return [x,x-1200,x+1200].filter(cx=>cx+rx>=0&&cx-rx<=1200).map(cx=>({cx,cy:y,rx,ry}))
}
