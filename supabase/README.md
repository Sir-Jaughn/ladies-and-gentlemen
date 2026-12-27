# Case registry

Apply migrations in order only to a dedicated project. See [Installation](../documentation/Installation.md) for the initial verified owner assignment. New portal accounts always begin as players. The private schema contains the role and membership helpers and database triggers. No privileged database credential belongs in the browser.

| Collection | Purpose |
| --- | --- |
| profiles, roles, preferences | Auth-linked profiles, assigned roles and personal campaign selection |
| campaigns, members | GM assignment and explicit membership by account UUID |
| characters | Versioned, owner-scoped schema 1 sheet with optional campaign assignment |
| attributes, skills, inventory | Security-invoker projections of sheet attributes, skill marks, equipment, weapons and powers |
| backups | Prior character versions, visible only to their owner |
| journals | Owner-only volumes with an optional link to an owned character. A deleted dossier leaves the journal intact. |
| records | Typed case files, evidence links, encounter notes, personal and shared journals, rolls, lore, rule additions, bestiary and compendium entries, announcements and notices |
| activity | Protected write log for roles, characters, campaigns and records |
| dossier-art | Private bucket partitioned by authenticated account UUID |

The portable character document is an atomic JSONB snapshot. Conditions, injuries, psychological entries, powers and equipment remain part of that snapshot. They do not each need a separate API round trip. Visibility is derived from membership and the chosen scope. Campaign GMs and portal administrators may edit assigned sheets. Personal journal and roll entries are restricted to the author. Published records can be read by anyone. The built-in rules and compendium live in source control. Portal additions are stored separately.

The role helper ignores signup metadata. A database trigger archives the prior character document and advances its version. The portal also filters writes by the revision last read and refuses to silently replace a newer version. Keep offline backups in addition to these revisions.
