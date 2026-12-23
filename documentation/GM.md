# Keeper of the register

## The Grand Registry

- **Roster** opens a world actor. For an independent token on a map choose **Tokens**. The displayed threat level comes from matching the actor name in the bestiary. Unmatched threats show Unknown.
- **Private D100** displays a local notification without a chat entry. **Evidence** opens the current scene’s journal, creating it with no default player access on first use. Check ownership before entering secrets.
- **Scene** stores a shared clue count and a visual effect on the current scene. Treat both as public. Clear, Low mist, Rain and Embers leave lighting, vision and movement rules intact. **Maps** opens the scene options for lighting and fog.
- On the portal, **Close & archive** adds a reversible `[Closed] ` prefix to a case title. **Reopen case** removes it. No case is changed automatically. Field notes are a reading aid. Keep campaign secrets in restricted records.

## Before the session

Back up the world and use a test world first. Import The Thirteenth Chime through the GM dashboard. Check that you see four Agents, Nora Finch, the Night Hound and the Hollow. Assign ownership only on the relevant Agent. Review both maps. Set walls, lighting, fog, hidden tokens and vision before admitting players if the threat should start concealed. Keep the starter journal private.

Open **Journal → History & secrets** once for each Agent to create a restricted journal. Review its permissions whenever ownership changes, particularly if the GM was offline. An owner may edit their own journal. This feature is for play notes, not a tamper-proof audit log. Standard sheet checks follow the current chat roll mode.

## Running the mystery

Begin with an empty chair, a wet register and a clock that has just struck thirteen. Find a way into each scene even if the first roll fails. Ask whom the guest trusted. Offer the brass key, an overheard heartbeat or a helpful clerk according to the players’ approach. Keep the fountain reveal until they have evidence. The six-step midnight clock belongs to the current scene.

1. Select participants, then use the native Foundry Combat Tracker to add combatants, roll initiative and start the encounter. The tracker orders by DEX with a percentile tie-breaker.
2. Allow a move and an action, then ask for an eligible reaction. Confirm line of sight, action cost, reach and turn economy manually.
3. Read the proposed result before **Resolve**. Confirm the damage type and load. Enter any extra reduction for unusual effects. The receipt prevents a second application. Inspect the victim, especially after Fight back.
4. Check conditions. Use Tick bleed at the end of an affected turn. Roll First Aid before Stabilize and use Adjust to heal. Track any rescue deadline. Clear ended scene effects and manually adjudicate lingering powers.
5. Select several tokens and use **GM → Group SAN** for a shared event. Choose the loss for success and failure. Apply a specific failure consequence or let loss determine it. The GM and owners receive private results. Use Recovery for a follow-up.
6. Advance the turn. At debrief review marked skills, update notes and export characters.

## Armor and shields

Equip protective gear in Inventory. Physical hits test armor and bypass shields. Set **Damage type** to **Energy** for a weapon that tests shields and bypasses armor. Each track uses the strongest equipped piece of its kind. Armor Rating (AR) is the tier of the strongest equipped armor, from 0 to 2. It stays visible even when the last charge is spent. AR does not subtract damage. Tier I has 5 charges and Tier II has 10. In older dossiers, Protection 1 maps to Tier I and 2 or more maps to Tier II. Changing gear keeps the spent count. In Edit mode open **Inventory → Manage charges** to adjust the counters. Set spent to 0 when a refill is due.

Select a load in Tactical or set the Quick default in Weapon properties. Reserve transfers count rounds. Track special loads separately. Retribution uses its selected load automatically. HE and HESH use the HE profile. AP, APFSD and HEAT use AP. With the Shotguns skill, Buckshot deals 2d6 in normal range and 1d6 beyond it. Slug deals 1d10+2. Dragon’s Breath deals 1d8 and outlines the target through the next round. The GM tracks this effect. Other loads use Standard. Ratings for penetrating scenery are for the GM to adjudicate.

After reactions, the GM resolves each damaging hit once. With charges left, Standard and Buckshot halve on a 1 on 1d2. Roll 1d100 for HE (01–65), AP (01–25), Slug (01–35) and Dragon’s Breath (01–60). Round half damage up and spend 2 charges. Otherwise take full damage and spend 3. Spend at most the remaining charges. A depleted track gives no roll. Apply Veil Ward once after the checks. The attack receipt records each roll and cost alongside HP. Handle untargeted or narrative effects manually.

Under **Game Settings → Configure Settings → Ladies & Gentlemen** the GM can change the six chances per world. A 50% chance uses 1d2 and all other chances use 1d100. The ledger teaches the default odds. Try **Rulebook → Armor & ammo** with 7 damage and **Try 62**.

## Web campaign

An administrator assigns the GM role. Create a campaign, select it and add a registered player's account UUID. GM-only case files and evidence are private until edited to Team. Link related clues on the Evidence Board. A player must save their character into the campaign to share it. Create NPCs, Monsters and Entities from the same builder and assign them to the campaign. Use the encounter ledger for planned rounds and the rulebook for rulings. The portal is not a real-time combat server.

To remove access, revoke the member in the GM Panel. Ask the owner to detach their dossier before leaving a campaign. Membership grants access to team records, while the sheet's campaign assignment governs GM access. Refresh after a membership or role change. Exports and information already seen cannot be recalled.

The public repository includes the starter adventure and art. Treat those as available to anyone. Put campaign-specific secrets only in restricted records inside the world or database.

## Campaign dispatches

Select the correct campaign on World Atlas. Open a branch and choose **Manage campaign report**. The private GM record and team dispatch have separate text, status and flags. A private record takes precedence on the GM map. Choose the team file to see what players receive. The starting atlas stays intact.

In Compendium select a threat, then **Campaign notes**. Record statistics in the private file. From the selector choose the separate Agent dispatch and write a player-safe summary. Discovery stages label the new information you supply. Anyone can consult the base field guide. Keep undiscovered plot details exclusively in private records until you decide to share a summary.

Class talents, kit choices and prices are proposed house rules. Agree on them at the table. For medical supplies, choose **Use** and check the listed requirements. Foundry spends one use per completed attempt, including a miss. Canceling costs nothing. A successful check posts a separate recovery roll in chat. Apply it once through **Adjust**, up to the patient’s maximum. Reusable gadgets remain in inventory. For the repair case, reduce spent armor charges under **Manage charges**. Practice with **Rulebook → Gadgets and Field Medicine**.
