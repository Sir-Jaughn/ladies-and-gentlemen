import {esc,resolve} from './rules.mjs'
export const lessons=[
 ['roleplay','Roleplay','Get a witness talking',3,[
   ['Name the goal','The porter is guarding a locked lift. “I want him to let us upstairs before midnight.” Describe your approach in character or tell the GM what you do.'],
   ['Offer a reason','A quiet offer of protection might use Persuade. Charm can put him at ease. Psychology can reveal why he keeps watching the clock. Pick one approach and agree on the risk.'],
   ['Share the scene','If he refuses, he still points to a wet footprint. The lift leaves without you. Ask the Scout where the track leads. A failed roll changes the situation and leaves room to act.'],
   ['Keep everyone comfortable','Before play, agree on horror themes to leave out or handle off screen. Pause if anyone asks. A player can change a scene without explaining why.']
 ],'Skills'],
 ['checks','Skill checks','Read the percentile dice',8,[
   ['Set the stakes','Agree on the goal and the cost of failure. Roll only if the outcome is uncertain and the cost matters. Use the full rating for Regular, half for Hard and one fifth for Extreme. Round down. At 65 the targets are 65, 32 and 13.'],
   ['Compare once','Roll 1d100. At or below the target succeeds. Check the required target first. A 27 against 65 earns a Hard success on a Regular or Hard task and fails an Extreme task. A successful 01 is critical. A 100 is a fumble.'],
   ['Read extra dice','For a bonus or penalty, keep the same units die and roll the extra tens. Choose the lowest total for a bonus or the highest for a penalty. Double zero counts as 100.'],
   ['After failure','If the table allows a push, describe a riskier approach and agree on the cost of a second failure. Try once. Never combine a push with Luck or push a fumble, attack, reaction, power or Sanity roll.']
 ],'Skills'],
 ['talents','Skills & abilities','Use your calling',6,[
   ['Build a specialty','Choose a calling. Apply +20, +20, +10, +10 and +10 to five distinct skills. The recommended set is a starting point. A star in training identifies a recommended choice.'],
   ['Find your next move','Open Skills and filter by Calling. Pin frequent checks. The numbers show Regular, Hard and Extreme targets. Skills describe what you know. A class talent grants a particular opportunity.'],
   ['Use your signature','With the optional talents rule, a Medium can try Afterimage with Spirit Awareness. This is a class talent and costs no Focus. Most talents take one action once a scene. Intercept is a reaction once per round. Confirm timing with the GM.']
 ],'Callings'],
 ['combat','Combat','Resolve one exchange',13,[
   ['Set the order','The GM starts combat in Foundry’s tracker. Higher DEX goes first, with a small dice roll to break ties. On a turn, move and take an action. Attacking, reloading and channeling each take an action.'],
   ['Choose an attack','Select your token, target your opponent and open Inventory. Check ammunition or reach. Choose Attack. Quick uses a measured target. Tactical adds choices for range, approach, cover and dice.'],
   ['Leave room to react','The defender chooses a legal response on the attack card before resolution. A Dodge at the same successful grade avoids a noncritical hit. Fighting back must beat the attack. The GM resolves once.'],
   ['Apply consequences','Physical hits test armor, energy hits test shields. With charges left, a Standard roll of 1 turns 6 damage into 3 and spends 2 charges. A 2 deals all 6 and spends 3. HE halves on 01–65, AP on 01–25. Check wounds and ammunition. At zero HP, ask for aid.']
 ],'Weapons'],
 ['spells','Spells & rituals','Channel a gift',16,[
   ['Choose a legal target','Mediums and Entities use Abilities. Check range, Focus, duration and cooldown. Casting a standard gift spends the listed Focus on the attempt. Rolling Channeling on its own spends nothing.'],
   ['Resolve the spell','A Medium with 4 Focus attempts Veil Ward. Spend 2 and test Channeling. Success reduces the next hit by 3 before the next turn. A normal failure leaves 2 Focus and no ward.'],
   ['Check the aftermath','With the house rules, a successful critical refunds 1 Focus and a fumble costs 1 Sanity. The GM confirms movement, resistance and healing. Use the effect palette for the visual cue.'],
   ['Stage a ritual','For a longer rite, agree on the required evidence, who leads, the cost and what goes wrong. Describe the inscription and the offering before rolling. Record any lasting debt in Notes.']
 ],'Abilities'],
 ['leveling','Leveling','Debrief a case',19,[
   ['Agree on advancement','This house rule improves skills individually. No universal XP total is required. Mark a skill once after its first meaningful success during the case.'],
   ['Roll for each mark','At the debrief, roll 1d100. A result strictly above the current rating earns 1d6 improvement, up to 99. Clear the mark either way. Confirm changes with the GM and edit the skill on the sheet.'],
   ['Attribute training','Optional with GM approval. Record one credit for a completed debrief and one for meeting the objective. With four credits and a week of training, raise a single characteristic by 5, up to 90. Recalculate limits without refilling resources. Chapter 19 lists the full costs.'],
   ['Record what changed','Research 55 with a roll of 72 and an improvement die of 4 becomes 59. A roll of 55 leaves it unchanged. Write a lesson in Notes and export the updated dossier.']
 ],'Skills'],
 ['transfer','Character transfer','Move a dossier both ways',23,[
   ['Website to Foundry','Save your sheet in My Dossiers, then use Export JSON. Open an owned world Actor of the same type in Foundry and choose Import JSON on Dossier. Review the change before applying it. Export the old Actor first if you need a backup.'],
   ['Foundry to website','On the world Actor, use Export JSON from the LnG sheet. Open My Dossiers on the website and choose Import JSON. Review the matched record or make a copy, then save. Use the LnG export command for both directions.'],
   ['Check the transfer','Compare current and maximum tracks, skills, notes, ammunition and item forms. Actor notes travel in the file. Keep it private. Local Foundry artwork paths require access to those same files. Transfers are manual snapshots.']
 ],'Equipment'],
 ['salon','Midnight Salon','Run the optional module',23,[
   ['Open the doors','Enable Midnight Salon under Manage Modules and reload. Press Shift + G for the table or Shift + X for Effects. As GM, choose Macros & rules → Install or refresh macros. Players can then select an effect and press Add to my hotbar.'],
   ['Take the dealer seat','The GM picks the game before bets. Each guest receives 500 fictional chips. Choose one chip to set the total bet. The dealer can shuffle, deal, reveal and open another round. Reset returns pending bets. Close table clears the session.'],
   ['Blackjack','Hit, stand or double on the first two cards. The dealer draws below 17 and stands on soft 17. A natural pays 3 to 2. A tie returns the wager.'],
   ['Single-zero roulette','Choose a pocket or an outside bet, then choose a chip. A single number pays 35 to 1. Even-money bets lose on zero. The GM spins.'],
   ['Five-card draw','Ante 10 chips. Read your GM whisper, choose up to three cards to replace once, hold or fold. Highest hand takes the pot. Ties split by seat order. A solo player faces a dealer who stands pat.'],
   ['Play an effect','Select your token and optionally target one visible token. Choose Effects or run a macro. A transformation replaces art on the selected token only. Use Restore form before disabling the module. The GM controls scene effects. Dice and damage stay on the sheet.'],
   ['Combine clips','Enable Sequencer with JB2A, Eskie Effects Free or BLFX. Check clip counts in Macros & rules. In Effects, try Medium → Kinetic Pulse on Auto. Replay is private. Play on scene shares the effect.'],
   ['Link your sheet','Turn on Sheet effects to play successful public attacks, gifts and medical checks. Leave it off if Automated Animations already handles those rolls. The choice is saved for you in this world on this device.']
 ],'Abilities']
]
export function outcome(skill,roll,die){
  return Math.min(99,skill+(roll>skill?die:0))
}
export function guide(el,key,web){
 const lesson=lessons.find(x=>x[0]===key)||lessons[0]
 const [slug,title,tag,chapter,steps,collection]=lesson
 const idx=lessons.indexOf(lesson)
 el.innerHTML=`<div class="ref-heading"><div><span class="kicker">Ladies &amp; Gentlemen · At the table</span><h2>Play guide</h2></div><a href="#rules">Full rulebook →</a></div>
 <div class="lng-guide"><nav aria-label="Guide topics">${lessons.map(([k,label,,],i)=>`<a href="#rules/guide/${k}" aria-current="${k===slug?'page':'false'}"><span>${String(i+1).padStart(2,'0')}</span>${esc(label)}</a>`).join('')}</nav>
 <article><span class="kicker">${esc(title)}</span><h2>${esc(tag)}</h2>
 ${steps.map(([name,detail],i)=>`<section><span>${i+1}</span><div><h3>${esc(name)}</h3><p>${esc(detail)}</p></div></section>`).join('')}
 ${['checks','leveling'].includes(slug)?`<fieldset class="lng-sample"><legend>Try it here · practice only</legend><label>Rating<input type="number" min="1" max="99" value="${slug==='checks'?65:55}"></label>
 <label>D100<input type="number" min="1" max="100" value="${slug==='checks'?27:72}"></label>
 ${slug==='checks'?'<label>Difficulty<select><option value="1">Regular</option><option value="2" selected>Hard</option><option value="5">Extreme</option></select></label>':'<label>Improvement D6<input type="number" min="1" max="6" value="4"></label>'}
 <output aria-live="polite"></output></fieldset>`:''}
 <div class="links"><a href="#rules/${chapter}">Read chapter ${chapter} ↗</a><a href="#compendium/${collection}">${collection} ↗</a>
 ${web&&slug==='salon'?'<a href="#downloads">Get the Salon</a>':web&&slug==='transfer'?'<a href="#characters">My Dossiers</a>':''}
 ${lessons[idx+1]?`<a href="#rules/guide/${lessons[idx+1][0]}">Next · ${esc(lessons[idx+1][1])} →</a>`:''}</div></article></div>`
 const box=el.querySelector('.lng-sample')
 if(!box)return
 const out=box.querySelector('output')
 box.oninput=()=>{
  const inputs=Array.from(box.querySelectorAll('input,select'))
  if(!inputs.every(i=>i.value&&i.checkValidity())){out.textContent='Use whole numbers within the shown dice ranges.';return}
  const [score,d100,last]=inputs.map(i=>+i.value)
  const r=slug==='checks'?resolve(score,last,0,[d100]):null
  out.textContent=r?'Target '+r.target+' · '+d100+' · '+r.label:'New rating '+outcome(score,d100,last)+' · '+(d100>score?'Improve up to 99':'No increase')+' · Clear the mark'
 }
 box.oninput()
}
