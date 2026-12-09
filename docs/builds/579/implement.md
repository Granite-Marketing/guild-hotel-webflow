status: complete

- #579: commit 265a3e9 on build/579-press-add-the-client-s-links-to-the-cms- (on top of d53e4b2). Tests added in tests/scripts/press-reconcile.test.mjs: five-tab filing with link overrides, write plan (only filed links created, unique slugs, logos only where missing), stand-in photos (only darker approved photos, never over an existing photo). 12 of 12 pass with `node --test tests/scripts/press-reconcile.test.mjs`.
- Red runs: removing the unfiled guard in pressWrites made the write-plan test fail (10 pass, 1 fail); removing the "has a photo" check made the stand-in test fail (11 pass, 1 fail). Both restored.
- Live writes: 42 Press items created, 1 logo added (Architectural Digest), 42 stand-in photos set, site published to the webflow.io domain only. Every kept sheet link now appears as a card link on staging /press (checked against the page HTML); Visit California is held on purpose.
- Screens: /press at 390 and 1440, day and night, no horizontal overflow; new cards show their cream logo over a darker hotel photo.
- Checks: `node scripts/build-preflight.mjs packages && pnpm check` pass. ESLint has no flat config for .mjs files in this repo and Prettier is not installed, so neither could run. The client's CSV snapshot keeps its original em dashes as source data; published titles replace them with hyphens.
- Assumptions: docs/builds/579/ASSUMPTIONS.md rows 1 to 9.

## Fix round 1
- Gate: the press report copied the sheet note asking for a hand check on four held There San Diego rows. Fix 83c6193: renderReport passes notes through reportNote(), which states the fact instead. Test "the report states why a link is unverified..." seen red against the unfixed renderReport (doesNotMatch failed), then green; 13/13 press tests, 205/205 factory tests, pnpm check pass.
