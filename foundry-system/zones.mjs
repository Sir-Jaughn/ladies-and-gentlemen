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
  description:'Unsafe Zones have confirmed anomalous activity. In Nevada only Site 51 carries this warning.',
  detail:'Arrange a return signal with the nearest office. Travel in pairs and withdraw if either clock loses time.'
 },
 critical:{
  title:'Critical Zones',label:'Critical Zone',
  description:'Critical Zones are places where entities are present, from monsters to eldritch beings. Anomalies can occur there.',
  detail:'The designation warns you about the area. It does not identify which entity you will encounter.'
 },
 monitored:{title:'Monitored Zones',label:'Monitored Zone',description:'A local watch logs unusual reports on a routine schedule.',detail:'Leave an itinerary. Forward observations without disturbing the site.'},
 unknown:{title:'Unknown Zones',label:'Unknown Zone',description:'There is too little evidence to assign a threat level.',detail:'Observe at a distance. Two independent reports are needed to revise a designation.'},
 restricted:{title:'Restricted Zones',label:'Restricted Zone',description:'Access to sealed installations requires a signed warrant.',detail:'Leave equipment at the outer desk. A custodian must escort every visitor.'}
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
 {key:'iceland',kind:'safe',name:'Iceland',area:'North Atlantic',office:'IS',territory:'IS',lon:-19,lat:64.8,zoom:5,
  note:'The geothermal halls at Reykjavík house the North Atlantic watch. Their warm pipes shelter rescued crews while hydrophones listen beyond the sanctuary.'},
 {key:'greenland',kind:'unsafe',name:'Greenland',area:'Island · North America',office:'GL',territory:'GL',lon:-42,lat:72,zoom:3,
  note:'Seismic needles trace a staircase under the inland ice. The last survey party found brass door handles frozen into the roof of a buried station.'},
 {key:'site-51',kind:'unsafe',name:'Site 51',area:'Nevada · USA',office:'US',lon:-115.81,lat:37.24,zoom:8,
  note:'The US branch marks the perimeter on its field charts. This location is approximate.'},
 {key:'russian-marches',kind:'unsafe',name:'Central Russia perimeter',area:'Siberian approaches',office:'RU',lon:76,lat:56,zoom:4,
  note:'Entire sidings stand deserted around the Critical core. The district telephone exchange still puts calls through to missing families.'},
 {key:'sahara',kind:'unsafe',name:'Sahara Desert',area:'North Africa',office:'EG',lon:10,lat:24,zoom:4,
  note:'A survey cairn has turned up at three wells in a week. Every rubbing names a different expedition beneath the dunes.'},
 {key:'patagonia',kind:'unsafe',name:'Patagonian narrows',area:'Strait of Magellan',office:'AR',lon:-71,lat:-53,zoom:6,
  note:'The headland lantern answers ships before they signal. A pilot returned with two signed copies of his own death notice.'},
 {key:'gobi',kind:'unsafe',name:'Gobi salt road',area:'Southern Mongolia',office:'MN',lon:105,lat:44,zoom:6,
  note:'Caravan masters report a second line of hoofprints running backwards. Three couriers followed it into a salt storm and vanished.'},
 {key:'australia',kind:'critical',name:'Australia',area:'Continent · Oceania',office:'AU',territory:'AU',lon:134,lat:-25,zoom:2.3,
  note:'The designation covers Australia, including the area around the Sydney branch.'},
 {key:'antarctica',kind:'critical',name:'Antarctica',area:'Continent · South polar region',office:'AQ',territory:'AQ',lon:35,lat:-75,zoom:1,
  note:'The designation covers the Antarctic continent. The agency office is on Ross Island.'},
 {key:'central-russia',kind:'critical',name:'Central Russia',area:'Region · Russia',office:'RU',lon:91,lat:62,zoom:2.8,
  note:'The warning applies to the central part of Russia. The pin shows an approximate location within the region.'},
 {key:'amazon',kind:'critical',name:'The Amazon',area:'Region · South America',office:'BR',lon:-63,lat:-4,zoom:3,
  note:'The warning follows the Amazon region across national borders. The pin marks a point within the region.'},
 {key:'bermuda',kind:'critical',name:'Bermuda Triangle',area:'Western North Atlantic',office:'BM',lon:-69.4,lat:25.8,zoom:5,
  note:'Between Bermuda, Miami and San Juan, ships answer distress calls days before they are sent. Navigators find the same reef on three successive courses.'},
 {key:'pacific',kind:'critical',name:'Pacific Ocean',area:'Deep Pacific · International Date Line',office:'PH',lon:-168,lat:18,zoom:2.3,
  note:'Soundings along the mail route describe a submerged city. A choir beneath the keel reads the passenger list before a vessel falls silent.'},
 {key:'channel',kind:'monitored',name:'Dover Strait',area:'English Channel',office:'GB',lon:1.5,lat:51,zoom:8,
  note:'Ferry pursers turn in tickets punched for a station at sea. So far, every traveller has arrived safely.'},
 {key:'trench',kind:'unknown',name:'Trench signal',area:'West Pacific',office:'GU',lon:143,lat:11,zoom:6,
  note:'A single hydrophone recorded a heartbeat between two survey blasts. No second station heard it.'},
 {key:'vault',kind:'restricted',name:'The basalt vault',area:'Southern Italy',office:'IT',lon:14.45,lat:40.82,zoom:8,
  note:'After the Naples inquiry, the magistrate sealed the cylinders below the observatory. The index remains available under supervision.'}
].map(z=>({...z,x:(z.lon+180)*10/3,y:(84-z.lat)*10/3}))

export const zoneByKey=key=>zones.find(z=>z.key===key)
export const zoneByTerritory=code=>zones.find(z=>z.territory&&z.territory===code)
export const zonesOf=kind=>zones.filter(z=>z.kind===kind)
export const elba=zoneByKey('elba')
export const zoneSearch=z=>[z.name,z.area,designations[z.kind].title,z.note].join(' ')
export const zoneText=kind=>designations[kind].description+' '+designations[kind].detail
