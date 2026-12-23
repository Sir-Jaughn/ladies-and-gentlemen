-- Players cannot choose the status, owner or identifier, or change the proposal after review.
create table public.item_requests (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 name text not null check (length(btrim(name)) between 1 and 90),
 kind text not null check (kind in ('gear','weapon','power')),
 description text not null check (length(btrim(description)) between 1 and 1200),
 skill text not null check (skill in ('spot','listen','library','insight','track','appraise','research','forensics','evidence','question','lips','investigate','surveillance','accounting','anthropology','archaeology','history','law','medicine','nature','occult','science','theology','cipher','native','language','craft','charm','fast','intimidate','persuade','credit','deceive','disguise','etiquette','lead','negotiate','climb','jump','ride','stealth','swim','throw','survive','navigate','sleight','aid','endurance','triage','locks','mechanic','electro','machinery','drive','pilot','photo','demolition','signals','instrument','armorer','fight','brawl','knife','sword','axe','blunt','spear','whip','improvised','firearms','handgun','rifle','shotgun','smg','mg','bow','thrown','heavyArms','dodge','parry','block','grapple','disarm','counter','tactics','suppress','will','spirits','channel','echo','medium','tele','ritual','exorcism','divine','resist','veil','forbidden','possession','spectral','wardcraft')),
 damage text not null default '',
 healing text not null default '',
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 review_note text not null default '' check(length(review_note)<=400),
 check (kind <> 'weapon' or damage <> ''),
 check (damage='' or damage ~* '^([1-9]|10)d([2-9]|[1-9][0-9]|100)([+-][0-9]{1,2})?$'),
 check (healing='' or healing ~* '^([1-9]|10)d([2-9]|[1-9][0-9]|100)([+-][0-9]{1,2})?$')
);
create index item_requests_owner on public.item_requests(owner,created_at desc);
alter table public.item_requests enable row level security;
revoke all on public.item_requests from public,anon,authenticated;
grant select,insert(name,kind,description,skill,damage,healing),update(status,review_note) on public.item_requests to authenticated;
create policy view_requests on public.item_requests for select to authenticated
 using ((select private.rank())='admin' or (owner=(select auth.uid()) and (select private.rank()) in ('player','gm')));
create policy propose_item on public.item_requests for insert to authenticated
 with check (owner=(select auth.uid()) and (select private.rank()) in ('player','gm','admin') and status='pending' and review_note='');
create policy review_item on public.item_requests for update to authenticated
 using ((select private.rank())='admin' and status='pending')
 with check ((select private.rank())='admin' and status in ('approved','rejected'));

-- Check imports and direct saves. Only an approved record owned by this
-- player can authorize the custom item's name, rules, skill and dice.
-- Catalogue snapshot from library.mjs, checked by tests/game.test.mjs.
create function private.validate_issue() returns trigger
 language plpgsql security invoker set search_path='' as $fn$
declare
 issued constant jsonb := $catalog$ {
"Larkspur derringer":["lark","weapon","A pearl-grip last resort for a crowded salon. Both shots draw attention.","handgun","1d6","",""],
"Fogbell signal pistol":["fogbell","weapon","A fictional distress flare from the harbour office. The GM can mark a visible position for one round.","handgun","1d4","",""],
"Rook patrol rifle":["rook","weapon","A branch guard’s long arm. Its report immediately gives away the firing position.","rifle","1d10+1","",""],
"Lockgate scattergun":["lockgate","weapon","Carried by the canal patrol. Keep track of the two loaded shells separately from spares.","shotgun","2d6","",""],
"Kingfisher bow":["kingfisher","weapon","A folding field bow in a violin case. Spent arrows must be recovered after the encounter.","bow","1d6+1","",""],
"Frostline darts":["frost","weapon","Fictional silver darts. A struck apparition leaves a trail of frost until the end of the round.","thrown","1d4","",""],
"Palm Court foil":["palm","weapon","A fencing blade with a brass orchid guard. Its tip can catch a loose key ring.","sword","1d6","",""],
"Keel Street gaff":["keel","weapon","A boat hook from the wharf. With GM approval, pull an unattended object instead of dealing damage.","spear","1d6+1","",""],
"Vesper stiletto":["vesper","weapon","A fictional blade of smoked glass. It rings once when it touches a cursed object.","knife","1d4+1","",""],
"Bellman’s cudgel":["bellman","weapon","An oak baton carried by the night porter. A knock on a copper pipe signals the desk.","blunt","1d6","",""],
"Orchid lash":["orchid","weapon","A ceremonial whip of braided silk. Trade damage for an attempt to disarm using the normal contest.","whip","1d4","",""],
"Quayside hatchet":["quay","weapon","A heavy rescue tool kept beside ferry exits. Cutting a path through debris costs an action.","axe","1d8","",""],
"Patrol submachine gun":["typewriter","weapon","Quartermaster issue for guarded transports. Resolve a rapid pair with two rounds.","smg","1d8","",""],
"Station machine gun":["tripod","weapon","A heavy support piece for fixed posts. Requires a prepared position.","mg","2d6","",""],
"Sporting rifle":["sport","weapon","A civilian alternative for wilderness assignments. A report can carry across a valley.","rifle","1d10","",""],
"Woodsman’s axe":["axe","weapon","Two hands. Can also clear a fallen beam.","axe","1d8","",""],
"Broken chair leg":["bottle","weapon","Breaks on a fumble. Find another in the dining hall.","improvised","1d4","",""],
"Moon sickle":["sickle","weapon","Fictional ceremonial blade. A Medium may cut a spectral tether in place of damage with GM approval.","knife","1d4","",""],
"Resonant sabre":["sabre","weapon","Experimental agency instrument. Can touch manifested spirits during a ritual.","sword","1d6","",""],
"Service revolver":["service","weapon","Standard agency sidearm. A new Agent already carries one as a signature weapon.","firearms","1d8","",""],
"Pocket pistol":["pocket","weapon","A small backup used by plainclothes Agents. Suited to short distances.","handgun","1d6","",""],
"Heavy revolver":["heavy","weapon","The Enforcer Arthur Hayes carries this model. Its heavy frame is hard to conceal.","firearms","1d10","",""],
"Railway carbine":["carbine","weapon","A long arm issued to remote branches. Bulky inside a crowded room.","rifle","2d6","",""],
"Coach gun":["coach","weapon","A short-range guard weapon. Both chambers share a single reserve.","shotgun","2d6","",""],
"Yew bow":["bow","weapon","A quiet, two-handed alternative. Each reload draws a single arrow.","bow","1d8","",""],
"Pearl-handled knife":["knife","weapon","Vivian Bell’s preferred blade. Its handle holds a faint memory of a masked ball.","fight","1d4+1","",""],
"Inspector’s baton":["baton","weapon","A compact defensive tool with a leather wrist loop.","blunt","1d6","",""],
"Sword cane":["cane","weapon","A walking stick with a concealed blade. Drawing it in polite company has consequences.","sword","1d6+1","",""],
"Unarmed":["unarmed","weapon","Always available, including when disarmed. No item required.","fight","1d4","",""],
"Travel biscuits":["rations","gear","Feed one traveler for one leg of a rail journey.","survive","","",""],
"Coffee flask":["coffee","gear","Stay awake for one extra watch. Mark fatigue afterward.","endurance","","",""],
"Mirror of rain":["mirror","gear","A fictional silver plate. Spend 1 Focus to see the last rainfall here for a minute.","echo","","",""],
"Mercy bell":["bell","gear","Fictional relic. After a safe night, a ritual restores 1 Focus to a listener once per case.","ritual","","",""],
"Oil lantern":["lantern","gear","Flood a room with light for a scene. Carrying it gives away your position.","spot","","",""],
"Magnifying glass":["magnify","gear","Compare the shape of a scratch with a tool. Ask for a bonus die under good light.","spot","","",""],
"Film roll":["film","gear","Spend a roll to restore six exposures in a compatible camera.","photo","","",""],
"Fingerprint kit":["print","gear","Compare one lifted impression to a known print.","forensics","","",""],
"Field binoculars":["binocular","gear","Identify a signal across a station platform without approaching.","spot","","",""],
"Portable typewriter":["portable","gear","Prepare two identical dispatches during a rest. Keep the carbon copy.","evidence","","",""],
"Portable radio":["radio","gear","Listen for a branch transmission at the agreed hour. One battery per night.","electro","","",""],
"Field investigation kit":["kit","gear","Secure a scene and mark three exhibits before transport.","investigate","","",""],
"Veil receiver":["aerial","gear","Experimental. Invite a brief reply through the static at the cost of 1 Focus.","medium","","",""],
"Occult detector":["needle","gear","Experimental. Compare a needle reading at two sites for traces of a shared curse.","occult","","",""],
"Pocket notebook":["notebook","gear","Write one observed fact per page. Pair two facts to test a theory.","evidence","","",""],
"Bellows camera":["camera","gear","Capture a fleeting sign of the Veil. Each photograph spends a plate.","photo","","",""],
"Folding loupe":["lens","gear","Inspect maker’s marks and substitutions that escape the naked eye.","appraise","","",""],
"Pocket lexicon":["lexicon","gear","Compare a written clue against one language agreed with the GM.","language","","",""],
"Electric torch":["lamp","gear","Light a narrow passage. Spend one charge per extended search.","spot","","",""],
"Survey compass":["compass","gear","Establish a bearing. An unexpected turn of the needle can betray a breach.","navigate","","",""],
"Silver pendulum":["pendulum","gear","A Medium can use this as a focus for a question about a nearby spirit.","spirits","","",""],
"Signal whistle":["whistle","gear","Send a prearranged signal through a crowd. Others nearby can hear it too.","lead","","",""],
"Reinforced coat":["coat","gear","A wool coat lined with woven steel. It passes for ordinary street wear. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Agency vest":["vest","gear","Agency plates are difficult to hide beneath evening clothes. Tier II · 10 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Coil of rope":["rope","gear","Secure a crossing before the group attempts a climb. Mark where the line is anchored.","climb","","",""],
"Marking chalk":["chalk","gear","Mark a threshold, trace a circle or identify a repeating hallway. Four useful sticks.","ritual","","",""],
"Sealed salt packets":["salt","gear","Show where a disturbance has crossed a doorway. Each line spends one packet.","occult","","",""],
"Evidence case":["case","gear","Protect delicate evidence in transit. List each item and the Agent who handled it.","forensics","","",""],
"Stopped pocket watch":["watch","gear","Show your agency credentials at a branch. Its hands rest at thirteen minutes past twelve.","etiquette","","",""],
"Bandage roll":["wrap","gear","Restore 1d2 HP on success. Stabilize the patient. First Aid · 1d100. Within reach of a bleeding patient. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","aid","","1d2",""],
"First aid kit":["firstkit","gear","Restore 1d4 HP on success. Stabilize the patient. First Aid · 1d100. Within reach of a fresh wound. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","aid","","1d4",""],
"Antiseptic tin":["clean","gear","Restore 1d2 HP on success. Ignore the contamination penalty until the next rest. Medicine · 1d100. A safe rest and an untreated wound. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","medicine","","1d2",""],
"Dreamless vial":["sedative","gear","Restore 1d3 Sanity on success. Suppress Panic for the scene. The patient loses their next action. Medicine · 1d100. A willing patient in a quiet room. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","medicine","","1d3",""],
"Spark lozenge":["stim","gear","Restore 1d2 Focus on success. Take one penalty die on the first physical check next scene. Endurance · 1d100. A conscious Agent with missing Focus. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","endurance","","1d2",""],
"Blessed compress":["blessing","gear","Restore 1d4 Sanity on success. With GM approval clear one supernatural mark. The Veil notices the caster. Ritual Knowledge · 1d100. A willing subject and time for a ritual. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","ritual","","1d4",""],
"Dawn tincture":["dew","gear","Restore 1d4 Focus on success. Dream of the last person who held the bottle. Mediumship · 1d100. A safe rest after channeling. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","medium","","1d4",""],
"Field dressing":["dressing","gear","Restore 1d4 HP on success. Stabilize the patient. First Aid · 1d100. A fresh wound within reach. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","aid","","1d4",""],
"Folding splint":["splint","gear","Restore 1d3 HP on success. Support the limb for travel until the next rest. First Aid · 1d100. A limb injury and a quiet minute. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","aid","","1d3",""],
"Physician’s bag":["bag","gear","Restore 1d6+1 HP on success. Clear one Major wound. Medicine · 1d100. A safe night with the patient. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","medicine","","1d6+1",""],
"Warm restorative":["tonic","gear","Restore 1d3 HP on success. Ignore one fatigue penalty for the next scene. Endurance · 1d100. A safe rest after exhaustion. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","endurance","","1d3",""],
"Grounding cards":["journal","gear","Restore 1d4 Sanity on success. Ask the patient to name a place where they feel safe. Psychology · 1d100. A willing patient during a recovery scene. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","insight","","1d4",""],
"Wool rescue blanket":["blanket","gear","Restore 1d2 HP on success. Ignore cold penalties until the scene ends. Survival · 1d100. Shelter after exposure to cold. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","survive","","1d2",""],
"Porter’s emergency roll":["porterkit","gear","Restore 1d6 HP on success. Stabilize the patient. A Major wound still needs Medicine. Triage · 1d100. A patient at zero HP within reach. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","triage","","1d6",""],
"Vesper salts":["vesperkit","gear","Restore 1d3+1 Focus on success. The patient can hear the last word spoken inside the ward. Wardcraft · 1d100. A willing Medium after a broken ward. Once per wound or episode. Spend a use on each completed attempt. On failure, no recovery.","wardcraft","","1d3+1",""],
"Sword of “The Saint”":["saint-blade","weapon","Forged from the remnants of the Saint, this blade grants a swift death to those who defy it. Draw it in both hands and a second length of steel slides out of its shadow. Roll Sanity each time you attack or fight back, in either form.","sword","1d8+2","","saint-blade"],
"Harkon Vanquisher":["harkon","weapon","The Harkon keeps a red tally beneath its grip. Seven marks fade, one with each shot. Only blood brings them back. To rearm, confirm a blood offering in the fiction and pass a Constitution save. Success refills the magazine. The GM decides the price of the offering.","handgun","2d8","","harkon"],
"Horned One’s Bane":["horned-bane","weapon","A sword once hung in the case that holds this rifle. The old crossguard still casts its shadow on the wall. The chamber opens only when a life ends. Roll Sanity when firing. A fresh kill must be credited to the wielder before each reload. Confirm it with the GM to restore one round.","heavyArms","4d10","","horned-bane"],
"“Talons”":["talons","weapon","At first the knives ask politely for a share of the feast. Feed one and the other begins to beg. Sheathing them only muffles the voices. Roll Sanity whenever you attack or fight back with the pair. Resolve the two knives as one weapon.","knife","2d4+1","","talons"],
"Axe of Anarash":["anarash","weapon","Anarash fights for the haft from inside the iron. The wielder must best the spirit before the edge can reach an opponent. Pass a Strength check to control each swing. When the spirit speaks, the GM can call for an additional Sanity check.","axe","2d8+1","","anarash"],
"Saint Joseph’s Regulators":["regulators","weapon","Mother bears a lily. Father bears a carpenter’s square. Fit the two seals together and a third name appears in the gold between them. The Son. Mother and Father each carry seven .50 AE rounds, six in the magazine and one chambered. Combining them requires STR 70 or a Constitution save. The Son fires .460 S&W Magnum and draws one round from each pistol per shot. Separate them to reload.","handgun","1d10+2","","regulators"],
"Archangel Jehudiel’s Lash":["jehudiel","weapon","Jehudiel sent the Lash to punish the wicked and purge the rot that festers within them. Each interlocking link carries a rune. The last rune to turn ignites the whole chain in holy fire. DEX 60 or higher controls the Lash. Below 60, pass a Dexterity save before each strike.","whip","1d8+2","","jehudiel"],
"Dawn’s Rise":["dawn","weapon","Saint Canisius blessed this morning star at first light. Press the pommel to release its head on a long chain. Both head and links glow with the heat of dawn. In fixed form, STR 50 or a Strength save. On the chain, DEX 50 or a Dexterity save. Check only the form used for this strike.","blunt","1d10+2","","dawn"],
"AMR “Retribution”":["retribution","weapon","Built to pierce bunkers and bring down vehicles and aircraft. In the vault ledger, each of Retribution’s three warrants bears the same single hole through the seal. Requires STR 80 to fire. Roll Constitution on every shot, even at STR 80 or higher. No check on equip or reload. The GM resolves penetration through bunkers and effects on vehicles and aircraft.","heavyArms","4d8","","retribution"],
"Testament":["testament","gear","Each priest who wrote in this Bible was a Medium. Seen by candlelight, the spaces between the verses fill with instructions for the next reader. Requires both INT 70 and EDU 70. For Mediums, INT 50 and EDU 60. If either score falls short, pass one Constitution save to invoke the text. The GM resolves the chosen rite. The book remains in your inventory.","ritual","","","testament"],
"Polestar No. 7":["polestar","weapon","Its ivory star turns black in a haunted room. A hit can wound a manifested ghost. Instead of attacking, test Handguns and spend one round. A hidden spirit casts a visible shadow for one round.","handgun","1d8+2","",""],
"Moonrail express":["moonrail","weapon","A silver crescent appears in the sight when a spirit crosses the line of fire. The shot can hit a ghost. Once per scene, test Rifles through the sight to tell which of two identical figures has a heartbeat.","rifle","2d8+1","",""],
"Scallop House twin":["scallop","weapon","Its report sounds like a tide rolling in. A successful hit breaks a spectral grasp on one ally. Spend both shells and test Shotguns instead of attacking. A doorway holds back spirits until your next turn.","shotgun","2d6+2","",""],
"Evening service":["dusksteel","weapon","A gilt sabre that can parry a ghost’s blade. A struck spirit cannot vanish until your next turn. Once per scene, test Swords to sever a visible possession tether instead of dealing damage. The host is free for one round.","sword","1d10+2","",""],
"The doorman":["caneveil","weapon","Draw the blade and its shadow stays in the cane. It can strike across the Veil. Once per scene, test Swords with the cane sheathed. Mark a threshold that rings the next time an unseen guest crosses it.","sword","1d8+2","",""],
"Alibi & Witness":["twins","weapon","One knife cuts flesh, the other cuts an apparition. Resolve the pair as one attack. Once per scene, test Knives with the blades crossed to hear the last lie spoken in this room. The GM gives one phrase.","knife","1d6+3","",""],
"Blackglass":["blackgem","weapon","Its onyx hilt catches the reflection of a spirit on a hit. The image lasts until dawn. Once per scene, touch the hilt to a forgery and test Knives. A success reveals the original maker’s mark.","knife","1d6+2","",""],
"Lunar concordance":["lunarbook","gear","A name appears in moonlit ink. On a successful Ritual Knowledge check, bind one ghost to its reflection for one round. Or ask the ghost one question about its death. It must answer truthfully in three words or fewer. Choose one effect before rolling. Reusable once per scene, even on a failed check.","ritual","","",""],
"The sunlit register":["daybook","gear","Names turn to gold as you read. On a successful Exorcism check, drive a spirit out of a willing host for this scene. Or restore a stolen memory to a willing ally. Choose one lost moment with the GM. Choose one effect before rolling. Reusable once per scene, even on a failed check.","exorcism","","",""],
"Meridian ring":["meridian","weapon","A thrown halo pins a ghost’s shadow on a hit. The ghost cannot move until your next turn. Instead of damage, pull a loose object back to your hand. Recover the ring after each throw and reset Loaded to 1.","thrown","1d8+2","",""],
"The borrowed second":["secondhand","gear","A hidden dial steals one second from the room. On a successful Sleight of Hand check, move a willing ally 10 ft before danger strikes. Or freeze a fleeting clue in the glass until dawn. Anyone can inspect it without handling the evidence. Choose one effect before rolling. Reusable once per scene, even on a failed check.","sleight","","",""],
"Rain check":["raincheck","gear","Open the umbrella as a reaction. A successful Block shields an adjacent ally from one spectral hit. Or spend an action and test Block to turn falling rain into a screen against supernatural sight for one round. Choose one effect before rolling. Reusable once per scene, even on a failed check.","block","","",""],
"Valiant tank gun":["valiant","weapon","A branch tank carries this turret. A successful hit can break a spectral hull. Mounted only. Get GM approval and a crew before attacking. Track the load in the scene notes.","heavyArms","3d10+3","",""],
"Curfew field gun":["curfew","weapon","An agency battery hears a bell before every shot. The GM marks a single scene target. Mounted only. Get GM approval and a crew before attacking. Track the load in the scene notes.","heavyArms","4d8+2","",""],
"Comet projector":["comet","weapon","Mounted on a branch launch, this projector can strike an airborne apparition. Mounted only. Get GM approval and a crew before attacking. Track the load in the scene notes.","heavyArms","3d8+2","",""],
"Thunderclap grenade":["thunder","weapon","One sharp report. On a hit, the target loses its next reaction. One throw per turn. A miss still spends one. Use Reload to ready a spare.","thrown","1d8","",""],
"Winterglass grenade":["winter","weapon","Rime covers the target’s shadow. On a hit, halve its movement for one round. One throw per turn. A miss still spends one. Use Reload to ready a spare.","thrown","1d6+1","",""],
"Mourning bell grenade":["mourning","weapon","Each chime strikes through the Veil. A hit reveals an apparition until the end of the next round. One throw per turn. A miss still spends one. Use Reload to ready a spare.","thrown","1d6","",""],
"Spindle bolas":["spindle","weapon","A hit entangles one target in silver thread. It must pass a Strength check to move on its next turn. One throw per turn. A miss still spends one. Use Reload to ready a spare.","thrown","1d4","",""],
"Lapel camera":["pinlens","gear","Capture a single detail that can be examined later. Surveillance · 1d100. Requires a subject within 30 ft. Once per scene. On failure, the shutter alerts the subject.","surveillance","","",""],
"Whisper receiver":["whisper","gear","Hear a single sentence clearly through the static. Signals · 1d100. Requires one occupied room on the other side of a wall. Once per scene. On failure, the other room hears a brief whistle.","signals","","",""],
"Chime cufflinks":["chime","gear","Signal the ally silently. Their next Listen check this round gains one bonus die. Instrumentation · 1d100. Requires an ally wearing the partner cufflink within 60 ft. Once per scene. On failure, both links chime aloud.","instrument","","",""],
"Glass nib":["glasspen","gear","Expose covered ink until the page next changes hands. Forensics · 1d100. Requires one document and a clear writing surface. Once per scene. On failure, a blue smudge marks the copy.","forensics","","",""],
"Midnight watch":["nightline","gear","For one scene, the watch stops if someone crosses the threshold unseen. Wardcraft · 1d100. Requires a doorway within reach. Once per scene. On failure, the hands spin until the next scene.","wardcraft","","",""],
"Silk reel":["silkreel","gear","Draw the object into your palm without crossing the room. Sleight of Hand · 1d100. Requires a loose object of 2 lb or less within 15 ft. Once per scene. On failure, drop it where it lies. Nearby witnesses may notice.","sleight","","",""],
"Tailor’s repair case":["proofcase","gear","Recover 1d3 spent armor charges, up to capacity. Armor Repair · 1d100. Requires damaged, equipped armor during a safe rest. Once per rest. On failure, the lining needs a full rest before another attempt.","armorer","","",""],
"Dawn prism":["prism","gear","Deal 1d4 energy damage. The target casts a distinct shadow for one round. Instrumentation · 1d100. Requires a visible target within 20 ft. Once per scene. On failure, the flash reveals your position.","instrument","","",""],
"Gambit waistcoat":["gambit","gear","The lining hides one pocket-sized device. Gain one bonus die to conceal it with Sleight of Hand. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","sleight","","",""],
"Watchmaker’s gorget":["glassguard","gear","When a ward breaks within reach, its needle points toward the source until your next turn. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Courier’s brigandine":["courier","gear","Take one penalty die on Swim. A sealed pocket keeps the first paper clue dry through a crossing. Tier II · 10 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Belfry pauldrons":["belfry","gear","On a successful Block, resist forced movement this turn. Both hands must be free. Tier II · 10 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","block","","",""],
"Aurora parasol":["aurora","gear","Occupies one hand. A successful Wardcraft check shows the direction of the last energy hit that spent a charge. Tier I · 5 charges against energy hits. Equip to use. Only the highest tier of each defense counts.","wardcraft","","",""],
"Lantern shield":["lanternwall","gear","Occupies one hand. On a successful Block, illuminate the attacker until the end of the round. Tier II · 10 charges against energy hits. Equip to use. Only the highest tier of each defense counts.","block","","",""],
"Ambassador’s dinner jacket":["tux","gear","Pass for a guest at formal functions. A hidden silk pocket keeps one invitation dry. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Railwarden cuirass":["cuirass","gear","A fitted breastplate from the night train. Take a penalty die on Stealth in a quiet room. Tier II · 10 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Stormwatch greatcoat":["greatcoat","gear","Waxed wool resists unnatural cold. Ignore the first cold penalty of the scene. Tier II · 10 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Watchglass buckler":["watchglass","gear","The glass clouds when a beam strikes it. Wear it on your forearm to leave both hands free. Tier I · 5 charges against energy hits. Equip to use. Only the highest tier of each defense counts.","block","","",""],
"Veyrus shield":["aegis","gear","Occupies one hand. Once per scene, Block a spectral strike aimed at an adjacent ally. Tier II · 10 charges against energy hits. Equip to use. Only the highest tier of each defense counts.","block","","",""],
"Station helmet":["tinhelm","gear","A ward pressed into the brim rings softly when an unseen hand reaches for the wearer. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Rosewood bracers":["vambrace","gear","On a successful Parry, keep hold of one item that a ghost tries to tear away. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","parry","","",""],
"Mourner’s half mask":["veilmask","gear","Reflections show a plain face. Take a penalty die on attempts to be recognized. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"Night porter’s mantle":["pall","gear","Once per night a willing witness can share the cloak and hide from spirit sight for a round. Tier I · 5 charges against physical hits. Equip to use. Only the highest tier of each defense counts.","endurance","","",""],
"The last waltz":["gramophone","gear","A silent gramophone repeats the final sentence spoken near a missing person’s keepsake. Test Listen once per case. A fumble plays the listener’s voice instead. Keep the artifact after use.","listen","","",""],
"Cage of lost stars":["starcage","gear","A captive star lights the path to a nearby wandering soul. Test Spirit Awareness once per case. The soul can follow the same light back. Keep the artifact after use.","spirits","","",""],
"Three promises":["clover","gear","A clover key opens a door the bearer once passed through in a dream. Test Locksmith once per case. The door shuts after one passage. Keep the artifact after use.","locks","","",""],
"Minute of mercy":["hourglass","gear","Turn the glass and ask what will happen if nobody interferes for the next minute. Test Divination once per case. The vision breaks as soon as an Agent intervenes. Keep the artifact after use.","divine","","",""],
"Coroner’s quill":["ink","gear","The quill writes a dead witness’s answer to a single written question. Test Psychometry once per case. It records what the witness believed, even if mistaken. Keep the artifact after use.","echo","","",""],
"The return ticket":["trainpass","gear","Recover the route to the last railway platform the bearer stood on, even in a shifting station. Test Navigate once per case. Only those holding hands can follow the route. Keep the artifact after use.","navigate","","",""],
"Portrait of a stranger":["cameo","gear","Borrow the face in this cameo for one conversation. Test Disguise once per case. A mirror still shows your true face. Keep the artifact after use.","disguise","","",""],
"Ariadne’s spool":["spool","gear","A gold thread traces one person’s most recent passage between worlds. Test Veil Perception once per case. The thread fades when the door is named aloud. Keep the artifact after use.","veil","","",""],
"Hush grenade":["hush","gear","Muffle all sound at one doorway until the start of your next turn. Spend one on the attempt. Test Throw for the effect. The GM sets the scene and resolves any consequences.","throw","","",""],
"Velvet smoke grenade":["smoke","gear","Grant one ally partial cover behind a curtain of violet mist for a round. Spend one on the attempt. Test Throw for the effect. The GM sets the scene and resolves any consequences.","throw","","",""],
"Ghostlight globe":["glow","gear","Reveal unseen footprints in one room for one round. Spend one on the attempt. Test Throw for the effect. The GM sets the scene and resolves any consequences.","throw","","",""],
"Decoy sovereign":["coin","gear","A gold coin calls out in your voice. Divert a listening creature for one action. Spend one on the attempt. Test Throw for the effect. The GM sets the scene and resolves any consequences.","throw","","",""],
"Portcullis charge":["breach","gear","Open a GM-designated sealed passage. The noise alerts the next room. Spend one on the attempt. Test Demolitions for the effect. The GM sets the scene and resolves any consequences.","demolition","","",""],
"Sunburst charge":["sunburst","gear","Flash daylight through a shadow barrier. It vanishes for one round. Spend one on the attempt. Test Demolitions for the effect. The GM sets the scene and resolves any consequences.","demolition","","",""],
"Rift breaker":["rift","gear","Collapse one minor rift for a scene. Anything already through it stays. Spend one on the attempt. Test Demolitions for the effect. The GM sets the scene and resolves any consequences.","demolition","","",""],
"Choir silencer":["silence","gear","Break a single echo ward. Everyone nearby loses their voice for a round. Spend one on the attempt. Test Demolitions for the effect. The GM sets the scene and resolves any consequences.","demolition","","",""],
"Last train charge":["sealcharge","gear","Clear a story obstacle during an evacuation. One stranded group can escape. Spend one on the attempt. Test Demolitions for the effect. The GM sets the scene and resolves any consequences.","demolition","","",""],
"HE · High explosive":["hexpress","gear","Use the rifle’s listed damage. Test the HE defense profile for each hit. Add 4 rounds to a matching reserve. Reload, then choose HE in Tactical or Weapon properties. On a miss, spend the round without damage.","rifle","","",""],
"AP · Armor piercing":["apexpress","gear","Use the rifle’s listed damage. Test the AP defense profile for each hit. Add 5 rounds to a matching reserve. Reload, then choose AP in Tactical or Weapon properties. On a miss, spend the round without damage.","rifle","","",""],
"Buckshot":["buckshot","gear","Use 2d6 in normal range, then 1d6 at long or extreme range. Add 4 rounds to a matching reserve. Reload, then choose Buckshot in Tactical or Weapon properties. On a miss, spend the round without damage.","shotgun","","",""],
"Slug shot":["slug","gear","One hit on one target. Keep the same damage die across all range bands. Add 4 rounds to a matching reserve. Reload, then choose Slug in Tactical or Weapon properties. On a miss, spend the round without damage.","shotgun","","",""],
"Dragon’s Breath":["dragonshot","gear","On a hit, ghostfire outlines the target until the end of the next round. No ongoing damage. Add 3 rounds to a matching reserve. Reload, then choose Dragon’s Breath in Tactical or Weapon properties. On a miss, spend the round without damage.","shotgun","","",""],
"Standard · Revolver cartridges":["round","gear","Standard issue for the service and heavy revolvers. Add 6 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","firearms","","",""],
"Box of shells":["shell","gear","A waxed carton from the canal patrol. Add 4 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","shotgun","","",""],
"Witness rounds":["silver","gear","A hit marks a manifested spirit for a scene. No extra damage. Add 3 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","occult","","",""],
"Pistol rounds":["pistolbox","gear","The porter counts each packet against a brass token. Add 7 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","handgun","","",""],
"Rifle rounds":["railbox","gear","Stamped with the heraldry of the night train. Add 5 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","rifle","","",""],
"Phantom tracers":["tracer","gear","For one round a struck ghost leaves a gold trail, even through walls. Add 4 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","rifle","","",""],
"Patrol drum":["drumbox","gear","Reserve rounds for a patrol submachine gun. Add 20 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","smg","","",""],
"Station belt":["beltbox","gear","A branch support crew signs for each belt. Add 30 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","mg","","",""],
"Fogbell stars":["flarebox","gear","The signal burns blue when a spirit passes through it. Add 3 rounds to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","handgun","","",""],
"Field arrows":["arrowcase","gear","White fletching makes spent arrows easy to find after a scene. Add 6 arrows to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","bow","","",""],
"Bastion tank round":["bastion","gear","An AP round issued for haunted vehicles. Select AP when you fire. Add 1 round to a matching reserve. Reload, then choose AP in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Aether tank round":["aether","gear","The target cannot phase through solid objects until the next round. Add 1 round to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Rampart tank round":["rampart","gear","Forgo damage on a hit to raise spectral cover for an ally for one round. Add 1 round to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Vesper artillery shell":["vespershell","gear","A successful hit silences one ritual for a round. Add 1 round to a matching reserve. Reload, then choose HE in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Dawnstar illumination shell":["dawnstar","gear","Replace damage with one scene of spectral daylight over the target. Add 1 round to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Gravefall artillery round":["gravefall","gear","A hit cancels the next spectral reinforcement in this scene. Add 1 round to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Rook rocket":["rookrocket","gear","A hit forces a flying ghost to land for a round. Add 1 round to a matching reserve. Reload, then choose HE in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Beacon rocket":["signalrocket","gear","Forgo damage to mark an evacuation route visible through magical fog for the scene. Add 1 round to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""],
"Oathkeeper rocket":["vowrocket","gear","A struck ward loses its next reaction to an allied spell. Add 1 round to a matching reserve. Reload, then choose Standard in Tactical or Weapon properties. On a miss, spend the round without damage.","heavyArms","","",""]
} $catalog$::jsonb;
 piece jsonb;
 stats jsonb;
 known jsonb;
 rid text;
begin
 for piece in select value from jsonb_array_elements(new.sheet->'items') loop
  stats:=piece->'system';
  rid:=coalesce(stats->>'approvalId','');
  known:=issued->(piece->>'name');
  if rid='' and known is not null and piece->>'type'=known->>1
   and coalesce(stats->>'catalogKey','') in ('',known->>0)
   and stats->>'desc'=known->>2
   and coalesce(stats->>'relic','')=known->>6
   and (known->>6<>'' or (
    (known->>3='' or stats->>'skill'=known->>3) and
    coalesce(stats->>'damage','')=known->>4 and coalesce(stats->>'healing','')=known->>5))
  then continue; end if;
  if rid<>'' and coalesce(stats->>'relic','')='' and coalesce(stats->>'catalogKey','')=''
    and coalesce(stats->>'protection','0')='0' and exists(
     select from public.item_requests r where r.id::text=rid and r.owner=new.owner and r.status='approved'
      and r.name=piece->>'name' and r.kind=piece->>'type' and r.description=stats->>'desc'
      and r.skill=stats->>'skill' and r.damage=coalesce(stats->>'damage','') and r.healing=coalesce(stats->>'healing',''))
  then continue; end if;
  -- A campaign GM cannot read a player's private requests. An unchanged
  -- entry on the saved revision was validated at the previous save.
  if tg_op='UPDATE' and exists(select from jsonb_array_elements(old.sheet->'items') prev where prev.value=piece)
  then continue; end if;
  raise exception 'Custom item "%" needs admin approval. Open Inventory to request it or remove it.',left(piece->>'name',90);
 end loop;
 return new;
end $fn$;
revoke all on function private.validate_issue() from public,anon,authenticated;
create trigger check_item_requests before insert or update of sheet on public.characters
 for each row execute function private.validate_issue();
