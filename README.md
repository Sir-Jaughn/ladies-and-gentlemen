# Ladies & Gentlemen

A 1932 supernatural investigation game for Foundry VTT 14, with a React companion for Agents and their Game Masters.

[Visit the inn](https://sir-jaughn.github.io/ladies-and-gentlemen/) · [Read the field manual](https://sir-jaughn.github.io/ladies-and-gentlemen/#rules) · [System manifest](https://sir-jaughn.github.io/ladies-and-gentlemen/system.json) · [Download the Foundry ZIP](https://sir-jaughn.github.io/ladies-and-gentlemen/ladies-and-gentlemen.zip)

The standalone Foundry system runs without a website or Supabase session. The portal supports local dossiers and optional account storage. Move a character between them with schema 1 JSON. Keep a world backup and a character export before any migration.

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
