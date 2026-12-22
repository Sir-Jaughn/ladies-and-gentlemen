# Ladies & Gentlemen · Midnight Salon & Token Effects · 0.9.0

An optional Foundry VTT 14 module. All chips are fictional. No payments, wallets, actor funds or external service are involved.

## Open Effects

After enabling the module, press **Shift + X**, click **✦ Effects**, or choose the wand in Token Controls. The Ladies & Gentlemen 0.8.0 sheet also has an **Effects** button. Pick an effect to preview it privately, even without a selected token. Press **Replay preview** to watch it again. Use **Play on scene** to share it. The **GM only** tab keeps scene cues and the moon beast separate.

You can [try all 22 new animations in Downloads](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads) before you install. No other animation module or account is required.

## Installation and updates

1. Back up the world. In **Setup → Add-on Modules → Install Module**, paste the [module manifest](https://sir-jaughn.github.io/ladies-and-gentlemen/lng-salon/module.json). For a manual installation, close Foundry and extract the module ZIP so that `Data/modules/lng-salon/module.json` exists.
2. In the world, open **Manage Modules**, enable **Ladies & Gentlemen | Midnight Salon & Token Effects** and reload. Use the **♠ Salon** button or **Shift + G**. You can change the shortcut in Foundry.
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

Select one owned token in an active scene. Optionally target a visible token for a player effect. The first target receives the cue. Without one, it plays on the selected token. Other viewers need visibility of both tokens. Reduced motion uses a short stationary cue.

| Folder | Shortcuts |
| --- | --- |
| Players · Shadow | Shadow step, umbral chains, night veil, void lance, eclipse gate |
| Players · Vampire | Crimson siphon, bat swarm, fang strike, blood rose, sanguine mist |
| Players · Priest | Consecration, seraph wings, absolution, exorcism, judgement |
| Players · Gunslinger | Quick draw, fan the hammer, ricochet, deadeye, scattershot |
| Players · Classic | Salon, effects palette, bullet, sword, claw, storm bolt, incantation, enchantment, field medicine, magic circle, shield, curse, wolf form and restore |
| GM only · 12 | Blood moon, Blackwood requiem, dealer seat, shuffle, deal or spin, reveal, next round, reset, eclipse, rift, moon beast and clear effects |

The GM installer creates 34 player macros and 12 GM macros. Running it again refreshes its existing entries. Roll and apply game outcomes on the sheet. Visual cues do not change damage, HP, Focus or conditions. Forms change only the selected token’s artwork and need permission to update that token. Use **Restore form** before removing the module or changing a transformed token’s art. **Clear effects** stops current animation overlays.

[Play guide](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules/guide/salon) · [Game system](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads)
