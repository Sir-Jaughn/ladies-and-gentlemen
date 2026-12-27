# Ladies & Gentlemen

A supernatural investigation game for Foundry VTT 14, with a React companion for Agents and their Game Masters.

[Visit Ladies & Gentlemen](https://sir-jaughn.github.io/ladies-and-gentlemen/) · [Read the field manual](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules) · [System manifest](https://sir-jaughn.github.io/ladies-and-gentlemen/system.json) · [Download the Foundry ZIP](https://sir-jaughn.github.io/ladies-and-gentlemen/ladies-and-gentlemen.zip)

The standalone Foundry system runs without a website or Supabase session. The portal supports local dossiers and optional account storage. Move a character between them with schema 1 JSON. Keep a world backup and a character export before any migration.

## Midnight Salon & Token Effects · module 0.12.1

[Play guide](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules/guide) · [Midnight weapons](https://sir-jaughn.github.io/ladies-and-gentlemen/#compendium/Weapons/midnight) · [Downloads](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads)

The optional [Midnight Salon module](salon/README.md) adds blackjack, single-zero roulette, five-card draw, GM controls and animated token effects. In Foundry Setup, install the [module manifest](https://sir-jaughn.github.io/ladies-and-gentlemen/lng-salon/module.json) through Add-on Modules. Enable it in Manage Modules. Choose the wand in **Token Controls** or press **Shift + X**. Use **Animation** to preview built-in effects and optional layers from your Sequencer database (JB2A, Eskie Effects Free and BLFX). Use **Shift + X → Macros & rules → Install or refresh macros** for the GM and player macro folders. [Try the effects](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads/effects/pulse) in your browser. With system 0.23.1, each player can opt into **Sheet effects** for successful public attacks, calling talents, Medium gifts and medical checks. Use **Add to my hotbar** to put a shared macro in a free slot.

[See the six class frames](https://sir-jaughn.github.io/ladies-and-gentlemen/#downloads/effects/reconstruct). Select **Edit sheet → Token → Square border** to follow the calling, pick another design, choose brass trim or hide the border. The artwork stays separate from the frame. When an existing Foundry dynamic ring is enabled, switch it off on the Token page first.

Explore 12 new weapons and four additional Medium gifts. The online and offline readers share a practical play guide with eight topics. The 25-page printable manual includes the 24 chapters, play guide and reference tables. Existing character files use schema 1 in both directions.

## The Reliquary · 0.7.3

Open **Compendium → Weapons** and choose [Holy Weapons](https://sir-jaughn.github.io/ladies-and-gentlemen/#compendium/Weapons/holy) or [Unholy Weapons](https://sir-jaughn.github.io/ladies-and-gentlemen/#compendium/Weapons/unholy). Each collection holds five relics. Add one to a dossier to practice its checks against that Agent’s ratings.

In Foundry, use **Inventory → Add from catalog**. Use **Change form** to switch between weapons in a set or **Invoke** to read Testament. Read the [relic rules](documentation/Player.md#the-reliquary) for saves and rearming. Update Foundry to system 0.7.3 before importing relics. Existing schema 1 dossiers still work.

## The Agent’s Desk · website 0.7.2

Open the [Dashboard](https://sir-jaughn.github.io/ladies-and-gentlemen/#dashboard) to try a class before creating an Agent. Choose a skill, set the difficulty and roll. A Medium with 75% Channeling needs 37 or less for a Hard success. Try a bonus die to see both possible results. Practice uses the same percentile rules as the Foundry system. It never spends Focus, marks a skill or writes rolls to your dossier.

- **Resume** opens a draft on this device at its last chapter. For a saved dossier, the desk remembers your last selection and shows your pinned skills. Use **Skills → Practice D100** to roll while keeping edits open.
- **Country & branch** accepts a country, city, branch code or zone. Search for *Elba* to find the Rome office, then open the Safe Zone entry for the Fortress Monastery of Veyrus. The office and the territory have separate designations.
- **Import JSON** on the Dashboard or [My Dossiers](https://sir-jaughn.github.io/ladies-and-gentlemen/#characters) shows the incoming summary. If the ID matches, review the changes or open a separate copy with a new ID. Choose **Save sheet** to keep it. Export a backup before clearing your browser’s storage.

This website release works with Foundry system 0.7.1 and keeps the existing JSON format.

## The Grand Registry · 0.7.0

Start with [Create an Agent](https://sir-jaughn.github.io/ladies-and-gentlemen/#create) or reopen an assignment on the [Dashboard](https://sir-jaughn.github.io/ladies-and-gentlemen/#dashboard). Choose **More → Service card** on a dossier to print a card or save it as a PNG. Use **Export JSON** for the Foundry transfer.

The companion and system share illustrated reference plates, comparison tables and a 24-chapter field manual. Foundry opens in play mode. Select **Edit** to change ratings and **Done** to return to play. The dashboard has separate Skills, Abilities (when available), Gear and Dice tabs, plus scene and evidence tools for GMs.

## The Agency register · 0.6.0

The website and Foundry use the same brass clock, paper dossiers and resource symbols. On the web, choose **Create an Agent** to compare class talents, or **My Dossiers** to reopen a sheet. In Foundry, open the sheet for a service record, or use the movable dashboard for a quick roll. The five tabs, token settings, play rules and schema 1 files carry over from 0.5.0.

For a local build, follow [Preview on this PC](documentation/Installation.md#preview-on-this-pc). The public links above follow the last deployed version.

## Agent training · 0.5.0

Choose five skills and inspect their Regular, Hard and Extreme thresholds before saving. The website and Foundry share the same class recommendations. A schema 1 export carries pinned skills to the dashboard. Open Abilities to roll a named talent or check the cost of a gift. The GM tracks talent timing.

The importer compares the two dossiers before requesting a backup download. If Foundry skips an item or cancels the Actor update, the importer attempts to remove the newly returned items and keeps the previous inventory. See [Migration and recovery](documentation/Migration.md) before replacing a sheet.

[Start Here](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules/0) · [World Atlas](https://sir-jaughn.github.io/ladies-and-gentlemen/#map) · [Classes](https://sir-jaughn.github.io/ladies-and-gentlemen/#compendium/Callings) · [Manual PDF](https://sir-jaughn.github.io/ladies-and-gentlemen/Field-Manual.pdf)

The shared library has 462 entries, including 228 branch profiles. The atlas adapts an approximate 1930 base for the 1932 setting. See [cartographic sources and limitations](foundry-system/maps/SOURCES.md) and the [GPLv3 terms for the separate political layer](foundry-system/maps/LICENSE.txt).

## Start playing

- [Player guide](documentation/Player.md)
- [GM guide](documentation/GM.md)
- [Installation and deployment](documentation/Installation.md)
- [Migration](documentation/Migration.md)
- [Test report](documentation/Verification.md)
- [Version history](CHANGELOG.md)

## Project layout

- `foundry-system` contains the game, starter art, shared calculations, digital rulebook and starter case.
- `website` contains React, Vite and the Supabase client.
- `supabase/migrations` contains ordered PostgreSQL migrations for a dedicated project.
- `tests` contains portable tests and a transactional permissions fixture.
- `tools/package.py` builds the system and module archives in `releases`. Pages publishes both with their manifests.
- `node tools/manual.mjs` rebuilds the Markdown manual. On Windows with Node, Python, ReportLab, Georgia and Calibri available, `python tools/print-manual.py` refreshes the PDF from the same chapters.
- `documentation` and `rulebook` contain reference material.

Do not commit user exports, private case files, environment secrets, database credentials or privileged keys. Bundled campaign illustrations and branding remain subject to their respective owners’ rights.
