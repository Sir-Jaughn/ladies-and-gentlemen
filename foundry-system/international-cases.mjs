// One local dispatch and three pieces of evidence per investigation.
// The branch directory supplies the period city, office, country and region.
export const internationalCases=[
 {number:'23',code:'JP',title:"The lantern’s understudy",
  opening:"A theatre in Kyoto files a claim for a stolen shadow. Each evening the paper lantern at the stage door casts the silhouette of a missing understudy. Last night she took a bow.",
  objective:"Find out who is taking her place at the final performance above the Kamo River.",
  decision:"The understudy wants the curtain raised so she can finish her scene. The stagehand warns that whoever takes the applause will have to stay behind.",
  clues:[
   ["lantern","The understudy’s brother repaired the handle with a strip of her old script. Two lines of dialogue appear when the strip is held to the light.","Ask the prompter to read the second line from the wings. Listen for the reply beneath the stage."],
   ["film","On the last exposure of a rehearsal roll, a hand reaches up through a trapdoor to take the leading lady’s flowers. The cuff bears the theatre crest.","Check the costume ledger for the only jacket issued without its trousers."],
   ["palm","Someone has tied a red thread to the blunt tip of the stage foil. Its other end passes through a painted river on the scenery.","Have the scene painter lower the old backdrop and follow the thread from the other side."]
  ]},
 {number:'24',code:'IN',title:"Five bells for Howrah",
  opening:"A lending library in Calcutta has taken down its telegraph wire. Every afternoon the bell still rings five times. Across the river, five men leave the ferry queue and walk away in single file.",
  objective:"Intercept the next summons and learn where the passengers spend the missing hour.",
  decision:"A sixth name appears on the message slip. The ferry clerk begs to take that place so he can look for his son. Do you send him with a signal or keep him ashore?",
  clues:[
   ["portable","The library typist has been making carbon copies of return notices. The lowest copy always gives a different address, typed with a chipped capital B.","Compare the broken letter with the labels on the locked book crates at the ghat."],
   ["lexicon","A ferry conductor used the flyleaf as a codebook. Five small bells stand for a delivery paid for on arrival.","Ask the porter who pays for a consignment that comes back every afternoon."],
   ["whistle","One passenger returned with a little brass whistle and a cough full of printer’s dust. His wife recognised the whistle of a night watchman.","Try the watchman’s call in the abandoned print room while the telegraph is ringing."]
  ]},
 {number:'25',code:'CN',title:"The red wax post",
  opening:"An insurer on the Shanghai waterfront receives letters from a deceased adjuster. Each clears one claim for a warehouse that has yet to burn. A fresh envelope names the building next door.",
  objective:"Trace the evening mail run along the Bund before the night staff arrive.",
  decision:"The next envelope contains instructions for bringing the adjuster home. Breaking its seal also settles the last claim. Who should have the letter?",
  clues:[
   ["ink","Asked who collected his last letter, the adjuster wrote a single word through the quill. It was the childhood nickname of his daughter.","Show her the handwriting in private and ask what she used to collect on Sundays."],
   ["lens","Every wax seal contains a single white fibre. Under magnification it has the same blue stripe as the string on the river postman’s bag.","Find out who repaired the torn lining after the post boat ran aground."],
   ["case","Three receipts in the adjuster’s metal case smell of damp plaster. Put together, their water stains outline the doors of a sorting room.","Match the outline to the bricked-up arch in the warehouse courtyard."]
  ]},
 {number:'26',code:'TH',title:"Room seven takes the water",
  opening:"A Bangkok watchmaker gets a tray of seven watches to mend. Six owners collect theirs. The seventh sends a bellboy from a hotel room that was lost when the canal bank gave way.",
  objective:"Locate the guest before high water reaches the hotel dining room.",
  decision:"Opening the room gives the guest a way out and the canal a way in. The night cook can clear the dining room if someone buys her ten minutes.",
  clues:[
   ["clover","The bellboy once dreamed of carrying breakfast down a passage behind the linen cupboard. This morning he found an old brass key in the sugar bowl.","Ask him to sketch the passage before testing the key on the cupboard door."],
   ["watchglass","A porter polished his buckler with a hotel serviette. A line of reflected room numbers runs along its rim, ending beside a service lift.","Stand in the lift with the doors open and count the landings in the reflection."],
   ["rope","The old boatman keeps a coil with a knot for every flood mark on the hotel steps. The newest knot is still under water.","Let out the line at the kitchen jetty and ask the boatman what used to be tied there."]
  ]},
 {number:'27',code:'TR',title:"Two originals",
  opening:"A museum courier boards the ferry at Kadıköy with a signed deed. At the other end of the crossing, two couriers present identical originals. Both remember losing the other overboard.",
  objective:"Establish which shore the deed was meant to reach before the trustees sign for it.",
  decision:"One deed gives a family its house back. The other preserves the museum and everyone living in its attics. The couriers offer to make the crossing again together.",
  clues:[
   ["blackgem","The blade reveals a forger’s mark on the brass document tube. Both sheets of paper pass inspection.","Visit the tube maker and ask why the same serial number appears twice in his order book."],
   ["print","Each courier left an identical thumbprint on a separate ticket. A third thumbprint straddles the torn edges when the tickets are joined.","Compare the joined print with the conductor’s lost-property register."],
   ["binocular","From the upper deck a watchman spotted a small launch running in the ferry’s wake. The name on its bow was written in reverse.","Read the name in the polished window of the landing office and look up the owner."]
  ]},
 {number:'28',code:'MA',title:"The tram of borrowed things",
  opening:"A librarian in Rabat keeps finding tram tickets tucked into books about missing antiquities. A different stolen piece turns up on the reading desk each morning, warm from someone’s hands.",
  objective:"Ride the route printed on the newest ticket and identify the last borrower.",
  decision:"The collector offers to return the rest tonight if the records of every theft go with him. The families who traced the pieces need those records to claim them.",
  clues:[
   ["magnify","The ticket punch has cut a tiny pattern of arches. A conservator saw the same pattern on the edge of a stolen writing box.","Take a rubbing to the box maker’s granddaughter near the river."],
   ["cane","A sword cane from the morning delivery still has a tram transfer rolled inside its ferrule. The ink is fresh and the fare is twenty years out of date.","Check the old fare tables for the stop removed from the present route."],
   ["notebook","A passenger drew each object as it passed down the aisle. In the final drawing a man is handing over a page torn from a library book.","Ask the librarian which volume was returned one page lighter."]
  ]},
 {number:'29',code:'SN',title:"Rain on the fourth floor",
  opening:"The reading room above a Dakar cinema has three floors. When it rains, the usher climbs a fourth flight and delivers the evening paper to a balcony full of people in wet shoes.",
  objective:"Identify the audience before the projectionist runs the last reel of a news film shot in the harbour.",
  decision:"The audience want the projectionist to cut a minute from the film. It shows the rescue that never reached them and the face of the man who turned the launch around.",
  clues:[
   ["mirror","In the glass, rain streaks upward across the cinema doors. An usher in the reflection holds a slate with a different starting time.","Ask the ticket seller for stubs from the earlier showing."],
   ["lamp","A torch left on the balcony shines through pinholes in the programme. Their pattern matches lights on the breakwater.","View the harbour from the projection booth and find the one light missing from the programme."],
   ["coat","A salt-stiff coat on the end seat has a folded boat permit stitched inside the shoulder. Its owner was entitled to carry twelve passengers.","Read the permit number to the harbour clerk and request the crew list."]
  ]},
 {number:'30',code:'KE',title:"The sitter who stayed",
  opening:"At a Nairobi portrait studio, railway families pose in front of a painted carriage. On collection day one person is missing from each family and every photograph has acquired a new passenger.",
  objective:"Bring the sitters home before the photographer washes the backdrop for a wedding party.",
  decision:"A missing mother taps out a request on the carriage glass. She wants the painted train to make one more stop for a child who boarded alone.",
  clues:[
   ["camera","The photographer can see the passengers moving under the focusing cloth. A station board flashes past each time he adjusts the bellows.","Copy the letters as the porter calls the stops in reverse order."],
   ["carbine","The studio’s railway guard costume includes a retired carbine. The butt carries the number of the carriage used as a model.","Ask the repair yard foreman where he sent the original carriage windows."],
   ["chalk","A child has drawn a platform line across the studio floor. At noon an unfamiliar pair of dusty shoes stops just behind it.","Give the child the chalk again and ask where the platform ends."]
  ]},
 {number:'31',code:'ET',title:"The blue wristbands",
  opening:"Travellers on the train to Addis Ababa wake with blue paper bands round their wrists. A bookbinder recognises the paper. He used it to bind a register of passengers who never arrived.",
  objective:"Find the conductor with the crescent punch before he closes the register for the night.",
  decision:"Cutting the bands lets the travellers leave. Each promises a seat to someone stranded down the line. Can you arrange another carriage before the whistle?",
  clues:[
   ["trainpass","A ticket from the register is warm at the corners. Its reverse carries the pencilled words “Wait for the baggage boy.”","Find the boy at the last platform on the ticket and ask what he unloaded there."],
   ["wrap","The station nurse kept a torn band with her dressings. Blue dye transferred a backwards name onto the clean cotton.","Read the impression against the list of employees who collect unclaimed luggage."],
   ["lanternwall","A guard remembers the crescent punch falling against his shield. The dent contains a paper disc printed with half a seat number.","Fit the disc into the punched bands and inspect the matching compartment."]
  ]},
 {number:'32',code:'ZA',title:"Flowers for the cable house",
  opening:"A Cape Town florist delivers white lilies to an empty cable office every Friday. His bellhop comes back with a reply tucked into his buttonhole and refuses to say whom it is for.",
  objective:"Follow the delivery from the hotel to the docks and learn who is still answering the line.",
  decision:"The bellhop’s sister is at sea. A last message could warn her ship or give the cable crew enough time to locate the people calling from below the bay.",
  clues:[
   ["whisper","The receiver picks up a woman dictating cargo weights between the bellhop’s footsteps. He stops outside a shuttered chandlery whenever she pauses.","Have the florist weigh the deliveries against the figures in the chandlery ledger."],
   ["fogbell","An old signal pistol hangs inside the clerk’s booth. Beneath it someone has drawn three ships in a child’s neat hand.","Ask the bellhop which of the ships his sister drew from life."],
   ["glasspen","The clerk’s pen has scratched a message through six layers of wrapping paper. Only the bottom sheet carries a set of initials.","Look for the initials on the cable engineers’ night roster."]
  ]},
 {number:'33',code:'CA',title:"A room at low tide",
  opening:"A Vancouver boarding house lets out a room that can only be entered at low tide. A dockworker has been paying for it in advance while his wife searches the waterfront for him.",
  objective:"Reach the room from the wharf and work out why the rent is paid through next winter.",
  decision:"Opening the sea door frees the lodgers for a few minutes. The landlady has promised shelter there to a crew whose ship will arrive in the next fog.",
  clues:[
   ["compass","The surveyor marked the boarding house on a sheet of tracing paper. At low tide north swings towards a row of pilings underneath the kitchen.","Overlay his survey on the harbour plan from before the wharf was extended."],
   ["keel","The dockworker’s gaff has caught a length of carpet braid. The same red pattern runs up the stairs and stops at a bare patch on the landing.","Ask the carpet fitter which way the old staircase used to turn."],
   ["blanket","Someone has embroidered a ship’s name on each blanket in the linen press. The last is folded around a photograph of the missing man asleep.","Show the picture to his wife and ask whose hand is resting on his shoulder."]
  ]},
 {number:'34',code:'US',title:"The coffee on track zero",
  opening:"A New York lunch counter gets an order for thirty cups from a platform absent from the station plan. Each night a red train appears in the coffee urn and a customer goes down to meet it.",
  objective:"Track down the car attendant and bring back the names of the passengers before the morning rush.",
  decision:"The last passenger is coming back with a warning. Keeping the track open for her means letting the train call for another customer.",
  clues:[
   ["coffee","The counterman always brings back one full flask. The customer’s name on the order changes whenever a new person takes the corner stool.","Reserve the stool under a name only the missing attendant would know."],
   ["watch","The minute hand has been stuck at thirteen past twelve for years. Tonight it moves one place each time the kitchen lift descends.","Count the trips between the lunch counter and the lowest listed floor."],
   ["tinhelm","A track worker’s helmet was returned to lost property full of red paint flakes. Under the brim a porter pencilled a switch number.","Ask the night dispatcher to point out that switch on the old control board."]
  ]},
 {number:'35',code:'MX',title:"A fever in the guest book",
  opening:"In a Mexico City pension, guests fall ill in the order they signed the register. Each wakes speaking in the voice of a singer who vanished from a nearby theatre. The night porter has begun singing harmony.",
  objective:"Find the missing verse before the fever reaches the family on the top floor.",
  decision:"The singer asks to finish her song in the courtyard. A public performance will reveal the name of the witness who hid her.",
  clues:[
   ["bag","A physician kept notes on a stack of hotel bills. The changing temperatures trace a tune when plotted against the lines on the paper.","Play the notes to the pianist at the rehearsal hall."],
   ["gramophone","The last words caught beside the singer’s locket are a stage direction. Someone asks for quiet in the courtyard while a second voice counts the singers in.","Compare the second voice with the porter’s harmony from behind his desk."],
   ["journal","The first guest wrote the names of people she trusted on her cards. A stranger has filled in their former stage names on the backs.","Find the old cast photograph and ask which performer always faced away from the camera."]
  ]},
 {number:'36',code:'CU',title:"The glove on the dial",
  opening:"A Havana café broadcasts its dance band every Thursday. During the interval, locked instrument cases fill with left gloves. Their owners hear a man asking for the next dance over the radio.",
  objective:"Identify the caller before the bandleader gives him the microphone.",
  decision:"A dancer recognises the voice of her missing partner. She will take the floor if you keep the transmitter on, even though the invitation will reach every radio in town.",
  clues:[
   ["radio","The house radio picks up a second band playing half a bar late. The pianist hears the rattle of a loose key he lost in a fire.","Trace the piano through its tuner’s bills to the old seafront ballroom."],
   ["twins","The bandleader laid the paired knives beside a signed contract. They whispered the same assurance he once gave a dancer about the ballroom exits.","Ask the doorman to draw the exits as they were on opening night."],
   ["silkreel","The seamstress ran silk through the fingers of a glove to find its size. When the music started, the thread drew taut across the empty floor.","Mark the steps it takes and let the dancer show you where the couple should finish."]
  ]},
 {number:'37',code:'BR',title:"The missing hour on the air",
  opening:"A radio repairman in Rio de Janeiro hears six people describe their own disappearances a week in advance. One is his daughter. She can be heard winding a watch between sentences.",
  objective:"Trace the second aerial to a disused hillside ballroom and find out who books the speakers.",
  decision:"Cutting the broadcast spares the daughter her appointment. The other five have arranged to give their locations during the closing music.",
  clues:[
   ["aerial","Between voices the receiver catches the click of a tram brake and a conductor calling the fare. One tram still has a flat spot on a wheel.","Ride with the conductor and listen for the same rhythm near the ballroom."],
   ["secondhand","The watch repair ledger lists six identical jobs. Each customer asked to borrow the same second and signed with the same pen.","Hold the receipts together against the window and read the message formed by the flourishes."],
   ["pinlens","A photograph from the repairman’s lapel shows a dance card pinned to the studio curtain. One slot bears tomorrow’s date.","Compare the card to the ballroom appointments and visit the first name on both lists."]
  ]},
 {number:'38',code:'PE',title:"The rain in the margins",
  opening:"A Lima bookbinder opens a parcel during the coastal mist. Rain falls from the margins of a street atlas. Every patch of wet ink erases a doorway from the city.",
  objective:"Recover the copper printing plate before the damp reaches the lane where the binder’s family lives.",
  decision:"Drying the atlas fixes the streets as they stand. A family already trapped behind a vanished door is knocking out the address of another way in.",
  clues:[
   ["prism","A narrow beam through the prism reveals two street plans on the wet paper. One shows an alley behind the print shop.","Find the alley by reckoning the distance between the surviving balconies."],
   ["salt","The parcel string carries tiny paper packets of salt stamped with a customs number. One contains a corner of a printer’s proof.","Request the shipping manifest for the press that made the proof."],
   ["knife","The binder used a pearl-handled knife to lift a pastedown. A house number in green enamel came away with the paper.","Ask the sign painter which family paid for enamel in that particular green."]
  ]},
 {number:'39',code:'CL',title:"After the noon signal",
  opening:"An insurance witness in Santiago has seen the same street accident on four consecutive days. Each time she saves a different pedestrian, the clock above the crossing loses a minute.",
  objective:"Compare the witness statements with the noon signal from the hill and locate the first lost minute.",
  decision:"The witness can stop the carriage once more. She asks you to choose between following its driver into the missing minute and staying to clear the crossing.",
  clues:[
   ["hourglass","In the sand, the witness sees the crossing a minute ahead. A man in a white apron is already sweeping up glass before the carriage arrives.","Ask the café staff who lent their apron to a stranger at eleven."],
   ["baton","A traffic officer left four tally marks on his baton. A fifth, much older cut has the initials of a retired constable beside it.","Bring the baton to the retired officer and let him walk his old beat."],
   ["splint","The same wooden splint appears in four sets of hospital notes. Each patient recalls a different line from the driver’s song.","Put the lines in the order the patients arrived and take the verse to the coach yard."]
  ]},
 {number:'40',code:'CO',title:"One childhood for two",
  opening:"Two strangers in Bogotá claim for the loss of the same music box. Both remember burying it under a pear tree as children. Each has brought half of the key.",
  objective:"Identify the child in a school photograph before the claims officer reunites the halves.",
  decision:"Each claimant offers to surrender the memory for the other. A third voice inside the box asks why no one has asked the child.",
  clues:[
   ["cameo","The little portrait looks different to each claimant. Both agree on the patch sewn over the left elbow and the crooked stitches of a letter M.","Take a tracing of the stitches to the woman who mended the school uniforms."],
   ["pendulum","At the old school a spirit taps out the roll call on a desk. The pendulum stops over an ink blot between two entries.","Ask the school secretary who paid fees in cash on the day the ink was spilled."],
   ["kit","A sealed envelope from the orchard contains a fresh pear leaf, a screw and a sliver of blue paint. The case file dates them to midwinter thirty years ago.","Compare the blue with the paint under the lid of the music box."]
  ]},
 {number:'41',code:'PT',title:"The tiled crossing",
  opening:"A Lisbon library receives a crate of blue tiles, one at a time, through the book return. Set side by side they show passengers waiting for a ferry on the Tagus. One passenger has just waved at the librarian.",
  objective:"Find the missing corner tile and decide where the pictured ferry ought to land.",
  decision:"The corner fits two ways. One completes the landing at the library. The other completes the ruined quay where the passengers’ families still wait.",
  clues:[
   ["bell","The librarian rang a small bell to close the reading room. Every painted face turned towards the sound except the ferryman’s.","Borrow the landing bell from the retired ferryman and see where he turns."],
   ["proofcase","A restorer found blue glaze on the velvet lining of a travelling repair case. Beneath it lies a tailor’s measurement for a very small square pocket.","Look for the square in the lining of the library attendant’s old uniform."],
   ["coin","The decoy coin rolled along the grout until it reached the fare collector’s painted hand. A real copper piece dropped out of the book return.","Take the copper to the ferry office and ask when that fare was last charged."]
  ]},
 {number:'42',code:'NO',title:"Postmarked thaw",
  opening:"An Oslo café owner receives a letter from her brother, lost on the ice three winters ago. The stamp is still frozen. As it thaws, a second address comes through on the envelope.",
  objective:"Follow the winter postal route to the fjord before the afternoon mail boat sails.",
  decision:"The postman has room for one more crossing. He can fetch the sender or deliver a sack of letters to families who have waited through three winters.",
  clues:[
   ["frost","A messenger’s dart case kept the stamp intact on the journey. A streak of blue beneath the ice traces a harbour pilot’s flag.","Ask the pilot where he used that flag before the ice closed the channel."],
   ["greatcoat","A borrowed coat came back with two different ferry tokens in the pocket. One is for a jetty dismantled after the accident.","Stand at the old jetty with the tokens and watch which pier lights answer."],
   ["flarebox","The harbour master logged a green star on each of the nights a letter arrived. The last was recorded from the roof of the café.","Compare the sight lines in his log to the second address on the envelope."]
  ]},
 {number:'43',code:'IE',title:"A song in the spine",
  opening:"A Dublin bookbinder hears a fiddle playing inside a stolen ledger recovered by the canal. Every time it reaches the chorus, a line disappears from the list of goods in a pawnshop window.",
  objective:"Locate the musician and the last instrument on the list before the shop shuts on Saturday.",
  decision:"The old pawnbroker will forgive the debts if the tune plays through. A family needs one of the vanishing receipts to prove who made the fiddle.",
  clues:[
   ["spool","A strand threaded through a loose stitch follows the bookbinder’s missing apprentice out through the locked back gate. It vibrates at each change of key.","Follow the thread to the towpath and note where it crosses the water."],
   ["sabre","A ceremonial sabre in the shop hums in sympathy with the ledger. The same three notes are stamped as dots on the hilt.","Have the apprentice’s music teacher play the phrase without its final note."],
   ["clean","The binder keeps old pawn tickets in an empty antiseptic tin. On one, a thumb has rubbed away the price to reveal a maker’s signature.","Match the signature to the label inside the fiddle before the next chorus."]
  ]},
 {number:'44',code:'DE',title:"The tailor’s negative",
  opening:"When rain hits the windows of a Berlin tailor’s shop, the staircase opens into a film set. Three customers have gone up for a fitting. Their clothes come down on hangers after the last tram.",
  objective:"Locate the wardrobe assistant and find which street the director is trying to recreate.",
  decision:"The set is due to come down at dawn. The assistant asks you to leave one doorway standing for a family she can still see on the other side.",
  clues:[
   ["veilmask","The assistant wore the half mask as an extra. The developed still shows a chalked scene number where her face should be.","Request the continuity notes for that scene and check the address in the margin."],
   ["tux","The tailor left white basting on the jacket sleeves. Each stitch has picked up a different colour of wet stage paint.","Match the colours in sequence to the painted doors along the street set."],
   ["tripod","A studio armourer signed a station gun out for a crowd scene. Its transport crate came back full of damp cobbles wrapped in yesterday’s paper.","Read the delivery label on the crate and find the street crew who lifted the stones."]
  ]},
 {number:'45',code:'NZ',title:"The empty place in the wind",
  opening:"A Wellington studio photographs ships’ crews before they sail. This week a southerly has blown one sitter clean out of each print. At the wharf the same people are missing from roll call.",
  objective:"Find where the loose silhouettes settle before the last ferry clears the heads.",
  decision:"The photographer can fix the figures in a single group portrait. The crew say one silhouette belongs to a sailor whose ashes they scattered last year.",
  clues:[
   ["starcage","On the studio sill the cage turns towards the harbour whenever the photographer names his missing assistant. Its light travels steadily uphill against the wind.","Follow the light past the cable car stop and ask who keeps the signal flag flying after dark."],
   ["signalrocket","The signal station log describes six human shadows in the light of a single flare. The keeper marked their positions on a tide chart.","Superimpose the chart on the studio seating plan to find the empty place."],
   ["porterkit","The assistant’s emergency roll contains a packet of negatives wrapped in gauze. In the first frame a man is standing behind the photographer.","Ask the crew to identify the cap badge enlarged from that negative."]
  ]},
 {number:'46',code:'FJ',title:"The inland tide",
  opening:"A stationer in Suva rules tide tables for the harbour office. At each high tide a strip of seawater crosses his counter and another name washes off the crew list of a missing launch.",
  objective:"Trace the water to the launch before the final name goes at dawn.",
  decision:"The skipper’s daughter has enough dry paper to save the list or draw a new channel home. The harbour master will need convincing to send a boat without a list.",
  clues:[
   ["needle","The detector clicks over a dry spot on the chart where the stationer once blotted a mistake. A faint ring of coral dust follows the edge of the blot.","Ask the pilot to trace the reef as she remembers it before the chart was corrected."],
   ["quay","The skipper used the head of her hatchet to stamp a tiny notch on each crate aboard. An empty crate on the quay has two overlapping marks.","Find out who signed for the crate on its second trip ashore."],
   ["rations","Inside a biscuit tin a passenger scratched the outline of the harbour as seen from the water. A lamp on a short jetty is circled twice.","Have the stationer mark the jetty on a clean tide table and watch where the water turns."]
  ]}
]
