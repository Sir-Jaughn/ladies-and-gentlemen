# Ladies & Gentlemen

A 1932 supernatural investigation game for Foundry VTT 14, with a React companion for Agents and their Game Masters.

[Visit the inn](https://sir-jaughn.github.io/ladies-and-gentlemen/) · [Read the field manual](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules) · [System manifest](https://sir-jaughn.github.io/ladies-and-gentlemen/system.json) · [Download the Foundry ZIP](https://sir-jaughn.github.io/ladies-and-gentlemen/ladies-and-gentlemen.zip)

The standalone Foundry system runs without a website or Supabase session. The portal supports local dossiers and optional account storage. Move a character between them with schema 1 JSON. Keep a world backup and a character export before any migration.

## International Register · 0.4.0

[Start Here](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules/0) · [World Atlas](https://sir-jaughn.github.io/ladies-and-gentlemen/#map) · [Classes](https://sir-jaughn.github.io/ladies-and-gentlemen/#compendium/Callings) · [Manual PDF](https://sir-jaughn.github.io/ladies-and-gentlemen/Field-Manual.pdf)

The shared library has 450 entries, including 228 branch profiles. The atlas adapts an approximate 1930 base for the 1932 setting. See [cartographic sources and limitations](foundry-system/maps/SOURCES.md) and the [GPLv3 terms for the separate political layer](foundry-system/maps/LICENSE.txt).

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
- `tools/package.py` builds the install archive in `releases`. Pages publishes it with the manifest.
- `documentation` and `rulebook` contain reference material.

Do not commit user exports, private case files, environment secrets, database credentials or privileged keys. Bundled campaign illustrations and branding remain subject to their respective owners’ rights.
