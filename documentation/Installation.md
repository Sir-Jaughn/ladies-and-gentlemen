# Installation and deployment

## Play on Foundry 14

1. Stop your world. Make a Foundry backup of it and keep your existing system directory outside the active systems folder.
2. Open Setup → Game Systems → Install System. Paste the full manifest URL below and select Install.
3. Create a disposable world using **Ladies & Gentlemen**. Launch as GM. Press Shift+L if the dashboard is hidden.
4. Choose **GM → Starter case** and confirm. Open **Maps**, activate The Grand Foyer, then open the GM journal. The two starter scenes begin with full visibility.
5. Assign Owner access on an Agent, assign the character to its player and review token behavior. Move your real game only after testing a copy.

```text
https://sir-jaughn.github.io/ladies-and-gentlemen/system.json
```

For manual installation, exit Foundry. Create a folder named `ladies-and-gentlemen` under the Foundry user-data directory's `Data/systems`. Extract the contents of the Foundry ZIP there. The ZIP contains `system.json` at its root. Avoid a double folder. Restart and check the version in Setup. The declaration in the manifest targets major version 14.

## Preview on this PC

With the website already built, open **Preview-Website.cmd** in the project folder. It serves the current build at [the local website](http://127.0.0.1:4275/ladies-and-gentlemen/) on this PC only. Close the window to stop. If port 4275 is busy, close the older preview before launching another one.

Use a guest dossier to try changes. Saves in the preview belong to this browser and address. Export JSON if you want to move a local Agent to the public portal. Signing in connects to the regular account service and saving there updates real records. The public server still supplies system updates through the manifest. For local testing, use the built ZIP in a separate Foundry installation or backed-up test environment.

## Portal development

Use Node 22 or newer, Python 3 and a current browser. From the repository root on Windows x64 run the commands below. The current lockfile is tested on Windows. On a different platform install the matching optional Rollup binary using npm install if required.

```sh
npm ci --prefix website
node --test tests/game.test.mjs
python tools/package.py
npm run build --prefix website
npm run preview --prefix website
```

Visit the preview address with the path `/ladies-and-gentlemen/`. For hot reloading use `npm run dev --prefix website`. Use a dedicated test backend for development. Copy `website/.env.example` to `website/.env.local` and replace both values with the test project's URL and publishable browser key. The committed defaults point at the live companion. Never put a privileged Supabase key or database password in a Vite variable.

## Database

The production project is configured. For a fresh dedicated Supabase project apply the files under `supabase/migrations` in timestamp order through the SQL editor or the linked CLI. Set the Auth site URL to the exact public site root with its trailing slash. Configure additional redirect URLs explicitly for any trusted preview. Run `tests/permissions.sql` in a test project. It opens a transaction and rolls back all fixtures.

The signup trigger creates a player, profile and preferences. Never grant the first visitor automatic administration. To commission the first administrator, register on the new portal and verify the email. Open Supabase Authentication → Users in the **Ladies and Gentlemen** project. Confirm the account UUID against the ID on the portal Account page. In the project SQL editor replace the bracketed marker with that UUID, then run this once.

```sql
update public.roles r
set role = 'admin'
from auth.users u
where r.id = u.id
  and u.id = '<confirmed-owner-uuid>'::uuid
  and u.email_confirmed_at is not null
  and not exists(select from public.roles where role = 'admin')
returning r.id, r.role;
```

Expect one row. Reload the site. The Admin Panel labels this account **Admin · You**. A unique index allows only one portal administrator. New registrations always start as Players. Only the administrator can change other members between Player, GM and Suspended. The panel cannot demote its owner or appoint another administrator. The project owner handles account recovery through Supabase. Foundry permissions are separate.

## Delivery

The Pages source is GitHub Actions. Push reviewed changes to main. The workflow tests the rules, builds the archive and web bundle, then deploys the Pages artifact. Check Actions and open the manifest and Downloads page after deployment. An automatic deployment does not apply database migrations. Run reviewed migrations separately before publishing a dependent frontend. Never point these migrations at another game's database.

When changing the release version, update system.json, package.json, the lockfile root, the download name in vite.config.js and the version labels in the site and guides. For a different site, update the Pages base, manifest links, allowed portal origin in operations.mjs, repository links and Auth settings.
