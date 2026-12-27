# Ladies & Gentlemen · Midnight Salon & Token Effects · 0.12.0

An optional Foundry VTT 14 module. All chips are fictional. No payments, wallets, actor funds or external service are involved.

## Open Effects

After enabling the module, choose the **wand** in **Token Controls** or press **Shift + X**. Both the Salon and Effects tabs are inside that panel. The Ladies & Gentlemen character sheet also has an **Effects** button. Pick an effect to preview it privately, even without a selected token. Press **Replay** to watch it again. Use **Play on scene** to share it. The **GM only** tab keeps scene cues and the moon beast separate.

Drag the panel by its title bar or double-click the title to return it beside the toolbar. A successful cast closes Effects so you can see the map. Press **Pin** to leave Effects open between casts. The keyboard shortcuts and existing hotbar entries still work.

## Add your own pack layers

1. In Setup, update Midnight Salon under **Add-on Modules**. For optional effects from your character sheet, update Ladies & Gentlemen to 0.23.0 or later under **Game Systems**.
2. In **Manage Modules**, enable Sequencer plus any of JB2A, Eskie Effects Free or BLFX. Reload. These packs are optional, installed separately and provided by their authors.
3. Open **Macros & rules** to see which clips are available. **Effects → Animation → Auto** combines the preferred sources for each stage. Pick a single pack to use its clips or **Built-in** for the original artwork alone. Each preference is saved per world and user on this device.
4. Try **Medium → Kinetic Pulse** or **Party → Hold the line**. **Replay** is private. Select your own token, target a visible token and choose **Play on scene** to share the cue with viewers who can see both.

The 44 individual effects each have three pack choices. Another 23 sequences combine these effects. Native Sequencer effects follow their tokens and respect visibility. Directional attacks and private previews use the same local WebMs on the Salon canvas. Each client plays the shared cue once. Built-in artwork remains available without packs. No third-party animation files are included in either ZIP.

Choose **Callings** to play an Agent’s talent. With all three packs enabled, Auto uses a layer from each pack. For **GM only → Blackwood fog**, select a token, optionally target another visible token and press Play on scene. The JB2A version uses the complete large white fog clip and disperses after 8.875 seconds. It leaves visibility, movement and lighting unchanged.

[Preview all 67 animations in Downloads](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads/effects/reconstruct). The website uses the original artwork and shows the preferred timing for each source. The clips stay on your Foundry server.

## Link your sheet

Each player can toggle **Sheet effects** in **Shift + X**. Successful public attacks against a target, calling talents, Medium gifts and medical checks can then play their effect. Choose a single acting token if you have several copies on the scene. Private rolls, misses and cancelled actions stay quiet. The switch starts off so that you can keep using Automated Animations without playing two effects for one action.

For one-click cues after the GM installs the shortcuts, choose an effect and press **Add to my hotbar**. Foundry uses the first available slot. If the macro is already there, the panel tells you where to look. You can always play a cue directly from the panel.

## Installation and updates

1. Back up the world. In **Setup → Add-on Modules → Install Module**, paste the [module manifest](https://sir-jaughn.github.io/ladies-and-gentlemen/lng-salon/module.json). For a manual installation, close Foundry and extract the module ZIP so that `Data/modules/lng-salon/module.json` exists.
2. In the world, open **Manage Modules**, enable **Ladies & Gentlemen | Midnight Salon & Token Effects** and reload. Use the wand’s **♠ Salon** tab or **Shift + G**. You can change the shortcut in Foundry.
3. As GM, choose **Macros & rules → Install or refresh macros**. Open the Macro Directory and look under **Ladies & Gentlemen**. Drag entries from **Players** or **GM only** to your hotbar. The buttons in the Effects tab work without shortcuts.
4. **Table → Take the dealer seat** opens one table for this world. Use one browser session per account. The GM who claims the seat runs the table.

### Missing from Manage Modules?

The module folder must be called `lng-salon`. Windows users can close Foundry and check `%LOCALAPPDATA%\FoundryVTT\Data\modules` if using the default data path.

- If an older ZIP produced `Ladies-and-Gentlemen-Midnight-Salon-v0.8.0` with `module.json` directly inside, rename that folder to `lng-salon` if the destination is free. Reopen Setup and update the module.
- When installing manually, place the contents of `lng-salon.zip` directly in `Data/modules/lng-salon`. A second folder inside that directory prevents detection. Keep only one installed copy.
- Restart Foundry after a manual installation. Enable the add-on in each world, then refresh the macros once to add the new hotbar entries. The system and the module have separate versions.

## Dealer procedure

Choose a game before accepting wagers. A fresh session gives a guest 500 chips. A seat remembers its balance until **Close table**. Guests may change or withdraw a bet before dealing. Use **Refill** if a stack falls below the minimum. A maximum of six player seats share the table.

- **Blackjack** runs in seat order. Hit, stand or double on the initial pair. A natural pays 3 to 2. A tie returns the bet. The dealer stands on soft 17. Select **Play dealer** after all players finish.
- **Roulette** uses a single zero. A correct number pays 35 to 1. Red, black, odd, even, low and high pay even money. Green zero defeats those outside bets. Choose the wager before selecting a chip. Press **Spin** to settle.
- **Five-card draw** uses a 10-chip ante. Check your GM whisper. Select zero to three positions and confirm once, or fold. The last live player must stay in. **Show hands** compares the hands. Ties split the pot and any odd chips go in seat order. A lone guest plays against a fixed five-card house hand. The GM sends the cards and knows all hands. Use a separate guest account for competitive play. Whispers remain in chat history.

**Shuffle** is available before a deal. **Next round** provides a fresh deck. If a guest disconnects, use the seat control to stand or hold. **Reset round** cancels open stakes and preserves completed results. A GM reconnecting without the private deck can resume with open wagers refunded. **Close table** clears the session’s stacks. Deleting the module does not remove installed world macros.

## Token actions

Select one owned token in an active scene. Optionally target a visible token for a player effect. Clear extra targets before you play the cue. Without one, it plays on the selected token. Other viewers need visibility of both tokens. Reduced motion uses a short stationary cue.

| Folder | Shortcuts |
| --- | --- |
| Players · Shadow | Shadow step, umbral chains, night veil, void lance, eclipse gate |
| Players · Vampire | Crimson siphon, bat swarm, fang strike, blood rose, sanguine mist |
| Players · Priest | Consecration, seraph wings, absolution, exorcism, judgement |
| Players · Gunslinger | Quick draw, fan the hammer, ricochet, deadeye, scattershot |
| Players · Medium | Telekinesis, Kinetic Pulse, Psychometry, Spirit Sight, Veil Ward, Lantern of Salt, White Thread, Hush of Velvet, Black Glass Hex, Binding Thread |
| Players · Party | Hold the line, field rescue, double tap, search the scene |
| Players · Callings | Investigator · Reconstruct, Enforcer · Intercept, Medium · Afterimage, Scholar · Cross-reference, Physician · Triage, Scout · Backtrack |
| Players · Classic | Salon, effects palette, bullet, second sight, trail mark, shock wave, bow shot, guiding thread, close strike, sword, claw, storm bolt, incantation, enchantment, field medicine, magic circle, shield, curse, wolf form and restore |
| GM only · 16 | Blackwood fog, blood moon, Blackwood requiem, dealer seat, shuffle, deal or spin, reveal, next round, reset, eclipse, rift, moon beast, thirteenth stroke, the breach, the hunt and clear effects |

The GM installer creates 60 player macros and 16 GM macros. Running it again refreshes its existing entries. Roll and apply game outcomes on the sheet. Visual cues do not change damage, HP, Focus or conditions. Forms change only the selected token’s artwork and need permission to update that token. Use **Restore form** before removing the module or changing a transformed token’s art. **Clear effects** stops current animation overlays.

[Play guide](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules/guide/salon) · [Game system](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads)
