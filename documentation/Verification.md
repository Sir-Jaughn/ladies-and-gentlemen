# Release verification · 0.3.0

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
