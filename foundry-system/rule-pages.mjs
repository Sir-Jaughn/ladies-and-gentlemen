// Paragraph counts on existing pairs of pages. A right-hand zero reserves
// the practice desk. Additional guidance stays with the numbered leaf.
// The separate index preserves deep links when the wording of a rule changes.
import {reading, tables} from './book.mjs'

const layout=[
 [[0,0],[6,6]], [[2,3]], [[2,3]], [[3,3]], [[2,3]], [[2,3]],
 [[2,0],[3,3]], [[1,3]], [[2,0],[4,4]], [[2,3]], [[2,3]], [[2,3]],
 [[4,0],[4,3],[4,6]], [[2,0],[2,3]], [[2,2]], [[1,2]],
 [[2,0],[2,4],[3,3]], [[2,3]], [[2,3]], [[5,0],[4,4],[4,4]],
 [[3,3],[4,5]], [[3,0],[1,1]], [[2,2]], [[2,2],[1,2]], [[2,3]]
]
function paginate([title,...lines],n){
 const spreads=layout[n].map(([l,r])=>[lines.splice(0,l),r?lines.splice(0,r):{lab:n}])
 if(lines.length)throw Error('Unassigned paragraphs in '+title)
 if(n===24){
  const leaves=[]
  for(const [head,...rows] of tables){
   for(let i=0;i<rows.length;i+=12)leaves.push({head,rows:rows.slice(i,i+12)})
  }
  leaves.push({closing:true})
  while(leaves.length)spreads.push(leaves.splice(0,2))
 }
 return spreads
}
export const volume=reading.map(paginate)
export const starts=volume.map((_,i)=>volume.slice(0,i).reduce((a,p)=>a+p.length,0))
export const leafGuides={
 3:[
  "Take the first turn",
  "Ask a player · “You find wet footprints leading out of a locked room. Which print do you examine, and why?”",
  "Ask the GM · “What can I tell at a glance? What might I lose if I spend another minute here?”"
 ],
 4:[
  "Your first handoff",
  "Tell another Agent one fact you learned. Ask them to choose the next question. “The lift stopped on a floor with no call button. Can you find that floor on the plans?”"
 ],
 5:[
  "Two registers, one empty room",
  "Start with a fact · The first register lists Mr. Velez in Room 12. Tonight the second book lists your Agent beside the same room. Both entries are in your handwriting.",
  "Make a choice · Wake the night clerk and risk drawing attention, or compare the inks before the page changes. Ask another player what they will do while you work.",
  "GM’s part · Give the clerk a reason to help. He went upstairs an hour ago and can no longer remember which bedroom is his."
 ],
 6:[
  "Agree before the first scene",
  "Decide together · Will you use pushed rolls, variable movement or training credits? Write down each choice and who will track it.",
  "If a rule is unclear · Settle the immediate scene with a ruling everyone understands. Record the question and check the relevant chapter at the break, before the same risk comes up again."
 ],
 7:[
  "Write a request the branch can answer",
  "To the Manila office · “Check the departure list of the Santa Rosa on 14 October. Was passenger E. Ramos aboard when the gangway was raised?”",
  "Enclosure · Send the ticket number and a copy of the cabin list. Keep the original with the collector so the ink can be examined later.",
  "Reply · Manila confirms a boarding pass, but the purser crossed out the cabin number. A boarding pass proves it was issued. Who actually sailed?"
 ],
 8:[
  "A missed appointment",
  "At 9 p.m. · The team fails to report. The clerk calls the agreed contact, who claims the Agents are still at dinner.",
  "What to check · Compare the caller’s description of the dining room with the dispatch log. Let the players decide whether to meet the caller, request an escort or leave the line open."
 ],
 9:[
  "Decide whether to roll",
  "Is a check needed? · Roll only when the result is uncertain and a miss would matter. If your promise settles her fear, she gives you the key.",
  "A risk remains · If she might still summon the porter, agree on that consequence first. The GM calls for a Regular Charm check. With Charm 25, a roll of 25 succeeds.",
  "On a miss · She pulls the bell cord. You still know whose voice she heard. Do you wait for the porter or take the stairs?"
 ],
 10:[
  "One check, three possible outcomes",
  "19 · Ellis lifts the latch silently. Mara can lead the guest out before anyone sees her.",
  "21 · The latch rattles. The porter stops outside. Ellis can ask for help or keep the porter talking while Mara looks for another exit.",
  "100 · The latch breaks. A fumble cannot be pushed. The GM asks Mara to choose between calling the porter and leading the team to the adjoining room."
 ],
 11:[
  "Choose one scoring method",
  "At a first session · The printed scores give everyone a common starting point. Point buy lets you trade between them. Use Manual for an agreed sheet or Rolled if the group accepts the dice as they fall.",
  "Check the total · Nine scores of 50 use 450 points. Adding 5 to DEX, INT and EDU spends the remaining 15."
 ],
 12:[
  "A training package on paper",
  "Investigator · Start with Spot Hidden 55 and Investigation 35. Give each +20 to reach 75 and 55. Give +10 each to Interrogation 20, Psychology 35 and Evidence Analysis 25.",
  "Audit the result · The last three become 30, 45 and 35. Confirm five distinct skills and 70 allocated points before filing."
 ],
 13:[
  "Reading a resource track",
  "Example · The sheet says 8 / 13 HP. A loss of 4 leaves 4 / 13. Healing 3 later gives 7 / 13. The denominator changes only if the maximum changes.",
  "Check an override · If the computed maximum differs from the number on the sheet, ask which the GM approved. Keep the current value and note the reason for the override.",
  "Sanity · At Forbidden Knowledge 6 the projected ceiling is 94. An Agent at 42 Sanity still has 42."
 ],
 14:[
  "Read the boundary values",
  "STR 60 and SIZ 65 · The sum is exactly 125. Use Build +1 and a 120 lb carrying limit. An ordinary close hit worth 4 becomes 5 before protection.",
  "DEX 55 · The projected Dodge is 27. If the table uses the trained Dodge of 35 instead, a 30 succeeds. Agree on the score before you roll."
 ],
 15:[
  "Occupation, calling or skill?",
  "A physician at the inn · A medical appointment gets her past the clinic door. Her calling might still be Investigator. To identify the cause of a wound she uses Medicine if the GM calls for it.",
  "At the table · Write the access her occupation gives her, the talent her calling grants and the rating she will actually roll. One choice does not automatically grant the other two."
 ],
 16:[
  "Try the same scene with two Agents",
  "The question · A porter remembers a guest entering the lift, but the lift has been out of service since Tuesday. Which part of his account can your calling test?",
  "Compare · An Investigator might find a missing interval. A Scholar could date the maintenance entry. Switch classes above and name one thing the new talent can establish.",
  "Before use · Tell the GM which action you are spending, who benefits and when the talent becomes available again."
 ],
 17:[
  "What does the trace prove?",
  "Afterimage · A trace tells the Medium that something crossed here. Ask how recently the trace appeared. The GM can leave its identity uncertain.",
  "A physical test · Compare the dust on the key with an untouched drawer. If the two accounts conflict, keep both in the file. Decide which witness might resolve the discrepancy."
 ],
 18:[
  "An example of a narrow specialty",
  "Darkroom access · A forensic photographer can ask the station to use its enlarger. Whether the desk sergeant agrees may depend on who signed the warrant.",
  "A separate risk · The negative is cracked. Before rolling Photography, agree whether failure ruins the only plate or costs time making a copy. Write the agreed consequence beside the check."
 ],
 19:[
  "Follow a single piece of evidence",
  "Spot Hidden · Does anything interrupt the dust on the safe? A clean crescent gives you a place to look.",
  "Forensics · What left the crescent? A cast shows the outline of a ring, including a defect in the band.",
  "Investigation · Which visitor wore that ring? Compare the cast with a photograph from the dinner.",
  "GM ruling · If the player only needs to find the safe, settle that question and move on. Call for another check when a new question carries its own risk."
 ],
 20:[
  "Prepare for a debrief",
  "Pin or mark · The star keeps a skill handy. Under the optional advancement rule, the check records one meaningful success for review. Several successes in the same case still give one review.",
  "At the end · Open Notes to review the marks. Apply agreed changes under Skills, clear the marks and save."
 ],
 21:[
  "Read 25 as three different targets",
  "Regular · The lock is intact and the porter is downstairs. Rolls of 01–25 succeed.",
  "Hard · Work by reflection. Half of 25 is 12.5, so use 12. A 13 fails.",
  "Extreme · Work by touch with the clock striking. One fifth of 25 is 5. A roll of 05 meets the target.",
  "Keep the same result · Set the practice rating to 25 and try 24 at each difficulty. The rating stays at 25 even when the task gets harder."
 ],
 23:[
  "Try a bonus die",
  "Units 7 · The tens dice show 2 and 6. Read 27 and 67. A bonus keeps 27, a penalty keeps 67.",
  "Hard at 55 · The target is 27. The first result just passes and the second fails. Compare only the kept number with the target."
 ],
 24:[
  "A choice after a miss",
  "A missed search · A 48 misses 42. With 7 Luck you can pay 6 and keep 1, if the table uses that option. With 6 Luck you cannot afford it.",
  "A push instead · Take the ledger into the lamplight. The GM warns that a second failure lets the clerk identify you."
 ],
 25:[
  "Separate the clue from the reward",
  "The address · A careful search of the pocket turns up a receipt for 8 Calle Real. Under this House rule, the group gets the address even on a miss.",
  "The extra question · A successful Appraise check dates the ink. Now the driver can be questioned about a journey he has yet to make.",
  "The price · On a miss, tick the clock once and describe the tolling bell. The Agents can still go to Calle Real before the carriage arrives."
 ],
 26:[
  "File a challenge to the theory",
  "Observation · “Ticket 41 is wet on both faces. The blotter underneath is dry.”",
  "Theory · Someone placed the ticket here after the room was searched. Another explanation is that the ticket itself changed.",
  "Next test · Ask the cleaner when she last replaced the blotter. Find a second ticket of the same stock and compare the ink."
 ],
 27:[
  "One request, three approaches",
  "Charm · “You have kept this desk running through a terrible night. Could we talk where the others cannot hear?”",
  "Persuade · “Let us copy the register here. You keep the original and we sign for the copy.”",
  "Fast Talk · “The director sent me for the late returns.” If the bluff works, take the brief opening. The director may still come downstairs and contradict you."
 ],
 28:[
  "A witness can set terms",
  "Before the check · Ask what the witness is prepared to give. Here she can lend a key but cannot authorize a search of private rooms.",
  "On a success · Record when the key must be returned. If an Agent needs to take it off the premises, ask what guarantee the witness will accept.",
  "After a miss · She keeps the key. A night porter has a duplicate. Offer the players a choice between finding him now and coming back with written permission."
 ],
 29:[
  "Cross the flooded lobby",
  "Count squares · On a five-foot grid the dry route takes six squares. At the ordinary allowance of five, you stop one square short. Tell the GM where you end the turn.",
  "Choose another route · Four squares cross the water. Ask what might happen to the photographic plates in your satchel before choosing the shortcut.",
  "Under variable movement · DEX 55 and SIZ 50 give 35 feet. You can walk the dry route with five feet to spare."
 ],
 30:[
  "The last ferry to Cebu",
  "Outbound · Mara carries the passenger list. Ellis keeps the wireless. They agree to meet at the pier office if the ferry turns back.",
  "Change of plan · The wireless receives a reply in Mara’s own voice. The GM asks who has the list. The actual carrier can challenge the reply with a detail missing from the office copy.",
  "At debrief · Record the last confirmed transmission and who heard it. The next team can check the pier log against that time."
 ],
 31:[
  "Two hits, two separate pools",
  "First hit · A physical hit spends 2 of 5 armor charges. The shield stays full.",
  "Second hit · An energy hit tests the shield. A half result spends 2 shield charges. The remaining 3 armor charges stay untouched."
 ],
 32:[
  "Read the result",
  "Try 62 · Select HE, refill Tier I and try 62. The hit costs 4 HP and leaves 3 charges. Switch to AP and refill for a fair comparison. It now costs 7 HP and leaves 2.",
  "Last charge · With one charge left you still roll. The pool stops at zero, even if the usual cost is higher."
 ],
 33:[
  "Read the equipment card",
  "Before the scene · Check the required skill and whether the item has uses, ammunition or a cooldown. Note who is carrying it and which form is active.",
  "Example · An Agent with a dry camera can preserve the image in a mirror. If the only flashbulb is spent, ask what another light source would reveal before rolling Photography."
 ],
 34:[
  "Keep ammunition in two places",
  "Loaded · An empty revolver has no shots available. A box in the satchel adds compatible rounds to the reserve when you transfer it. It does not fill the cylinder.",
  "Reserve · With 2 of 6 loaded and 9 spare, a reload moves 4 rounds. Record 6 loaded and 5 spare. The total is still 11.",
  "Special forms · Check the active form before spending anything. If a relic requires an offering, an ordinary packet cannot meet that requirement."
 ],
 35:[
  "Choose the shot before rolling",
  "At 45 feet · A weapon with a normal range of 30 feet is in its Hard band. With a listed skill of 55, you need 27 or less.",
  "If you aim · Keep the same target. The bonus die changes which result you keep. Decide whether giving up movement is worth remaining in the open."
 ],
 36:[
  "One action, two results",
  "Rapid pair · Start at 6 of 6. Spend two rounds and make two checks. With a target of 40, kept results of 18 and 63 give one hit and one miss. Write 4 of 6 on the weapon.",
  "Reaction · Compare the defender’s one Dodge result with each hit. Only surviving hits can spend protection charges."
 ],
 37:[
  "Who goes first?",
  "Example · Two Agents have DEX 55. Their tiebreak dice show 72 and 16. Read the totals as 55.072 and 55.016. The first Agent acts earlier. DEX 56 beats both.",
  "Before passing play · State your final position, the action you spent and whether you have already reacted this round. The GM can now move to the next participant."
 ],
 38:[
  "Why the tie matters",
  "44 against 60 · The attack is Regular. A Dodge of 32 against 45 is also Regular, so the defender wins. No armor charge is spent.",
  "Change one decision · Try Failed Dodge. Now the shot reaches the vest. Compare both the HP line and the remaining charges."
 ],
 39:[
  "Defend or fight back?",
  "Dodge · A Hard Dodge stops a Hard, noncritical hit. A Regular Dodge does not. Say which reaction you are spending before the GM resolves the card.",
  "Fight back · In a close exchange, matching the attacker’s grade is insufficient. A Hard counter can beat a Regular attack. Check who takes the damage before applying it.",
  "No reaction left · If you already used a reaction this round, tell the GM. An active defense pool can still protect you."
 ],
 40:[
  "Resolve more than one hit",
  "Example · Two physical hits reach a vest with 2 charges. The first deals 5. A successful half result reduces that to 3 and empties the vest. The next hit deals 4 in full.",
  "Ward · The exchange now totals 7 damage. A fresh Veil Ward absorbs 3 once. The Agent loses 4 HP and clears the ward.",
  "Final entry · At 12 HP before the exchange, record 8 HP, no armor charges and no ward. Leave shield charges alone."
 ],
 41:[
  "Which loss counts?",
  "One injury · Maximum HP 13 gives a major wound threshold of 7. A hit worth 9 reduced to 5 by armor stays below that threshold.",
  "Separate injuries · Losing 4 and then 3 still lowers HP by 7. Neither loss alone reaches the threshold. Check the downed state separately if HP reaches zero.",
  "Record the cause · Name the injury and the round. This lets the group tell which wound has already received aid."
 ],
 42:[
  "After the rescue",
  "At zero · Under the injury rules, mark the round the countdown began. Tell the table how many rounds remain and which ally can reach the patient.",
  "After a successful check · A roll of 3 on the recovery die raises an Agent from 0 to 3 HP. Clear the conditions the treatment ends. The major wound still needs attention.",
  "Before the next case · Record any lasting restriction and who will review it. A second dressing cannot restore more HP from the same wound.",
  "One night later · After a safe night and a successful Medicine check, clear the major wound. Record current HP separately."
 ],
 43:[
  "Resolve the sighting",
  "The GM states the loss · A notation of 0/5 means no loss on success and 5 on failure. If dice are listed, roll only the expression for the outcome you got.",
  "Use the current value · At 42 Sanity, 42 passes. A 43 misses and leaves 37. The next check uses 37, even if the maximum is 99.",
  "When the loss varies · With losses of 1/1d6, a success at 42 leaves 41. On a failure, a die showing 3 leaves 39. Apply only one loss.",
  "Ask the player · “Do you want to describe what the reflection does, or shall we cut to the corridor?” A player can pause the scene before any further description."
 ],
 44:[
  "Write a playable trigger",
  "Example · After the portrait moves, Ellis cannot bear to face a covered mirror. The player chooses how to show that fear.",
  "Later · A bright window alone need not trigger the effect. Agree when the penalty matters. If the table fades out the scene, record the outcome without asking for a performance.",
  "At recovery · Ask Ellis what has become easier. Write down which effects have ended and which still matter next session."
 ],
 45:[
  "A skill check or a gift?",
  "Ask what changes · Recognizing a supernatural trace may call for Spirit Awareness. Moving a closed drawer from across the room uses a gift.",
  "Spend once · With 5 Focus and a cost of 2, mark 3 remaining when you attempt the gift. An ordinary failure does not restore the cost."
 ],
 46:[
  "Read the casting record",
  "Target · Use Regular Channeling 65 for this exercise. A 32 earns a Hard success. Apply an extra effect only if the selected gift describes one.",
  "At the table · The GM handles movement and resistance. This practice tracks the basic cost. Apply optional critical refunds, backlash and cooldowns separately if your group uses them."
 ],
 47:[
  "Choose a legal target",
  "Loose object · A 10 lb dispatch box sits 25 feet away. Telekinesis can move it 15 feet toward the Medium. It ends 10 feet away, still beyond an ordinary hand’s reach.",
  "Change one detail · If the box is bolted down, the loose-object condition fails. Ask the GM whether the key on the desk is free to move instead. Confirm the target before paying Focus."
 ],
 48:[
  "Four questions at the landing",
  "Memory · Who last handled the ticket? Psychometry can show a moment from that person’s past.",
  "Presence · Is someone still here? Spirit Sight can reveal a nearby trace. It cannot promise a name.",
  "Danger · If you need to protect yourself, choose Veil Ward. If you need to force a path past one visible threat, check Kinetic Pulse and its distance. Each is a separate attempt with its own cost."
 ],
 49:[
  "Timing the rescue",
  "Before entry · Lantern of Salt can establish that something crossed the threshold. Ask where the trail begins and ends.",
  "During the escape · Hush hides footfalls, but a porter looking down the hall can still see the runner. Ask about cover before crossing.",
  "Afterward · A standing ally at 11 of 12 HP gains only 1 from White Thread. Mark that wound as treated by the gift."
 ],
 50:[
  "Keep the caster and subject clear",
  "Binding Thread · Put a marker on the caster naming the entity. Ask the GM for its Willpower result. If it fails, record the moment movement returns.",
  "Black Glass Hex · Mark the next attack that qualifies, then clear the effect when it is used or expires. A second hex adds no further die.",
  "Optional costs · Record a critical refund after paying the cost. At 4 Focus, a cost of 3 and refund of 1 leave 2."
 ],
 51:[
  "A rite at Room 12",
  "Anchor · The register still carries the dead guest’s signature. One Agent identifies it.",
  "Object · Another brings the pen the guest used. A third reads aloud the exact time of arrival.",
  "Closing check · At Ritual Knowledge 45, Hard requires 22 or less. Record 2 Focus spent and note who will watch the door at dawn."
 ],
 52:[
  "Run a controlled scene",
  "First observation · The extra doorway appears whenever the lift passes the second floor. Leave the lift still and ask another witness to watch the wall.",
  "Second observation · The door remains shut until a voice calls from within. Ask what happened first. The answer helps distinguish a repeated trigger from a deliberate invitation."
 ],
 53:[
  "A condition needs an ending",
  "Onset · “Grappled by the figure in the lift, round two.” Name who imposed the restriction and the action it prevents.",
  "Attempt · Spend an action to try to escape. At STR 50 a 50 passes a Regular test. A 51 leaves the hold in place.",
  "Clear it · On success remove the marker and tell the next player where the Agent stands. The action spent escaping is still spent.",
  "Change of scene · If the figure vanishes first, the GM can end the hold immediately. Remove that condition and check whether any other effects still apply."
 ],
 54:[
  "Keep three separate entries",
  "Location · The outer rail district is Unsafe. That designation tells the team how to approach it.",
  "Sighting · A silhouette in an empty carriage is an observation. Its identity and intent remain open questions.",
  "Agent · The witness now fears train whistles. Record the agreed trigger on that Agent’s sheet. Do not attach it to everyone in the district."
 ],
 61:[
  "A request for sanctuary",
  "Report · “The last passenger is a fae child. The conductor is afraid to share a cabin.” The branch offers shelter to both. The team can arrange separate interviews after arrival.",
  "Keep the accounts separate · A passenger can describe a breach outside the haven. Record the location of the event and the location of the interview."
 ],
 62:[
  "Read the edge of a zone",
  "Before travel · Mark where the designation changes. Nevada outside Site 51 and the sealed area itself are different destinations.",
  "At the boundary · Ask the local office for its last reliable contact and agreed return time. If the signal fails, follow the withdrawal plan. The team can still investigate reports from a safe base.",
  "Example · An escort clears your team for a meeting at the gate. Entering the sealed site still requires separate authority."
 ],
 63:[
  "What counts as a second report?",
  "One source · Three newspapers repeat a single wireless message. Record the message once. The papers tell you how far the story spread.",
  "Independent confirmation · A separate station logs the same pulse at the same time. Ask for its original record and the operator’s name.",
  "Next step · Compare the clocks before circulating a correction. Pass the two reports to the office responsible for the designation."
 ],
 64:[
  "A sealed archive in a critical district",
  "Permissions · A warrant opens the archive under escort. It says nothing about the route home.",
  "Exit plan · Ask the specialist team which signal means immediate withdrawal. Give the office a copy of the route before the team enters."
 ],
 65:[
  "Read a treatment card",
  "Check first · Name the patient, the affected track, the missing points and the use you will spend. A dressing restores HP. It cannot restore Focus.",
  "Then apply the cap · If the patient is at 11 of 12 HP and the die shows 4, only 1 point returns. Record the use and the wound. The other 3 points do not carry forward."
 ],
 66:[
  "Compare two outcomes",
  "Medical supply · On a completed failure, cross off the use and leave the patient’s track unchanged. On a success, roll the amount and apply the maximum.",
  "Gadget · Read the effect and when you may use the device again. Keep the item after the check. The practice above leaves both your kit and your patient unchanged."
 ],
 67:[
  "Two entries from the issue desk",
  "Tailor’s repair case · A Tier I vest has spent 4 of 5 charges. An Agent passes Armor Repair and rolls 2 on the d3. Reduce spent charges from 4 to 2. The vest now has 3 available. Leave the shield alone.",
  "Dawn prism · Check the item’s requirements and roll Instrumentation. On a success, roll the listed energy damage and let the GM resolve the target’s shield. Physical armor cannot absorb it.",
  "After either attempt · Note the scene, operator, result and when the item is available again. A second Agent taking the case does not begin a new scene."
 ],
 68:[
  "Complete a treatment record",
  "Starting entry · “Room 12, second watch. Ellis has 8 of 12 HP. The kit has two dressings. Mara has First Aid 35.” Identify which injury you are treating before spending the use.",
  "If the check is 35 · Success on the boundary. The recovery die shows 3. Write 11 of 12 HP, one dressing left and the name of the treated wound.",
  "If the check is 36 · The attempt uses a dressing and leaves Ellis at 8 HP. No recovery die follows. These are alternative outcomes for the same attempt.",
  "Close the entry · Record conditions separately. Restoring points does not by itself settle a lasting injury. Check the recovery rule in Chapter 14.",
  "Before moving on · If the patient started at 11 HP, the same roll would restore only 1 HP. Unused healing never becomes extra HP."
 ],
 69:[
  "Set a fair consequence",
  "Tell the players · “The last launch leaves in ten minutes. You can copy the names or search the office. Searching risks missing the boat.”",
  "After a miss · Let the launch depart audibly. The Agents still have the names. Ask who knows another way across.",
  "At a pause · Stop the scene, check what to change and resume only when the group agrees."
 ],
 70:[
  "Prepare the lift mystery",
  "Fact · The guest reached a floor erased from the new plans. The old lift cable still has a stop there.",
  "Three leads · The porter heard a sixth bell. A photograph shows one more window. A rent receipt lists a tenant in Room 601.",
  "At midnight · The bell rings again. Let players choose whether to ride the lift, find the stairs or wait beside the window. Each route should change what they learn first.",
  "If nobody boards · Slide the receipt under the lift doors. Someone upstairs has just paid for another night."
 ],
 71:[
  "Before the first player joins",
  "GM · Open the intended scene and inspect it from a player’s perspective. Check which doors, notes and tokens the player can see.",
  "Player · Select your own token. Compare its name and HP with the open sheet. If either differs, check ownership and the selected token before rolling.",
  "First test · Open a familiar skill together. Compare the target on the card with the sheet and confirm the intended audience."
 ],
 72:[
  "Keep optional effects separate",
  "Dealer · Confirm the game, seats and outstanding bets before dealing. If you reset a hand, check balances before opening the next one.",
  "GM · A visual transformation changes what players see. Apply any approved change to a trait or condition on the sheet and record when it ends.",
  "Before leaving · Verify one seat against its closing balance and one altered trait against its original value. Save the agreed results."
 ],
 73:[
  "Transfer without losing a session",
  "Before import · Decide which copy contains the latest play. Save a separate export of that copy. Identify the Actor by name, branch and type, especially if the world has two Agents with the same name.",
  "At comparison · Check current and maximum HP, Sanity and Focus. Compare one trained skill, weapon ammunition and a distinctive note. Cancel if the incoming file lacks anything you still need.",
  "After import · Open the Actor and check those values again. Select its token and confirm the dashboard follows it. Keep the backup until the player and GM agree the transfer is complete.",
  "Example · The incoming revolver shows six rounds. The player fired twice and never reloaded. Check the session record before replacing the copy that shows four."
 ],
 74:[
  "Which copy should I edit?",
  "In a browser · Save the character, export it and keep the file with the case date. Browser storage belongs to the current profile.",
  "At a table · Agree who will export the end-of-session copy. Compare that file with the website version before choosing whether to update an existing record or open a separate copy.",
  "If both files changed · One copy may have the new case notes while the other has the right ammunition count. Keep both exports, reconcile those fields and check the saved sheet before the next session."
 ],
 75:[
  "Resolve one turn in order",
  "Declare · State the goal, skill, target and risk. Account for range and any dice before rolling.",
  "Compare · Keep the correct percentile result, check whether it passes, then read its grade. Offer a legal reaction before calculating damage.",
  "Record · Apply protection, HP and any conditions once. Mark ammunition and the action spent. Pass play to the next participant.",
  "Example · An attacker rolls 23 against 50. A defender rolls 19 against Dodge 40. Both earn Hard successes. The Dodge wins the tie, so no damage or armor charges apply."
 ],
 76:[
  "Terms that are easy to confuse",
  "Rating and target · The rating belongs to the Agent. The target is the highest passing result for this attempt.",
  "Cost and effect · A cost can be due even if the check fails. The effect describes what changes when it works.",
  "Mark and star · A mark records a skill for debrief under the optional advancement rule. A star pins it for quick access. Clearing the mark leaves the star in place.",
  "Target and grade · With a rating of 50, a Hard task needs 25 or less. A roll of 26 fails. A roll of 10 succeeds at Extreme."
 ],
 77:[
  "Read across a row",
  "A rating of 45 · Hard uses 22 and Extreme uses 9. A 23 can pass a Regular task and still fail a Hard one.",
  "If your rating is missing · Divide by 2 or 5 and drop the fraction. With a rating of 3, Extreme gives zero. Change the circumstances before rolling."
 ],
 78:[
  "Read the distance before rolling",
  "At the boundary · A target 60 feet from a weapon with 30 feet of normal range is still in the Hard band. At 61 feet it enters Extreme.",
  "Choose the skill · With Handguns 45, the targets are 45, 22 and 9. At 60 feet a roll of 15 hits. At 61 feet the same roll misses.",
  "A shorter limit · If the card gives a shorter maximum, respect it. Pick another position or action if the target is beyond that limit.",
  "Next step · Ask about cover, agree on bonus or penalty dice and wait for any eligible reaction before deducting HP."
 ],
 79:[
  "Read these as projections",
  "The examples use the printed characteristics. Current resources and equipment can differ. After an approved change, check the affected maximum and keep the actual current value on its own line."
 ],
 80:[
  "Rebuild the two values",
  "Major wound · Use half the maximum HP rounded up. At 12 HP the threshold is 6. At 13 it is 7. Compare with a single loss after protection.",
  "Resistance · Add POW and Willpower, divide by two and round down. With POW 50 and Willpower 55, the sum is 105. Half is 52.5, so record 52.",
  "If scores change · An approved increase to POW 55 makes the average 55. That increase also changes the projected Focus limit. Review both entries before saving.",
  "At the table · Check whether the GM has set an override. Write down the new derived number separately so the group can recover it when that override ends."
 ],
 81:[
  "An unsigned telegram",
  "Spot Hidden can reveal pressure marks on the next sheet. Evidence Analysis can link them to the missing line. Ask which question the Agent wants answered first."
 ],
 82:[
  "A disputed date",
  "History can place the stamp in its period. Accounting can show that no fare was collected that year. Decide which claim you can support with the records at hand."
 ],
 83:[
  "A stranger at supper",
  "Etiquette helps you choose the seat that lets you overhear the host. Language lets you understand the toast. Ask which uncertainty matters before rolling."
 ],
 84:[
  "A crossing at dusk",
  "Navigate locates the ford. Survival judges whether the group can shelter there overnight. Swimming becomes relevant only if someone enters the water."
 ],
 85:[
  "A stopped clock",
  "Mechanical Repair tests the movement. Photography preserves the original positions of the hands. Decide which evidence could change if you begin repairs first."
 ],
 86:[
  "Check the item first",
  "A card naming Handguns uses that rating. The general Firearms entry applies when the card names it. Confirm which appears on the attack before comparing a roll."
 ],
 87:[
  "Spend a reaction",
  "An equal Dodge can stop a noncritical hit. Fighting back requires a close exchange and a better grade. Once spent, that reaction is gone for the round."
 ],
 88:[
  "A trace in the stairwell",
  "Spirit Awareness can help identify a presence. Activating Spirit Sight instead requires the gift, its Focus cost and a Channeling check. Record which you used."
 ],
 89:[
  "A cold line across the floor",
  "What is present? · Ask about Veil Perception when a threshold seems out of place. If you have photographs from both sides, Supernatural Investigation can test how the two accounts fit.",
  "What changes? · A point of Forbidden Knowledge affects the projected Sanity ceiling. A successful check against the skill does not itself grant that point.",
  "What is permitted? · Ask which wards your Agent knows before attempting Wardcraft. A printed skill does not grant a Medium’s gifts."
 ],
 90:[
  "Before you close the file",
  "Return the evidence · Give the GM one observation the team verified, one theory it rejected and one question that remains open.",
  "Reconcile the sheet · Cross off consumed supplies. Record remaining rounds and defense charges. Review HP, Sanity, Focus and conditions with their triggers and expiry.",
  "At the debrief · Resolve each agreed skill mark once, log any approved training, and record the next lead under Notes. Keep a dated copy of the sheet.",
  "Opening next session · “Room 601 has been empty since the fire. Who paid last night’s rent?” Ask the player holding the receipt who they will visit first."
 ]
}
