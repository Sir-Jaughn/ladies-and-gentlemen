# Release verification · 0.7.3

The browser checks add Saint Joseph’s Regulators from the Holy collection to a saved Agent, practice the combination save and verify both magazines on the exported sheet. They also exercise the Unholy filter and cartridge search. The native harness checks all ten relics with local Foundry 14 data models and dice. It covers control failures, consequence rolls, changing forms, separate magazines, special reloads, canceled offerings, failed chat delivery and reusable rites.

Run `node --test tests/game.test.mjs`, `python tools/package.py`, `npm ci --prefix website` and `npm run build --prefix website` from the repository root. The release build runs Chrome automatically on GitHub Actions. Locally use `npm run test:portal --prefix website` after building. Set CHROME_PATH if Chrome is installed in another location.

The release checks use a new browser profile for each width, 1366 and 375 pixels. The sample Agent is a Medium assigned to Cebu. Cloud requests use simulated responses. The tests cover the six chapters, view and edit controls, marking Channeling, journal updates, local storage, reopening a saved file, JSON export and the PNG service card. They also exercise item comparison, chapter progress, a bookmark, field notes, the branch view and the Gazette.

The table check passes that JSON to the actual sheet and dashboard modules with a simulated Foundry host. It checks a locked rating, an editable search, a skill roll, normal, critical and fumbled Telekinesis attempts, ready equipment, pin count, player and GM controls, a private roll, clues and atmosphere. A fixed sequence of die results makes the check repeatable. The 13 Node tests also render the templates for all four actor types and check schema 1 round trips.

These checks do not enter an installed world. Before a session, use a disposable Foundry 14 world to check account permissions, drag and drop, actor saves, GM journal permissions and scene visibility from a second connected player.

## Earlier verification · 0.6.0

Checked 20 December 2026 with a synthetic Medium. No live world or account was changed.

| Area | Checks |
| --- | --- |
| Shared logic | Eleven Node tests cover offline stylesheet and artwork dependencies, all six callings, bonus swaps, invalid picks, gift availability, partial inventory writes, a cancelled or rejected update and an interrupted cleanup. |
| Website | Chrome at 1380 and 375 pixels. Followed links from Medium to Afterimage to Spirit Awareness to a practice check. Checked Hard 32 and 33 at rating 65, a fumble and an invalid result. Swapped bonuses, restored recommendations, saved locally and exported a Medium with five pins. Account calls were simulated. |
| Website navigation | Compared all six class previews, exported from My Dossiers, used keyboard search and switched between Case Files and Downloads. Kept a draft, changed its branch without losing training and switched class while retaining a chosen portrait. |
| Foundry 14 | Passed that export through the installed core Actor and Item models. Checked ratings, favorites and inventory. Rendered each calling and rolled its talent at Hard difficulty. Retested the case importer, tokens, initiative and combat. The harness simulates documents, permissions, windows and persistence. |
| Dashboard and reader | Used Chrome with a simulated actor to change difficulty, toggle pins, test Focus restrictions and switch classes. Checked links and the practice form in the standalone reader. |
| Website appearance | Checked the homepage from 320 to 1920 pixels, the active navigation indicator, the contrast of class labels and the compendium card background on hover. Checked the print stylesheet shows the sheet summary and hides editing controls. |
| Foundry appearance | Rendered all six views per actor type in Chrome with local Foundry 14 styles and fonts. Checked for horizontal overflow in the main sections at window widths of 860 and 420 pixels. Exercised the minimize button and a phone-size dashboard. |
| Manual | The 38-page print build passed the page footer clearance check. |

The desktop preview used a local Vite server bound to 127.0.0.1. Its installer and the packaged system ZIP matched byte for byte. The public site and the installed world were outside this test.

The checks below are historical results and manual acceptance steps for the earlier release.

## Release verification · 0.4.0

Prepared 18 December 2026. No installed game or campaign world was upgraded.

| Area | Evidence and scope |
| --- | --- |
| Shared logic | Six Node tests cover percentile checks, compatibility, injury, ammunition, token sync, 450 catalog entries, 228 branch profiles and schema 1 round trips for all six callings. |
| Foundry 14 | Ran the native harness with local v14 core modules. Loaded an exported Medium through native Actor and item schemas, verified branch, Channeling and inventory, and rendered the five tabs plus token settings for all actor types. Rechecked starter case idempotence, reactions, failed posts, grapples, range, damage and initiative. Windows, users and persistence are simulated. |
| Website | Tested the built site in Chrome at desktop and 375 px widths. Searched the atlas, looked up a class and skill, bookmarked a chapter, restored a draft, saved a Medium, downloaded JSON, added a weapon and followed a Cebu search result. |
| Accounts | Used isolated mock sessions for sign-in, recovery, existing roster, admin, campaign management, GM vs team forms, cloud saving and two-way transfers across browser origins. No real email was sent. |
| Supabase | Ran a transaction with a synthetic dossier in the dedicated project. Checked a revision, an invited player, a GM, outsider, suspended account and guest visibility. Zero restricted rows were visible anonymously. The transaction rolled back. Existing permissions and tables remain in use. |
| Manual | Checked layout at A4 width and rendered samples of the cover, introductory text and skill table from the 37-page PDF. |

## At the table

Before updating a campaign, make a backup and check a copy of the world. A live multiplayer session, real email delivery, production sign-in and the Foundry file picker still need an in-session check. Custom items, medical outcomes, talent permissions, turn limits and discovery are adjudicated by the GM. World borders are approximate. Some office details use shared fictional templates. The public reference guide is visible to guests. GM statistics and unrevealed clues belong in the private campaign files.

## Earlier checks

### 0.3.0

Prepared 18 December 2026. Checks used separate test data. No installed game or campaign world was upgraded.

| Area | Evidence and scope |
| --- | --- |
| Foundry v14 | Loaded the package with locally installed v14 core modules, the native dice engine and document schemas. Generated sheet contexts for four actor types and all item types. Checked scene, token, chat and starter journal shapes. The harness substitutes application windows, socket persistence and users. |
| Legacy compatibility | Partial old skill and resource records retained their saved values while missing fields received defaults. Tested a custom rating and spent HP. A real campaign copy remains to be checked. |
| Starter case | Two imports yielded seven actors, two scenes, one journal and eleven tokens. |
| Token management | A two-scene fixture verified the linked-only update, explicit independent inclusion, owner checks, separate artwork and appearance-only patches. No live multi-client scene was used. |
| Dice and combat | Validated shared units and all percentile outcomes, Quick and Tactical attacks, ammunition, rapid pair, misses, reactions, protection, Escape, Disarm, Recover, range, receipt checks and duplicate GM clicks. Pure tests cover Parry and Block ties. |
| Powers and psychology | Telekinesis deducted two Focus in both environments. Loss thresholds, breakdown and injury labels passed pure-function tests. Live confidential journal permissions, group prompts, recovery and combat expiration still need table testing. |
| Portable data | Schema 1 round trip, image references, inventory and rejection of unknown versions passed. Browser test created a Medium, rolled, spent Focus, fired a rapid pair, saved, exported, reimported and saved again. One record remained at revision 3 with 8 Focus and 4 rounds. |
| Portal | Production build succeeded. Chrome tested the guest flow with static files and an empty public-record fixture. All nine Medium tabs and the public navigation pages fit a 390-pixel viewport. Also inspected the 1380-pixel landing page. |
| Database | Ran both project migrations. The rollback fixture verified a GM campaign insert, member and outsider reads, restricted evidence, blocked role escalation, blocked public publishing, revision creation, private journals, suspended access and anonymous visibility. Supabase security advisors returned no findings on this check. No live registered test user was retained. |
| Release | GitHub Actions build and Pages deploy succeeded on the [initial release run](https://github.com/Sir-Jaughn/ladies-and-gentlemen/actions/runs/50222053373). Opened the public homepage and the 0.3.0 manifest. The public ZIP triggered a download. Local packaging checked the manifest, entry points, styles and archive integrity. |

## Reproduce

Run `node --test tests/game.test.mjs`. To exercise Foundry modules on a licensed local installation, run `node tests/native.mjs "<absolute path to Foundry resources/app>"` with a Node runtime supporting module.registerHooks, such as Node 24. The harness loads local Foundry modules without distributing the engine. In an isolated Supabase test project apply the migration files and run `tests/permissions.sql` as project owner. Check that the transaction rolls back and leaked is zero.

## Remaining acceptance tests

1. Sign up and verify a real email, sign in, request a reset, follow the email and replace the password. No unsolicited email was sent for testing. Check provider delivery limits before inviting the group.
2. Use separate GM and player browsers. Verify UUID membership, team visibility, GM-only evidence, private artwork upload and simultaneous edits against a saved revision.
3. Open a backed-up copy of a world. Check persisted sheet edits after reopening, GM and owner token changes in two actual scenes, tracker portraits, ward timing, unlinked NPCs and confidential journal access after ownership changes.
4. Try browser-to-browser transfer in both directions with your signed-in account. Verify permissions to upload portrait files. In the desktop client, popup and opener rules may require manual JSON instead.
5. Review free plan usage. Sheet history stores complete snapshots and embedded art increases storage use. Keep offline exports.

## Scope

The portal is an asynchronous companion with explicit save and refresh. It does not stream tactical movement or automatically merge concurrent edits. The GM adjudicates line of sight, the number of actions spent across a turn, ritual outcomes, status removal, healing and narrative consequences. Live portal suspensions affect application data access. They do not remove the user's Supabase Auth identity. Default skills have category-based guidance. The compendium and bestiary are starting collections that can be extended through the portal.
