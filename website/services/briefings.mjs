import {byCode,fold} from '../../foundry-system/branches.mjs'
import {zones} from '../../foundry-system/zones.mjs'
import {catalog} from '../../foundry-system/ledger.mjs'

// These are optional scenes. A desk is a receiving branch, not necessarily
// the location of the mystery. Keep the player copy separate from the reveal.
export const briefings=[
 {
  key:'chime',place:'Any branch',setting:'Hotel',title:'The Thirteenth Chime',
  opening:'The foyer clock strikes thirteen. A brass key slides across the counter and a guest vanishes from the photograph behind the clerk. Find the guest before the clock strikes again.',
  leads:[
   ['listen','Stand inside the stopped lift. A woman upstairs is tapping back every sound the clerk makes.'],
   ['spot','Angle the photograph towards the lamp. The missing guest has left a finger pointing at the service bell.']
  ],
  truth:'A former porter built a refuge in the pause between two chimes. The guest fled there after seeing her pursuer at reception. Ring the service bell to open the refuge for a moment.',
  choice:'Will the Agents let the guest choose when to come back, even as the porter winds the clock for the last time?'
 },
 {
  key:'cebu',place:'Cebu City',branch:'PH',setting:'Botanical outpost',scene:'The Glasshouse',plate:'cebu',title:'The Low Tide Manifest',
  opening:'The ferry never left the quay. Nine passengers are missing. The ship’s bell rings under the customs floor and salt water wells up between the orchids at the Agency’s glasshouse. Find the passengers before the noon sailing.',
  leads:[
   ['accounting','Compare the carbon copies. Nine fares were collected twice. The ninth fare was paid by the Agency gardener.'],
   ['navigate','Trace the old irrigation channel from the customs cellar to the glasshouse. At low tide a staircase appears beneath the orchids.']
  ],
  truth:'The missing passengers boarded a second ferry moored beneath the glasshouse. A dead purser will release each passenger for a refund signed by a living relative.',
  choice:'The ninth passenger travels alone. Who will sign as family and take responsibility for his ticket?'
 },
 {
  key:'nevada',place:'Outside Las Vegas, Nevada',branch:'US',zone:'site-51',setting:'Desert radio station',scene:'Signal Six',plate:'desert',title:'The Aviator’s Last Call',
  opening:'The duty operator hears an aviator ask for landing lights. The aircraft was declared lost three winters ago. Find the source of the call before the transmitter goes dark.',
  leads:[
   ['signals','Listen between words. A ceiling fan knocks on every fourth turn, exactly like the one over the transmitter.'],
   ['appraise','Inspect the ashtray beside the key. Its silver base carries the missing flight number and a survey stamp.']
  ],
  truth:'For four minutes at dusk the radio room occupies the same space as the stranded aircraft. The operator has been keeping the cabin door locked on orders from the survey crew.',
  choice:'Opening the door brings the crew to safety. Which Agent stays to find out why a second pilot is still calling?'
 },
 {
  key:'amsterdam',place:'Amsterdam',branch:'NL',setting:'Canal street',scene:'The Lock Keeper',plate:'canal',title:'The Houseboat’s Address',
  opening:'Every letter sent to a demolished house arrives on a laundress’s boat, soaked in fresh milk. Tonight a child has written back. Find the child before the lock keeper drains the basin.',
  leads:[
   ['history','Lay an old street plan over the canal chart. The parlour stood directly above the present lock gate.'],
   ['track','Follow the white drips from the boat. They end halfway up a brick wall where a door handle used to be.']
  ],
  truth:'An unfinished delivery kept the last morning of the house intact. Put a full milk bottle on the sill to open the front door.',
  choice:'The child will leave only if someone can persuade her mother that another morning awaits outside.'
 },
 {
  key:'london',place:'London',branch:'GB',setting:'Library',scene:'The Red Stacks',plate:'library',title:'The Borrower in Red',
  opening:'A blind reader returns a book of railway timetables bound in red silk. A new line lists the home addresses of the reading room staff. Find the conductor before closing time.',
  leads:[
   ['library','Check the issue slips. The red book has been renewed every week by the same hand since the library opened.'],
   ['lips','Watch the silent newsreel in the lecture room. A conductor calls the shelves in order as though they were stations.']
  ],
  truth:'The conductor is a librarian who has spent forty winters escorting lost travellers home. She plans to take the whole night staff with her when she retires.',
  choice:'Will anyone accept the conductor’s punch and take over the line, or must the last train leave empty?'
 },
 {
  key:'kyoto',place:'Kyoto',branch:'JP',setting:'Riverside tea house',scene:'Rain on the Kamo',plate:'kyoto',title:'The Last Dry Plate',
  opening:'A guest photographs a riverside tea garden in clear weather. In every print a drenched stranger stands a little closer to the veranda. Identify the stranger before the last plate develops.',
  leads:[
   ['photo','Compare the glass negatives. A folded umbrella casts a shadow on both sides of the garden gate.'],
   ['craft','Ask the gardener to trace the gravel pattern. Every curve reproduces the course of a buried stream.']
  ],
  truth:'The stranger is a ferryman. A builder moved his landing stone into the garden, leaving the passengers on the far bank of a vanished river.',
  choice:'Return the stone and lose the tea house wall, or find a new landing before the last photograph fixes the river in place.'
 },
 {
  key:'shanghai',place:'Shanghai',branch:'CN',setting:'Restaurant',title:'Tea for the Absent',
  opening:'At a private dining room above a tram stop, a table of empty chairs orders supper by telephone. The kitchen boy who carried up the tea has missed two shifts. Bring him back.',
  leads:[
   ['charm','Ask the cook who paid. The envelope holds a tram ticket stamped on the day the old line closed.'],
   ['electro','Trace the telephone wire. It disappears into a copper speaking tube behind a painted screen.']
  ],
  truth:'The speaking tube joins the dining room to the last tram on the old line. The boy is serving passengers who have waited years for someone to call their stop.',
  choice:'The final stop is the cook’s old address. Will she risk walking through the screen to call it herself?'
 },
 {
  key:'madrid',place:'Madrid',branch:'ES',setting:'Cinema',title:'The Uncut Matinee',
  opening:'During the afternoon programme a woman in the front row walks into the newsreel. Her husband has bought every seat for the second showing. Find the splice that let her through.',
  leads:[
   ['spot','Examine the film against the booth light. One frame shows the audience from the stage.'],
   ['mechanic','Turn the spare projector by hand. Its shutter opens only when the main projector closes.']
  ],
  truth:'A travelling projectionist filmed the same street from opposite ends. Running the two reels together creates a crossing. The woman went after a boy she recognised.',
  choice:'There is enough film for a single crossing. How do the Agents get both travellers into the same frame?'
 },
 {
  key:'paris',place:'Paris',branch:'FR',setting:'Cabaret',scene:'The Blue Hour',plate:'paris',title:'The Cloakroom Waltz',
  opening:'A cloakroom attendant hands back a blue coat. The patron puts it on and starts dancing with a partner nobody can see. Four other claim tickets have turned blue. Find out who booked the dance.',
  leads:[
   ['etiquette','Ask to see the dance cards. The same initials appear beside every last waltz, written in five different hands.'],
   ['spot','Examine the hem of the coat. A paper ticket sewn into the lining admits two people to the old ballroom.']
  ],
  truth:'A dancer who died before her debut practises each evening with the person wearing her coat. The cloakroom mirror is the only place where she can see an audience.',
  choice:'Will the Agents give her a debut in front of the mirror or take the coat away before she chooses another partner?'
 },
 {
  key:'cornwall',place:'Cornwall',branch:'GB',setting:'Lighthouse island',scene:'The Last Light',plate:'lighthouse',title:'The Keeper’s Second Shadow',
  opening:'The lighthouse keeper sends his shadow ashore with a message scratched into a storm lantern. The relief boat is already on its way. Find out why he wants it turned back.',
  leads:[
   ['navigate','Plot the last three reports. A second light is leading the boat towards a shoal absent from every printed chart.'],
   ['listen','Stand beside the lantern room door. Someone inside is counting the strokes of an oar well beyond earshot.']
  ],
  truth:'Each turn of the lamp gives the keeper’s reflection a little more time on the island. The reflection wants to cross to the mainland on the relief boat.',
  choice:'Dousing the light will trap the reflection and leave the relief boat blind. What other signal can guide the boat home?'
 },
 {
  key:'galveston',place:'Galveston, Texas',branch:'US',setting:'Coastal fort',title:'The Watch That Stayed',
  opening:'Soldiers at the sea wall salute a patrol walking a mile offshore. Yesterday a sentry stepped off the parapet to join them. Find a way to relieve the watch before the fog lifts.',
  leads:[
   ['signals','Read the flashes from the water. The patrol keeps requesting the name of the officer taking over.'],
   ['research','Compare the duty roster with the old sea chart. The patrol is still following a causeway lost in a storm.']
  ],
  truth:'The last officer left his relief orders in a buoy. An answering signal from the fort can end the watch if a witness reads the missing names aloud.',
  choice:'The sentry insists that the regiment acknowledge the civilians who died on the causeway. Will the commandant sign the amended roll?'
 },
 {
  key:'berlin',place:'Berlin',branch:'DE',setting:'Railway station',title:'Left Luggage, Track Eight',
  opening:'A porter opens a suitcase and hears a whole station making its morning announcements. His brother answers from inside. Trace the luggage claim before the porter climbs in.',
  leads:[
   ['forensics','Dust the clasps. Four sets of fingerprints run from the lining outwards.'],
   ['language','Translate the customs label. A handwritten instruction asks that the case travel open on the final leg.']
  ],
  truth:'A lost property clerk has been packing abandoned platforms into travellers’ bags. The missing workers can step out when the case reaches the correct platform.',
  choice:'Track eight was sold for scrap. Can the Agents convince the stationmaster to rename an occupied platform for one train?'
 },
 {
  key:'riga',place:'Riga',branch:'LV',zone:'latvia',setting:'Agency outpost',title:'The Spare Countersign',
  opening:'Two couriers enter the sanctuary carrying identical passports. Their photographs face one another. Both know the countersign, and each asks the duty officer to protect the other.',
  leads:[
   ['insight','Interview each courier separately. Only one remembers learning the words. The other remembers teaching them.'],
   ['echo','Read the crease in the passport. It carries the impression of two hands passing a single book through a mirror.']
  ],
  truth:'A messenger split her own memory to carry a witness and a warning through the same checkpoint. The ward recognises both halves as people under its protection.',
  choice:'Reuniting the halves would reveal the warning but erase one life. What can the branch learn by keeping both couriers safe?'
 },
 {
  key:'greenland',place:'Inland ice',branch:'GL',zone:'greenland',setting:'Buried station',title:'The Stair Under the Ice',
  opening:'An ice survey reports a staircase on its seismograph. A brass handle, still warm, protrudes from the ice beside a missing surveyor’s tent. Bring back the surveyor’s field book.',
  leads:[
   ['instrument','Compare the paper traces. The needle climbs a step each time a member of the party goes to sleep.'],
   ['survive','Follow the guide rope beneath the canvas. Its knots are tied for a descent, yet the rope leads uphill.']
  ],
  truth:'The buried station rises through the dreams of its visitors. The surveyor is keeping it below the camp by staying awake and writing down each step.',
  choice:'Will someone stay behind to take the next watch, or can the party move the whole camp before the surveyor sleeps?'
 },
 {
  key:'ross',place:'Ross Island',branch:'AQ',zone:'antarctica',setting:'Other dimension',scene:'The Drowned Orrery',plate:'orrery',title:'A Door in the Aurora',
  opening:'During a green aurora a second outpost appears upside down above the hut. Its flag is at half mast. The wireless operator recognises her own voice reading tomorrow’s casualty list.',
  leads:[
   ['signals','Compare the two time signals. The upper station answers eleven seconds before the lower one transmits.'],
   ['veil','Look through the frost on the inside of the glass. The upper crew are pointing at an empty place in the lower hut.']
  ],
  truth:'The door opens into a flooded ruin where brass planets turn beneath black water. The upper crew have lived through the collapse of the shelf. Align the two moons of the orrery to hold the door open for their evacuation.',
  choice:'Each turn of the orrery floods the lower hut a little more. How long can the party keep the door open?'
 }
]
export function publicBriefing(file){
 const {title,place,branch,setting,opening,leads}=file
 return [title,[place,byCode[branch]?.country,setting].filter(Boolean).join(' · '),opening,
  ...leads.map(([skill,hint])=>catalog[skill].name+' — '+hint)].join('\n\n')
}
export function matchBriefings(query){
 const exact=briefings.find(file=>fold(file.title)===fold(query))
 if(exact)return [exact]
 const words=query.trim().split(/\s+/).map(fold).filter(Boolean)
 return briefings.filter(file=>{
  const text=fold(publicBriefing(file)+' '+(file.scene||'')+' '+(zones.find(z=>z.key===file.zone)?.name||''))
  return words.every(word=>text.includes(word))
 })
}
