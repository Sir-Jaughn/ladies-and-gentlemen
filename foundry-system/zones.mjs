// The agency's location register is independent of the operational status of an office.
// Pins give a point of reference. A regional pin never colors a national territory.
export const designations={
 safe:{
  title:'Safe Zones',label:'Safe Zone',
  description:'Ladies & Gentlemen sanctions Safe Zones as havens for everyone. Fae, other creatures, Agents and ordinary travelers all share the same protection.',
  detail:'Within a Safe Zone, you are safe from nearly every danger. Safe Zones are free of anomalies.'
 },
 unsafe:{
  title:'Unsafe Zones',label:'Unsafe Zone',
  description:'Site 51 in Nevada is an Unsafe Zone. The warning applies to the site alone.',
  detail:'No sanctuary is in force inside the perimeter. Check in with the US branch before crossing it.'
 },
 critical:{
  title:'Critical Zones',label:'Critical Zone',
  description:'Critical Zones are places where entities are present, from monsters to eldritch beings. Anomalies can occur there.',
  detail:'The designation warns you about the area. It does not identify which entity you will encounter.'
 }
}

export const zones=[
 {key:'elba',kind:'safe',name:'Elba',area:'Island · Italy',office:'IT',lon:10.3,lat:42.77,zoom:8,
  note:'The Fortress Monastery of Veyrus guards the island of Elba. The Vyer Priests hold the monastery.'},
 {key:'latvia',kind:'safe',name:'Latvia',area:'Country · Europe',office:'LV',territory:'LV',lon:24.85,lat:56.9,zoom:7,
  note:'The sanctuary covers all of Latvia, including the Riga branch.'},
 {key:'nepal',kind:'safe',name:'Nepal',area:'Country · Asia',office:'NP',territory:'NP',lon:84.1,lat:28.3,zoom:7,
  note:'All of Nepal is a Safe Zone, including the Kathmandu branch.'},
 {key:'alaska',kind:'safe',name:'Alaska',area:'Territory · United States',office:'US',territory:'AK',lon:-151,lat:64,zoom:3.6,
  note:'The US branch recognizes all of Alaska as a sanctuary. Its protection stops at the territorial boundary.'},
 {key:'madagascar',kind:'safe',name:'Madagascar',area:'Island · Africa',office:'MG',territory:'MG',lon:46.8,lat:-19.1,zoom:6,
  note:'The island and the Antananarivo branch welcome Agents, Fae and other travelers.'},
 {key:'greenland',kind:'safe',name:'Greenland',area:'Island · North America',office:'GL',territory:'GL',lon:-42,lat:72,zoom:3,
  note:'The sanctuary extends from the coastal settlements to the inland ice.'},
 {key:'site-51',kind:'unsafe',name:'Site 51',area:'Nevada · USA',office:'US',lon:-115.81,lat:37.24,zoom:8,
  note:'The US branch marks the perimeter on its field charts. This location is approximate.'},
 {key:'australia',kind:'critical',name:'Australia',area:'Continent · Oceania',office:'AU',territory:'AU',lon:134,lat:-25,zoom:2.3,
  note:'The designation covers Australia, including the area around the Sydney branch.'},
 {key:'antarctica',kind:'critical',name:'Antarctica',area:'Continent · South polar region',office:'AQ',territory:'AQ',lon:35,lat:-75,zoom:1,
  note:'The designation covers the Antarctic continent. The agency office is on Ross Island.'},
 {key:'central-russia',kind:'critical',name:'Central Russia',area:'Region · Russia',office:'RU',lon:91,lat:62,zoom:2.8,
  note:'The warning applies to the central part of Russia. The pin shows an approximate location within the region.'},
 {key:'amazon',kind:'critical',name:'The Amazon',area:'Region · South America',office:'BR',lon:-63,lat:-4,zoom:3,
  note:'The warning follows the Amazon region across national borders. The pin marks a point within the region.'}
].map(z=>({...z,x:(z.lon+180)*10/3,y:(84-z.lat)*10/3}))

export const zoneByKey=key=>zones.find(z=>z.key===key)
export const zoneByTerritory=code=>zones.find(z=>z.territory&&z.territory===code)
export const zonesOf=kind=>zones.filter(z=>z.kind===kind)
export const elba=zoneByKey('elba')
export const zoneSearch=z=>[z.name,z.area,designations[z.kind].title,z.note].join(' ')
export const zoneText=kind=>designations[kind].description+' '+designations[kind].detail
