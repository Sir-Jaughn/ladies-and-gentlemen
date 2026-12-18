# Character migration and recovery

## Existing worlds

The Actor type IDs and earlier skill IDs are unchanged. New fields receive schema defaults. Current HP, Sanity, Focus, skill ratings and item values remain the source of truth. Calculated limits appear separately. **GM overrides** changes projections. **Apply derived limits** clamps tracks and replaces Dodge with the base value, so use it only after review.

1. Save a world backup, prior system version and art. Work in a copy initially.
2. Check an injured character, a Medium, a custom skill and a weapon with a partly empty magazine. Compare before and after values.
3. In Token settings enable separate art for distinct portraits. Test one linked Agent on two scenes. Position, elevation, rotation and status effects should remain intact. Unlinked copies change only when the GM explicitly includes them. Check resource bars, vision and visibility before any bulk synchronization.
4. Do not run Starter case to upgrade an existing world. Its importer is for adding example documents.
5. To roll back, close Foundry and restore both the prior system and the matching world backup.

## Manual transfer

Use **Dossier → Export JSON** on an owned world Actor. In the portal choose **My Dossiers → Import JSON**, review and save. To return, export from the website and import on the matching world Actor. For a first import create a blank Actor of the same type. The Foundry importer requests a backup download and confirmation before replacing the destination inventory. Allow downloads. Verify the backup before relying on it.

The schema 1 format carries a stable UID, name, type, portrait, token image, attributes, skills, resources, favorites, bio, effects and inventory. World journals, token locations, scene data, legal ownership and chat messages remain local. Embedded item document IDs are regenerated. Rebind macros that refer to an old item ID. Transfer outside combat and clear expired markers.

A matching UID addresses the existing record. The same UID cannot create a second cloud copy for one owner. If a saved version has changed, export your edits, reload and reconcile manually. Select **Revisions** to review a previous version before saving it as a new one. Local storage retains up to three earlier revisions subject to browser quota. The cloud interface displays the latest 20 stored backups. Only the owner sees cloud backups.

## Optional cloud transfer

Sign into the portal in the same browser. From an owned world Actor choose **Cloud transfer**. Verify the table address shown in the companion window. Choose **Review Foundry copy here** or send a saved sheet to the table. Confirm the specific transfer on the other side and review it before saving. The connection expires after five minutes. No background merge occurs. The game receives no Supabase session or account password. If a browser blocks pop-ups, the native app opens an external browser, or the two windows cannot communicate, use the JSON route.

## Artwork

Bundled portraits and tokens travel by system path. PNG, GIF, JPEG or WebP portraits and tokens under 1.4 MB each can travel inline. Foundry must have permission to upload local artwork to the world folder. WebM, SVG, large files and external paths may require copying files and relinking by hand. The portal limits imported JSON to 6 MB. Large embedded files may exceed local storage quotas. Keep independent copies. Import trusted files only, and check the Token tab after transfer.

## International Register

No database migration is required for 0.4.0. Profiles keep their existing IDs, authentication and policies. New branch, department, specialty and background values live in the existing biography object. Standard gifts follow the calling, learned powers remain items and sheet resources remain independent of projections. Item weight defaults to zero on older Foundry records. Back up before changing the package. Restore the matching pre-update world backup and system version if a rollback is needed.
