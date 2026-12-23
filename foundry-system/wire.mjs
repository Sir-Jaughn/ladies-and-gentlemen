import {esc} from './rules.mjs'
import {officeZones,stampTime} from './clocks.mjs'
import {crossings,flights,relays} from './sky.mjs'

// Separate manifests keep public traffic independent of the campaign register.
export const timetables={
 agents:{
  sea:[
   ['Cutter Vesper · Pacific watch',[[139.9,34.8],[140.25,34.4],[148,32],[165,28],[178,25],[-170,22],[-160,21.2],[-157.9,21.03]]],
   ['Hospital ship Low Bell · Bermuda watch',[[-73.75,40.46],[-72,38],[-68,35],[-64.7,32.3]]],
   ['Survey launch Lantern',[[123.95,10.12],[123.72,9.42],[124.24,9.17],[124.8,9.32],[125.23,9.98],[125.9,10.4],[126.5,10.5],[132,12],[144.6,13.4]]],
   ['Supply tender Linnet',[[18.19,-34.12],[17.5,-36],[22,-37],[35,-35],[42.7,-26],[43.35,-23.5]]],
   ['Dispatch boat Garnet',[[-22.7,63.78],[-24,63.3],[-20,59],[-12,56],[-7.5,56],[-5.35,55.14],[-5,53.7],[-3.28,53.52]]],
   ['Rescue vessel Solstice',[[173.43,-43.93],[176,-47],[179,-54],[178,-65],[175,-72],[167,-77]]]
  ],
  air:[['Courier 03 · sealed records',[-.13,51.5],[24.1,56.95]],['Scout 06 · ice survey',[-22,64],[-51.72,64.18]],
   ['Relief 19 · medical detail',[31.24,30],[10,24]],['Observer 42 · wireless search',[75,56],[91,62]],
   ['Courier 16 · transfer',[123.9,10.3],[120.98,14.6]],['Floatplane 09 · Pacific watch',[172,20],[-168,18]],
   ['Patrol 11 · river watch',[-43.2,-22.9],[-63,-4]]],
  radio:relays,rail:[]
 },
 regular:{
  sea:[...crossings,['Mail steamer · North Pacific',[[-157.9,21.03],[-157.55,21.05],[-157.43,21.62],[-149,26],[-135,33],[-124,37],[-122.67,37.8]]]],
  air:[...flights,['Survey floatplane · weather service',[174,33],[-178,34]]],
  rail:[['Night express · Paris to Berlin',[[2.35,48.86],[7.1,50.7],[9.7,52.4],[13.4,52.5]]],
   ['Eastern railway · Moscow to Irkutsk',[[37.62,55.75],[56,56],[60.6,56.8],[73.4,55],[83,55],[92.9,56],[104,52.3]]],
   ['Passenger express · Chicago to New York',[[-87.6,41.9],[-81.7,41.5],[-78.9,42.9],[-73.9,42.6],[-74,40.7]]]],
  radio:[[-87.6,41.9],[2.35,48.86],[13.4,52.5],[139.7,35.6],[120.98,14.6],[-157.9,21.3]]
 }
}
export function routeNotice(name,network){
 if(network==='regular')return /Pacific|Honolulu/.test(name)?'Maritime advisory · maintain a wireless watch.':''
 if(/Pacific|Lantern/.test(name))return 'Critical · Pacific Ocean. Travel in company. Report any lost signal.'
 if(/Bermuda/.test(name))return 'Critical · Bermuda Triangle. Verify each message against a second clock.'
 if(/Solstice/.test(name))return 'Critical · Antarctica. Polar rescue clearance required.'
 if(/Observer/.test(name))return 'Critical · Central Russia. Stop at the cordon for an escort.'
 return ''
}
export const civicPosts=[
 ['Pearl Harbor','Naval station · destroyer division on harbour exercises',-157.96,21.35],
 ['Manila','Customs house · rice and abacá consignments cleared for export',120.98,14.6],
 ['Port Said','Canal authority · northbound passenger convoy assembling',32.3,31.26],
 ['Singapore','Admiralty wireless · escort ships report five merchant arrivals',103.85,1.29],
 ['London','Broadcasting House · evening bulletin and dance orchestra',-.13,51.5],
 ['New York','Port authority · passenger checks moved to Pier 54',-74,40.7],
 ['Tokyo','Meteorological bureau · Pacific weather observation',139.7,35.6],
 ['Cape Town','Harbour office · grain freighters taking on coal',18.4,-33.9]
]
export const dispatches={
 agents:['Cebu relay · Emergency detail aboard Vesper. Contact lost with Agent Serrano at the date line.','Containment · Two empty boats are answering Low Bell in the same hand. Keep clear of Bermuda.','Pacific distress · Three short calls. An extra name on the manifest. Vesper has lost her escort.','Reykjavík · The ice survey is overdue. Release the reserve rescue crew.'],
 regular:['Shipping forecast · Fog on the Grand Banks. Steamers should sound their whistles.','Evening edition · Berlin express arrives early with a full mail van.','Coast guard · A Pacific trawler is overdue. Merchant traffic should maintain a wireless watch.','Government wireless · Pilots at Port Said report clear passage after the morning haze.']
}
const reports={
 elba:['Vyer Priests','Veyrus still honours the first salt-stained warrant. A launch from Piombino brought seven guests ashore.','Ring the gate bell once. Surrender drawn weapons to the porter and carry a visitor seal.'],
 latvia:['Riga registry','The northern archive took in the drowned customs books. Couriers last delivered the surviving Baltic index.','Request a reading lamp and cotton gloves. The second key stays with the night archivist.'],
 nepal:['Himalayan wardens','After the winter passes closed, the valley opened its guest halls. The last party carried twelve pilgrims home.','Sign the trail ledger. Borrow snow glasses and leave the return route with the hospice.'],
 alaska:['Northern shelter service','A stranded mail crew founded the protected cabins. The last sled party stocked the sealed specimen station.','Travel by daylight with a stove and dry blankets. Keep all sample cases under double seal.'],
 madagascar:['Island naturalists','The garden refuge grew around a seed exchange. The last research ship brought sealed botanical specimens from abroad.','Report to the glasshouse with gloves. Foreign samples stay in quarantine under the curator.'],
 iceland:['Steam house watch','A wreck crew built the first listening post above the springs. Its latest patrol recovered four exhausted operators.','Collect a dry coat at the quay. Return the listening key before leaving the refuge.'],
 greenland:['Subglacial builders · unconfirmed','The third traverse lost its seismograph to a crack that shut without a seam. The ice office has roped off the trench.','Take a guide, ice rope and two chronometers. Return at the first repeating tremor.'],
 'site-51':['Mirror convoy','Six trucks entered the salt flats. Seven came back. The western gate has been chained since the inquiry.','US clearance and paired observers only. Carry numbered film. Never wave at the last driver.'],
 'russian-marches':['The empty exchange','Track patrol 8 sent its last message from a station demolished in 1911. Rail staff have cut the district wire.','Use a hand lamp and paper timetable. Ignore requests to rejoin the line and avoid the inner cordon.'],
 sahara:['The sand archivists','The third French survey found Roman milestones in fresh mortar. Two guides now guard the shortest approach.','Register a caravan and water reserve. Travel by stars and leave any newly uncovered door shut.'],
 patagonia:['False lighthouse','The last buoy tender charted two identical capes. Pilots have darkened the eastern lamp.','Use a lead line and a local pilot. Turn about if the lantern gives your own call sign.'],
 gobi:['The returning train','The post rider came back with letters in his own hand. The caravan guild has closed the northern track.','Join a registered camel train with water and a signal mirror. Do not pursue tracks into the wind.'],
 australia:['The borrowed flock','A naturalist sent back reeds that imitated the voices of absent colleagues. The drovers moved the quarantine posts inland.','Use sealed sample tins and a field medic. Break camp before dusk. Never answer a voice beyond the fire.'],
 antarctica:['The Choir Below','Bore team Zero broke into a stairwell beneath ancient stone. The lift was sealed after a duplicate team answered roll call.','Polar warrant and rescue line required. Compare watches at the hatch. Recall everyone on the second dawn.'],
 'central-russia':['The missing settlements','The first survey counted houses without doors. Patrol Six reported a whole platform calling for help. The bridges are closed.','Carry a sealed recall order and compass. Cross only with containment escort. Never enter a lit carriage.'],
 amazon:['The green mimic','A river expedition found its own names carved into an overgrown wall. A floating cordon now guards the tributary.','Take a river pilot and specimen masks. Withdraw upstream before the insects fall silent.'],
 bermuda:['The late arrivals','A wireless log arrived three days before its ship vanished. Low Bell now holds a watch outside the shipping triangle.','Take a second navigator and sealed noon bearings. Break contact if a call carries tomorrow’s date.'],
 pacific:['The pelagic choir','A sounding party sent a plan of seven flooded streets. Only an empty launch returned. Two vessels now patrol the mail corridor.','Take hydrophones and a deck watch. Cut the receiver when the choir calls a living name. Sail in company.'],
 channel:['Marine observation','The last ferry inspection found seven sea tickets. A clerk now records the serials.','Collect used tickets with the purser’s consent. Keep a carbon copy ashore.'],
 trench:['Unverified source','The cutter lost a weighted cable on its only sounding. The station requests an independent fix.','Observe from outside the soundings with a calibrated hydrophone. Do not descend.'],
 vault:['Sealed cylinders','The last inspector identified his own voice on a cylinder made before his birth. Two locks secure the vault.','Present a warrant and wax seals. Copy the index by hand. No playback is permitted.']
}
export function zoneReport(z){
 const [subject,log,advice]=reports[z.key]
 return '<section class="intelligence"><h4>'+subject+'</h4><p>'+log+'</p><p><b>Orders</b> · '+advice+'</p><small>Source identity　██████　/　Sealed</small></section>'
}
export function localClock(code){
 const zone=officeZones[code]
 return '<time class="local-clock" data-local="'+zone+'">'+esc(stampTime(new Date(),zone))+'</time>'
}
const corridors={
 PH:['Cebu harbour launch','pier master','The bell diver left his wet boots at the Santo Niño landing.'],
 IS:['steam tug','harbour watch','The listening room has a spare bunk for every crewman on the North Atlantic watch.'],
 GL:['dog team','coastal pilot','The inlet has no telegraph after dark. A blue lantern at the station signals a safe return.'],
 EG:['Nile packet','antiquities inspector','The railway clock loses a minute each time the museum opens a desert crate.'],
 RU:['night train','railway superintendent','Do not quote a station name over an open wire. Ask for the milepost.'],
 US:['overnight express','customs examiner','A Nevada baggage tag has appeared in three unrelated missing luggage claims.'],
 BM:['pilot cutter','lighthouse keeper','Check the date on the pilot’s clearance before you step ashore.'],
 MG:['highland railway','garden superintendent','The island registry still keeps a page for every seed sent across the water.']
}
export function branchOrders(b,p){
 const [route,liaison,advice]=corridors[b.code]||[
  ({Europe:'mail train',Asia:'district post',Africa:'supply convoy',Oceania:'packet boat','North America':'railway mail service','South America':'postal coach'})[b.region]||'district post',
  ['town clerk','customs officer','postal inspector','local magistrate'][p.year%4],
  'File a carbon copy of the '+esc(b.desk.toLowerCase())+' register with '+esc(p.partner.city)+' before moving evidence.'
 ]
 return '<section class="intelligence"><h4>Field orders · '+esc(b.region)+'</h4><p>'+advice+'</p><p>Arrive by '+route+'. The '+esc(b.city)+' '+liaison+' holds the emergency key to the safe house behind '+esc(b.front)+'. If the line fails, dispatch a runner to '+esc(b.house)+' and alert '+esc(p.contact)+'.</p><p>On duty · '+esc(b.desk)+' and emergency response. '+esc(p.lock)+' available on request.</p></section>'
}
