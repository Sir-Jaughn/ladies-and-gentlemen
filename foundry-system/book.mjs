import {zoneText,elba,zonesOf} from './zones.mjs'
import {catalog,measures,derive,defaults} from './ledger.mjs'
import {powers} from './rules.mjs'
import {moves} from './exchange.mjs'
const original=[
['Introduction to Ladies & Gentlemen',
'One player is the Game Master. Everyone else plays an Agent. The GM describes what has changed, asks what each Agent does and calls for a check only when a failure will change the situation. Say what is at stake before rolling. Take turns leading scenes so every player has a stake in the mystery.',
'The inn keeps two registers. One lists its guests. The other lists the people who will take their places. Decide whose name you would risk writing in the second book.',
'This edition preserves the 0.2 table rules. Sections marked House are optional 0.3 additions. Some are enabled in the tools by default. The GM can override a result or adjust a track to use a different agreement.'],
['The World and Setting',
'Blackwood, October 1932. Telegraph wires sing above a rain-dark road. At the Ladies & Gentlemen Inn, strangers can order a meal, a room or a discreet investigation. A pocket watch stopped at thirteen minutes past twelve identifies an Agent to the night staff.',
'The Veil separates a place from its memory of itself. Evidence of a breach comes in pairs. A wedding photograph changes, then a witness remembers the new bride. Let the players decide which account to trust. Agree on boundaries for horror before play.'],
['Character Creation',
'Choose a name, an occupation and a calling. Describe a person you would come back for, a lie you tell at work and one item you refuse to leave behind. Use the printed scores or a starter Agent. A fresh Agent has 12 HP, 65 Sanity, 10 Focus and a service revolver.',
'House · In Point buy, distribute 465 points across nine scores from 1 to 99. Manual lets you enter agreed scores. Rolled uses 3d6 × 5 per trait, except Size, Intelligence and Education, which use (2d6 + 6) × 5. Add 20 to two occupational skills and 10 to three other skills. Keep ratings between 1 and 99. Write down the original values. Obtain GM approval before using calculated resource limits.'],
['Characteristics and Derived Statistics',
'STR measures force, CON endurance, SIZ mass, DEX coordination, APP presence, INT reasoning, POW conviction, EDU training and LUCK fortune. A check against a characteristic works like a skill.',
'House · HP limit = floor((CON + SIZ) / 10) + 2. Focus limit = floor(POW / 5). Sanity ceiling = 100 minus Forbidden Knowledge. Keep all limits at least 1. Current points remain separate. New projections never refill existing tracks. The GM may apply limits or override individual values.',
'House · STR + SIZ below 75, 125 or 165 gives Build −1, 0 or +1 respectively. At 165 or above use +2. Add Build to close attack damage. Carry 2 × STR pounds. Base Dodge is half DEX rounded down. Trained Dodge remains independent until the GM adopts the projections. Resistance is the rounded-down average of POW and Willpower. Initiative uses DEX.',
'Example · CON 60 and SIZ 50 give 13 HP. At 13 maximum HP a single loss of 7 is a major wound. POW 65 gives 13 Focus.'],
['Occupations and Callings',
'Your occupation explains access. A reporter might enter a press room while a physician can request a postmortem. A calling describes your approach. Investigators reconstruct, Enforcers protect, Scholars interpret, Physicians treat and Scouts range ahead. Mediums can spend Focus to channel.',
'With GM approval, open Abilities to use your calling’s talent. The GM checks timing and applies the result. Intercept is a reaction once per round. Other talents take one action once per scene. A failed attempt spends that opportunity.',
'Example · A Medium touches a locked desk. Afterimage tests Spirit Awareness for a trace of a crossing. To lift the key instead, use Telekinesis, roll Channeling and spend 2 Focus.',
'House · Once per case a contact from your occupation will answer one concrete question in exchange for a favor. The GM names the price before you agree.'],
['Skills and Specializations',
'Use the narrowest appropriate skill you have agreed on. Spot Hidden notices a scratch. Forensics identifies the tool. Investigation connects its owner to another scene. Fighting and Firearms remain available for existing equipment. A weapon using Handguns tests Handguns even if Firearms is higher.',
'In the builder, choose Change to search by name or description. Picking an assigned skill swaps the two bonuses. Pin the five to Favorites or choose them individually later. On the sheet, the Calling filter shows the original class recommendations. Star a frequent check. Add a custom specialization with a name and a rating approved by the GM. Default ratings appear in the compendium.'],
['Percentile Dice Mechanics',
'Roll 1d100. At or below the target succeeds. A printed 00 represents 100. A successful 01 is critical. A 100 is a fumble. Describe success in the terms promised before the roll. On a fumble add a complication that follows from the action.',
'Example · An Agent with Locksmith 25 rolls 24. The desk opens. At 73 it stays locked and the watchman hears the attempt. At 100 the key also snaps.'],
['Difficulty and Success Levels',
'Regular uses the full rating, Hard half and Extreme one fifth. Drop fractions. Compare against the required target first. Then grade a successful result from the original score. A target of zero is impossible without changing the circumstances.',
'At 65 the thresholds are 65 / 32 / 13. A 28 is Hard. A 40 on a Hard task fails. Reserve Extreme for extraordinary obstacles such as reading a reflection in a shaking mirror.'],
['Bonus and Penalty Dice',
'Cancel opposing dice one for one. Limit the remainder to two in either direction. Roll a single units die and one tens die plus each extra tens die. Use the lowest full number with a bonus or the highest with a penalty.',
'Units 0 with tens 0 and 4 produces 100 and 40. A bonus keeps 40. A penalty keeps the fumble. Never reroll the units when comparing alternatives.'],
['Opposed Rolls',
'Compare success grades. Critical beats Extreme, then Hard, Regular and failure. In combat a Dodge of equal grade wins against a noncritical hit. Fighting back must strictly beat the attack and is restricted to close exchanges. An incoming critical cannot be reacted to.',
'House · Outside combat a tie preserves the situation. If both sides fail while wrestling for the register it falls between them. Ask who reaches for it next.'],
['Luck and Pushed Rolls',
'House · Once per scene, after a failed ordinary investigation check, reduce LUCK point for point to reach the required target. Keep at least 1 LUCK. A 48 against 42 costs 6. Record the change manually.',
'Alternatively describe a riskier method and roll again once. Agree on a serious consequence before pushing. Failure might alert the entire house. Never push a fumble, attack, reaction, Sanity test or power, and never combine a push with spending Luck.'],
['Investigation and Evidence',
'House · Give the essential lead when an Agent searches the right place. Use checks for speed, safety or detail. Record where the evidence came from, what it proves and what remains conjecture. Draw a connection only when you can explain it.',
'Example · A carriage receipt always identifies a street. Appraise dates its ink to tomorrow. A failed roll still reveals the street but costs a segment on the midnight clock.'],
['Social Encounters',
'Ask what the witness wants and what they fear. Choose Charm for goodwill, Persuade for a reasoned offer, Fast Talk for a momentary distraction or Intimidate when compliance will cost trust. A success obtains the stated concession within the witness’s power.',
'House · A Hard success also reveals a reservation. On a failed threat the witness tells a rival. A social roll never decides how another player must feel.'],
['Movement and Exploration',
'The ordinary allowance is 25 feet each turn, or five squares on a 5-foot map. The GM judges obstacles, sight lines and vertical distance. Declare your route before crossing danger. An aimed shot gives up movement.',
'House · For variable movement use 35 ft if DEX exceeds SIZ, otherwise 25 if STR is below SIZ, otherwise 30. Retreat announces this allowance. The GM moves or approves movement. Count difficult ground twice.'],
['Combat and Initiative',
'Use DEX plus 1d100 divided by 1000, highest first. DEX 55 with 72 gives 55.072. Each turn grants movement and one action. Reloading, escaping a grapple, retrieving a weapon, attacking and channeling each use an action. The GM tracks actions and rounds. A rapid pair is one action.',
'Quick needs a single target and measurable range. Tactical lets you set range, approach, cover and dice. Choose a reaction from the attack card before the GM resolves. One reaction per round, spent even on a failure. One Dodge checks both shots separately.',
'House · Parry and Block use their own skills and the Dodge tie rule in close combat. Aim grants a bonus on the next shot without stacking with Aimed shot. Taking cover imposes at least one penalty on an incoming shot. These markers expire at the next round or can be removed by hand.'],
['Weapons and Ammunition',
'Check the selected weapon’s skill and reach. At its normal range or less shoot at Regular, up to double at Hard and up to four times at Extreme. Beyond that, move closer. A shorter listed maximum takes precedence. Partial cover costs one die and heavy cover two. Each shot spends a round even on failure.',
...Object.values(moves).map(m=>m.name+' · '+m.help),
'Reload only the missing rounds from reserves. A revolver at 2/6 with three spare becomes 5/6 with none spare. House · A shot at or above the malfunction rating jams the weapon and fails. Finish a declared pair, then spend an action clearing Jammed. Respect listed attacks and reload costs manually across actions. A critical attack adds 2 damage.'],
['Armor and shields',
'Physical hits test armor. Energy hits test shields. Armor Rating (AR) is your highest equipped armor tier, or 0 without armor. Each defense uses its strongest piece. Tier I holds 5 charges, Tier II holds 10. Changing gear keeps the spent count.',
'Roll once for each damaging hit after reactions. Standard uses 1d2. A 1 halves damage and costs 2 charges. A 2 deals full damage and costs 3. Round damage up.',
'HE (high explosive) halves on 01–65. AP (armor piercing) halves on 01–25. Roll 1d100. Higher rolls deal full damage. Costs stay 2 or 3. One last charge still grants a roll. At zero, take full damage without rolling.',
'Example · An HE hit for 7 rolls 62. Take 4 damage and mark off 2 charges. The same roll with AP deals 7 and costs 3.'],
['Damage and Injuries',
'Subtract net damage from HP, never below zero. At zero an Agent is down and cannot act. Resolve each exchange only once. Remove Grappled after a successful Strength action. Recover a disarmed weapon with an action.',
'House · A single loss of at least half maximum HP rounded up adds Major wound and Bleeding. At zero add Unconscious and Dying. At the end of each bleeding turn the GM applies one point with Tick bleed. At zero start a three-round rescue countdown. Agree on the consequence of expiry together.'],
['Healing and Recovery',
'House · Spend an action within reach and roll First Aid. Success lets the GM stabilize the patient, stopping Bleeding and Dying, and restore 1d4 HP once per wound. Clear Unconscious only when HP is positive. Medicine and a safe night remove a major wound on success. Apply recovery through Adjust.',
'A full night in safety restores Focus to maximum. The player records the change. Returning to an unsafe room at the inn may restore nothing.'],
['Sanity and Psychological Horror',
'Check against current Sanity, capped at 99. The GM chooses separate losses for success and failure. A check at 42 with losses 0/5 and a roll of 63 leaves 37. Use Psychology for private GM checks, recovery and the confidential event history.',
'House · Positive loss brings Fear, 5 or more temporary insanity, 10 or more indefinite insanity and reaching zero a breakdown. The GM may substitute panic, trauma, a phobia, mania, hallucinations, corruption or supernatural influence. Agree on the fictional symptom. Apply one penalty when its trigger matters. A safe conversation ends temporary panic. A recovery scene and a successful Psychology check restore 1 Sanity and allow review of a lasting condition.'],
['Mediums and Supernatural Powers',
'Mediums and Entities may channel. A plain skill check spends nothing. Select an ability to spend its Focus on the attempt even when the roll fails. Use Channeling at Regular for the ten standard gifts. The GM verifies targets, movement, clues and damage. A ward protects the caster. Track Binding Thread on the caster and name the bound subject.',
...Object.values(powers).map(p=>p.name+' · '+p.cost+' Focus · '+p.desc+(p.cooldown?' House cooldown until the next round.':'')),
'House · A successful critical with a standard gift refunds 1 Focus. A fumble also costs 1 Sanity. Custom powers may require a higher difficulty and a Sanity cost on every attempt. Resolve their written consequences with the GM. Clear scene effects manually.'],
['Rituals and Forbidden Knowledge',
'House · Identify an anchor, obtain a sympathetic object and speak a true detail of the event. Each step requires a distinct Agent or a new scene. Test Ritual Knowledge at Hard as the circle closes. Spend 2 Focus manually. Success seals one manifestation until dawn.',
'Failure advances midnight and invites an echo. An Agent may accept one point of Forbidden Knowledge to learn what was missing. Recalculate the projected Sanity ceiling and discuss whether to apply it.'],
['Equipment and Inventory',
'Ammunition · Transfer one packet to a compatible reserve, then reload. Select the load in Tactical or set the default in Weapon properties for Quick. Track special effects by hand.',
'House · Above twice STR in pounds, take one penalty die on physical checks. Dropping a heavy bag frees both hands. A dry flashbulb camera can document a manifestation with Photography. A spent bulb must be replaced.'],
['Character Advancement',
'House · Mark a skill after its first meaningful success in a case. At the debrief, roll 1d100 for each mark. If the result exceeds the skill, add 1d6 up to 99. Clear the mark either way. Use raw dice and edit the rating with the GM.',
'Worked roll · Ada rolls 72 against Research 55. She rolls 4 on the improvement die and records 59. On a roll of 55 or less she would keep 55. Clear the mark in either case.',
'On the sheet · Use the check in Skills to mark a success. The star pins a favorite. Open Journal to find the marks at debrief, then edit the ratings in Skills and save the sheet.'],
['Gadgets and Field Medicine',
'Choose a patient or a device, then meet the requirement on its card. Roll 1d100 at or below the listed skill. Spend one medical use on a completed attempt. A failed check gives no recovery. A canceled check costs nothing.',
'On success roll the recovery die. The GM restores HP, Sanity or Focus up to the patient’s maximum. Treat a wound or episode once. Use the item’s die instead of adding a second First Aid roll.',
'Example · A medic rolls 28 against First Aid 35. A field dressing rolls 3 on 1d4. The patient at 8/12 HP returns to 11/12.'],
['Game Master Guidelines',
'Agree on limits, a pause signal and whether to fade out any scene. Keep pressures fictional. Offer at least two routes to the truth. On a failed check change time, exposure or trust. Avoid making one failed test the end of the investigation.',
'Declare the intended difficulty, wait for reactions and then choose Resolve. Review the recipient on a counterattack. Record exceptional rulings in the journal. The GM controls the passage of time, lasting injuries and the meaning of visions.'],
['Campaign and Case Management',
'Prepare a missing person, an impossible fact and three leads. Keep secrets in GM-only entries. Create a team case with its objective. Reveal evidence only when found. Never put a hidden answer in a public attachment or a player-facing title.',
'House · Use the six-position midnight clock. At two the telephone rings from an empty room. At four a familiar name vanishes from the register. At six the manifestation enters. A meaningful delay advances one segment. Record what remains unresolved when the case closes.'],
['Foundry VTT Instructions',
'Install on Foundry v14 using the manifest in Downloads. Create a world, then use GM → Starter case. Activate a map and grant ownership of an Agent. The starter maps begin fully visible. The GM should review the journal before admitting players.',
'Shift+L toggles the movable dashboard. Double-click its header to recenter. Star a skill on the sheet or dashboard. Drag pinned buttons to reorder them. The dashboard shows the adjusted target before a check. Use Abilities for talents and gifts. Select a token to focus. Token settings → Change token updates the prototype and linked copies. For unique NPCs leave independent copies alone.',
'Save your website sheet and choose Export JSON. In Foundry open an owned world Actor of the same type and choose Dossier → Import JSON. Review the comparison. Confirming downloads a backup before replacing the sheet and inventory. Journals stay in the world. Use a trusted file and a spare world for your first transfer.'],
['Website User Guide',
'Open My Dossiers to start locally or sign in for a cloud roster. Use the builder, inspect projected scores, then save. Unsaved edits stay in the current editor. Export before switching devices. Upload a schema 1 dossier to transfer a character. Matching identifiers require a replacement decision.',
'Send your account ID to your GM privately. After being added, refresh your campaign list. Assigning a sheet lets that campaign’s GM read and edit it. Personal journals are separate. A cloud change does not update an open Foundry world. Export and import when changing tables.'],
['Quick Reference Tables',
'Roll at or below target. Grade against the original rating. A successful 01 is critical. 100 fumbles. Dodge ties win against noncritical hits. Fight back must beat the attack. Resolve only after defenses.',
'The tables below give the standard thresholds, distance bands and a fresh Agent’s calculated values.']
]
export const tables=[
 [['Rating','Regular','Hard','Extreme'],...[15,25,35,40,45,55,65,75,85,99].map(n=>[n,n,Math.floor(n/2),Math.floor(n/5)])],
 [['Distance','30 ft firearm','Difficulty'],['Up to range','≤ 30 ft','Regular'],['Above range to 2×','31–60 ft','Hard'],['Above 2× to 4×','61–120 ft','Extreme'],['Above 4×','>120 ft','Move closer']],
 [['Projection','Value'],...Object.entries(derive(defaults())).map(([k,v])=>[measures[k],v])],
 [['Skill','Family','Starting %'],...Object.values(catalog).map(c=>[c.name,c.category,c.base])]
]
export const introduction=[
 "Start Here · Your first ten minutes",
 "01 · Welcome to Blackwood. You are an Agent in a worldwide organization investigating the impossible. A guest has vanished from the inn. What did the clock sound like?",
 "02 · A tabletop role-playing game is a conversation. You describe an action and the group discovers what happens. No acting experience is required.",
 "03 · Play one Agent. Choose a goal and ask a question. “I look under the clock for a way into the wall.”",
 "04 · The Game Master (GM) plays the other people and describes what your decisions change. Agree which kinds of horror to leave offstage.",
 "05 · Use a hundred-sided die (D100) or two ten-sided dice for tens and units. Two zeroes mean 100. Foundry can roll for you.",
 "06 · Roll at or below your rating. At Spot Hidden 55, a 42 succeeds. A Hard check needs 27 or less. Extreme needs 11 or less.",
 "07 · Open My Dossiers → Create a character. Choose a portrait and office. Choose Point Buy, Manual or Rolled scores and select your equipment. Review your kit and save.",
 "08 · Try Investigator for clues, Physician for care, Scout for travel, Scholar for archives, Enforcer for protection or Medium for spirits.",
 "09 · Follow a lead. Ask the clerk who last wound the clock. Record the answer and compare it to the register. A missed check may cost time.",
 "10 · A Medium can spend 2 Focus to try Telekinesis. Name a loose object within 30 feet, then use Abilities in Foundry to test Channeling.",
 "11 · If a monster answers, move a witness to safety. You may flee, study the signs or seal the doorway. Agree on the risk before rolling.",
 "12 · Export JSON from the saved dossier. In a Ladies & Gentlemen Foundry world open an owned Agent, choose Dossier → Import JSON and review the replacement. Select your token and press Shift+L to begin."
]
const sections=[
 [
  "Introduction and Setting",
  1,
  2
 ],
 [
  "The Organization",
  "The sign advertises supper and a bed. The clerk recognizes a stopped watch and quietly opens the international register. Your branch can provide equipment, local knowledge and a place to bring a witness.",
  "Example · A ferry passenger remembers a port that has never existed. Your team in Cebu requests the passenger lists from the last two ports. Which branch can corroborate the date?"
 ],
 [
  "Understanding the Game",
  "Roleplay starts with a choice. State what matters to your Agent, what they try and what they risk. First-person dialogue and third-person description work equally well. Offer another player a chance to change the plan.",
  "Example · My Agent leaves the witness by the fire and brings warm tea. I want her to trust us enough to describe the voice. The GM offers a free detail, then calls for Charm if the Agent asks for the key.",
  "Describe an intention and how you act. The GM sets stakes and difficulty. If success is certain, continue the story. Otherwise compare a D100 result with the relevant skill.",
  "Example · You hold the guest register to the light. You can read the name freely. Spot Hidden might reveal who wrote over it. A failure costs time while the ink fades."
 ],
 [
  "Character Creation",
  3,
  "Use the recommended package or customize your five trained skills. Set a branch and department. Talents require GM agreement. Only an admin can approve a custom item. Submit it under Equipment, then add it after approval."
 ],
 [
  "Characteristics and Resources",
  4
 ],
 [
  "Classes and Specializations",
  5,
  "Example · A Scout follows wet footprints through the inn while a Scholar checks the guest list. A Medium may spend Focus for a supernatural answer. Compare class profiles before committing."
 ],
 [
  "Skills and Proficiencies",
  6,
  "Example · Spot Hidden 60 gives 60, 30 and 12. A 28 is Hard. The scratches beneath the bookcase lead you to a concealed photograph."
 ],
 [
  "Dice and Success Levels",
  7,
  8,
  9,
  10,
  11
 ],
 [
  "Investigation and Evidence",
  12
 ],
 [
  "Social Encounters",
  13
 ],
 [
  "Exploration and Travel",
  14
 ],
 [
  "Equipment and Inventory",
  17,
  "Shotguns · Buckshot halves on 1 on 1d2. Roll 2d6 damage in normal range and 1d6 beyond. Slug deals 1d10+2 and halves on 01–35. Dragon’s Breath deals 1d8, outlines the target for a round and halves on 01–60. Use the Shotguns skill.",
  "Ladies & Gentlemen Certified · Choose a primary or alternate use with the GM. Use Check for tomes and gadgets.",
  "Field kit · Wear one piece per slot. Check reusable artifacts. Attack with damaging throws. Use other throwables and explosives. Crew weapons need GM approval.",
  "Choose Holy or Unholy to inspect a relic. The GM decides which relics appear in a case.",
  "In Foundry, use Change form in Inventory before the attack. A failed control save stops the attempt. A Sanity check or the Constitution roll after firing Retribution accompanies the attack. The GM chooses the consequence of a failure.",
  "Harkon needs an offering to reload and Horned One’s Bane needs a kill. The Son uses a round from each pistol. Separate the pair before reloading. Testament stays in your inventory.",
  23,
  16
 ],
 [
  "Combat and Defense",
  15,
  "Choose a move in Inventory → Attack. Switch modes in Signature weapon & tactics. Advance rounds in the combat tracker.",
  "After reactions, test each hit against its matching defense (chapter 12). A miss, a successful defense reaction or a non-damaging move costs no charges. Subtract a Veil Ward once from the remaining total, up to 3. Then record HP lost.",
  "In Inventory, set charges spent to zero when the GM approves a refill. The GM can change the half-damage chances in System Settings. Any chance other than 50% uses a percentile roll."
 ],
 [
  "Damage and Recovery",
  18,
  19
 ],
 [
  "Sanity and Psychological Horror",
  20
 ],
 [
  "Mediums and Supernatural Powers",
  "The Midnight issue adds four gifts. Lantern of Salt costs 1 Focus to reveal a crossing. White Thread costs 2 to help a conscious ally. Hush of Velvet costs 2 to silence an ally. Black Glass Hex costs 3 to hinder a foe. Open Abilities in the Compendium for range, resistance, duration and cooldown.",
  "Example · A Medium with 5 Focus casts White Thread. Channeling 55 beats a roll of 34. The Medium now has 3 Focus and the GM restores 2 HP to the ally, up to their maximum. Mark the wound so the same spell cannot help it again.",
  21
 ],
 [
  "Rituals and Forbidden Knowledge",
  22
 ],
 [
  "Conditions and Status Effects",
  "Record the cause, trigger and end of a condition. Inspect the condition beside your portrait. The GM confirms when it ends. Mark a temporary effect separately from a permanent scar.",
  "Example · A grappled Agent spends an action on Escape grapple and tests Strength. A disarmed Agent spends an action recovering their weapon. A bleeding Agent needs help before the next turn."
 ],
 [
  "Character Advancement",
  "Agents improve individual skills through fieldwork. Agree with the GM whether your table uses skill marks, training credits or both. There is no automatic increase to every score.",
  "Blackwood, case 17 · Ada spots two signatures in the hotel register written by the same hand. Her successful Research check gives the team a lead. She marks Research once. Finding a second match that night gives her evidence but no second mark.",
  24
 ],
 [
  "International Branches",
  "Choose the country where your Agent reports for duty. The atlas uses modern names for search and approximate historical jurisdictions on the map. The agency, incidents and office titles are fiction.",
  "A national branch reports to a continental directorate. Local and regional offices can call on research, containment and specialist teams. An international warrant goes to London.",
  zoneText('safe'),
  elba.note+' Alaska, Iceland, Madagascar, Latvia and Nepal are also sanctuaries.',
  zoneText('unsafe'),
  'Watch list · '+zonesOf('unsafe').map(z=>z.name).join(', ')+'. In Central Russia the outer rail district surrounds the Critical core.',
  ...['monitored','unknown','restricted'].flatMap(k=>[zoneText(k),zonesOf(k).map(z=>z.name+' · '+z.note).join(' ')]),
  zoneText('critical'),
  "Australia, Antarctica, central Russia, the Amazon, the Bermuda Triangle and the Pacific Ocean are known Critical Zones. An office can remain operational in a Critical Zone. Check the atlas for the location and the branch file for the office’s status.",
  "Example · Open the Philippines and follow a partner office. During an investigation, your GM can change the local status in your campaign and circulate a dispatch."
 ],
 [
  "Gadgets and Field Medicine",
  25,
  "Gadgets stay in your inventory. Use a device once per scene unless its card specifies a rest. A Dawn prism tests Instrumentation and deals 1d4 energy damage on success. The GM handles its shield check. A Tailor’s repair case uses Armor Repair to restore 1d3 spent armor charges.",
  "In Foundry open Inventory and choose Check or Use. The dice appear in chat. The GM applies recovery through Adjust and records restored armor in Manage charges."
 ],
 [
  "Game Master Handbook",
  26,
  27
 ],
 [
  "Foundry VTT Instructions",
  "The optional Midnight Salon adds three games and animated token effects. Install it under Add-on Modules, enable it in the world and press Shift + G. The GM can install the Players and GM only shortcuts under Ladies & Gentlemen in the Macro Directory.",
  "The dealer takes a seat, chooses a game and waits for bets before dealing. Reset refunds open bets. Effects are visual cues. Restore transformed tokens before turning off the module.",
  28,
  29
 ],
 [
  "Quick Reference and Glossary",
  30,
  "GM means Game Master. HP tracks injury. Focus fuels gifts. A check tests one skill. A scene lasts until the situation changes. A round lets everyone act once. A case covers one investigation."
 ]
]
// Keep the permanent file numbers used by old bookmarks and Compendium links.
export const curriculum=[
 ['Introduction to Ladies & Gentlemen',1],['History, setting & organization',2],
 ['Understanding the D100 system',8],['Character creation',4],['Attributes & derived statistics',5],
 ['Classes & specializations',6],['Skills & proficiencies',7],['Abilities & special talents',6,'Calling talents'],
 ['Character advancement',19],['Investigations & evidence',9],['Combat & defensive actions',13],
 ['Weapons & equipment',12],['Health, injuries & recovery',14],['Sanity & psychological conditions',15],
 ['Mediums & supernatural abilities',16],['Entities & anomalies',17],['Threat classifications',18],
 ['Branches & safe zones',20],['Missions & operational procedures',11],['Game Master guidelines',22],
 ['Example gameplay scenarios',3],['Glossary & quick reference',24]
]
const notes={
 2:[
  'The first register · In 1891 two innkeepers on different continents filed the same missing-person report. Each had watched the traveller board the last train. When the photographs arrived, one showed a man and the other an empty suit.',
  'The night desk · Ask for the register and lay your stopped watch face down. The clerk enters your alias, your destination and an hour to expect you back. Give the real name of one person to call if you miss that hour.',
  'In the field · Local offices can offer shelter, an introduction or a sealed parcel. The director can refuse a request that would expose the house. Offer the clerk something in exchange, such as a witness statement or a copy of the missing page.'
 ],
 3:[
  'At the bell desk · A guest is trapped behind a wall. Mara holds a mirror under the gap while Ellis listens for breathing. The GM lets them see a shoe without a roll. They have one chance to lift the latch quietly.',
  'Resolve it · Ellis has Locksmith 40. The GM calls for Hard because the latch is hidden. A 19 beats 20. The door opens unseen. On 21 the noise would alert the porter, and the players would have to choose between hiding and helping the guest.'
 ],
 4:[
  'Point buy example · Start with the printed 465 points. Lower Appearance from 50 to 45 and raise Dexterity from 55 to 60. You have spent all five returned points. Initiative becomes 60 and base Dodge becomes 30.',
  'Before filing · Set aside one question for the GM. Check your photograph and branch seal. Confirm the review to open an unsaved dossier, then choose Save sheet. A draft is local to this browser.'
 ],
 5:['A change on paper · With STR 50, your carrying limit is 100 lb. An approved rise to 55 makes it 110 lb. Recheck your load before applying a penalty. A borrowed porter can carry a bag for one scene without changing your STR.'],
 6:[
  'Calling talents · Tell the GM which talent you want to invoke, who benefits and which clue or danger prompted it. Check the action, timing, required roll and limit on its card. Mark the use before narrating the result.',
  'Two approaches · A Physician examines the porter’s wound. An Investigator compares his testimony with the timetable. The same evidence can support either calling, but the class talent determines which extra question to ask.',
  'Specialties · Record a narrow field such as forensic photography. It can justify access to a darkroom. The skill on your sheet still decides whether a difficult plate develops. See Character Advancement for an optional training path.'
 ],
 7:['At the table · A witness recognises the smell of ether. Ask for Medicine to identify its use, Persuade to obtain the bottle, or Photography to record its label. A high score does not replace access to the evidence.'],
 9:[
  'Evidence envelope · Write the location, collector, time, original condition and the question this clue might answer. Keep the observation separate from your theory. Two witnesses repeating a single rumour provide one source.',
  'Case 41 · A wet ticket lies on a dry desk. An Agent photographs its serial and asks the porter which train used that stock. The number belongs to a service that stopped running nine years ago.',
  'If the check fails · The porter can still identify the line. The last train leaves while you search. Ask whether the group hires a car, follows the porter or spends the night at the station.'
 ],
 10:[
  'Before rolling · Decide what the witness wants. Offer safety, information or time. If that is enough, the witness can agree freely. A skill check can settle a genuine uncertainty once both sides know the risk.',
  'Example · The porter wants his daughter left out of the report. You offer to seal her address. Persuade 40 against a 35 earns the station key. A refusal might instead reveal which drawer he is protecting.',
  'Afterward · Write down the promise and who heard it. At the next branch, a broken promise can cost an introduction. A kept one may give you a witness willing to travel.'
 ],
 11:[
  'Mission orders · Record the objective, jurisdiction, named contact and return time. Assign the evidence bag and the wireless to different Agents. Name a safe meeting point before the team separates.',
  'At the border · Check the Atlas. A safe destination can have an unsafe approach. Request the local office’s route, weather report and withdrawal signal. Leave a copy of your route with the night desk.',
  'Debrief · Account for every traveller. Hand over evidence against a receipt, record losses, settle skill marks and choose who will tell the family. Keep one unanswered question for the next case.'
 ],
 13:['Example · A shot reaches a Tier I vest for 7 damage. Against HE a 62 falls within 65, so the Agent loses 4 HP and spends 2 of 5 charges. Against AP the same 62 exceeds 25, costing 7 HP and 3 charges.'],
 15:['After the scene · Ask the player what their Agent remembers and what they want left offstage. Write the trigger beside the condition. Review it at the next break before carrying it into a later session.'],
 17:[
  'Entities & anomalies · An entity acts with an apparent purpose. An anomaly is a recurring breach, such as a room that gains a door after midnight. The two can coexist. Look for a pattern before you assign a motive.',
  'Test safely · Photograph the door from both sides and leave a coin on the threshold. If the image changes while the coin stays put, compare the plates with another observer before moving closer.',
  'Containment · Name the boundary, the trigger and a way out. Stop the rite when a condition changes. A successful check can secure an exit without revealing what the entity wants.'
 ],
 18:[
  'Threat classifications · The Atlas assigns a designation to a place. A condition applies to an individual. Treat a report about a creature as a separate observation. An unconfirmed sighting can remain Unknown even near a busy branch.',
  'Read the chart · Green offers sanctuary. Blue means routine observation. Amber calls for precautions. Crimson requires a specialist response. Purple reports incomplete evidence. Black marks controlled access.',
  'Example · An amber rail district surrounds the Critical area in central Russia. Leave a return signal with the district watch. Reaching the inner boundary calls for a new decision and an escort.'
 ],
 19:[
  'Optional training ledger · The following proposal is for tables that want attribute and class growth. Agree before the first case. Record credits by hand in Journal. The website and Foundry do not grant or spend them automatically.',
  'Earning credits · Take 1 training credit for debriefing a completed case and 1 more if the team fulfilled its agreed objective. Keep unused credits between cases. One week of downtime allows one purchase with a mentor, a study plan or supervised practice.',
  'Skill tuition · For 2 credits add 5 percentage points to a known skill, up to 80 by tuition. Use the marked-skill rule for further gains up to 99. A skill tested for improvement this debrief cannot also receive tuition.',
  'The clerk’s lesson · Ada has already tested Research. She spends two credits on Listen instead. For a week the night clerk helps her distinguish the lift bell from the faint double ring of the service bell. Listen rises from 45 to 50.',
  'Attribute · Spend 4 credits for +5 to one characteristic, up to 90. No gain can take it above 90. Keep higher starting values. Describe the training and ask the GM before editing. The creation budget applies only when you build the Agent.',
  'Worked example · Ada completes two cases and meets both objectives. She spends all 4 credits on conditioning. CON rises from 55 to 60. With SIZ 50 her projected maximum HP rises from 12 to 13. If she had 8 HP she still has 8.',
  'Recalculate · Review HP, Focus, resistance, carry, Build, initiative and base Dodge. With permission, apply changed maxima and check overrides. Preserve current pools and independent trained skills. Save and export the revised dossier.',
  'At the limit · If Ada begins at 88, the same course takes her to 90. The unused three points cannot be moved to another score. Confirm the result with the GM before spending credits.',
  'New skill · For 2 credits and a tutor, select an untrained skill and apply tuition to its printed base. A GM-created skill starts at 5 and rises to 10 with that first lesson. Agree on its uses, then enter it once under custom skills.',
  'First lesson · The GM approves Signal Flags for reading harbor messages. With a tutor and two credits the new entry goes from 5 to 10. In Skills, choose Add skill, enter the agreed name, and set its rating to 10. Enter the lesson in Journal.',
  'Class progression · After three completed cases and a related skill at 60, spend 3 credits for a specialty. Record it with the calling. Once per case the specialist may ask the GM for a relevant professional contact.',
  'At the quay · After her third case, Ada has Research 60 and three unspent credits. She takes Maritime Archives as her specialty. She asks the GM for a contact at the customs office. The clerk knows where the manifests are stored. Ada still has to earn his trust.',
  'New ability · After five cases, a specialty and a relevant skill at 70, spend 5 credits on one GM-approved talent. Agree on the check, action, effect and use limit. Ordinary training never unlocks Medium gifts.',
  'Record the result · Keep permanent training in the base rating. Record equipment and temporary effects with their expiry in Notes. A situational bonus die does not raise the rating used for improvement.',
  'Example agreement · After her fifth case, Ada has Research 70 and the required specialty. Her GM approves a talent for five credits. Once per case she may spend a scene comparing two manifests and roll Research to identify one altered entry. On a failure the scene is spent.',
  'Leave a lead · In Journal, note who taught you, the old and new rating, what you spent and the balance. Then add one unanswered question. Why does the missing ship appear on a manifest dated tomorrow?'
 ],
 24:[
  'Reading a card · A requirement tells you what to bring. A check gives the D100 target. Damage or healing dice determine the amount after success. The effect tells you what changes and for how long.',
  'When in doubt · Say what you want to achieve and what you risk. Check the regular, half and fifth values on Skills. Resolve the consequence before reaching for the dice again.'
 ]
}
export const chapters=sections.map(([title,...sources],i)=>[title,...sources.flatMap(n=>typeof n==='number'?original[n-1].slice(1):n),...(notes[i+1]||[])])
export const reading=[introduction,...chapters]
