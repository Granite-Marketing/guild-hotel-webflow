# Webflow Data API scripts (scripts/api/webflow)

Scripts here write to a client's live CMS. Mutations default to dry run and need `--apply`. Webflow platform traps live in `docs/services/webflow.md`.

## Room sizes
- A room's `size-label` and the size line of its details hold one size or one range, `180‑206sqft / 16‑19sqm`, with U+2011 (non-breaking hyphen) so the narrow card wraps to two lines. One size in two units is left alone.
- Every writer goes through `oneRoomSize` or `roomFieldValue` in `lib/room-size.mjs` (`copy-upload.mjs`, `fix-room-sizes.mjs`). Never paste client text into those fields directly: a content review once restored the doubled text word for word.
- After any room content change run `node scripts/api/webflow/fix-room-sizes.mjs --check` (exit 1 lists rooms showing two sizes), then `--apply`. Covered by `tests/factory/room-size.test.mjs`.

## Scripts that read client files (`parse-copy.cjs`)
- Treat every file and link as untrusted: spreadsheets with `{ cellFormula: false, cellNF: false }`, Google Sheets fetches with `redirect: 'error'` and a size check, paths resolved and kept inside the project, 50MB cap before parsing, `richTextHtml` sanitised, output paths relative.
- Helpers `throw`; only `main().catch` calls `process.exit(1)`.
- Short locale codes (`de`, `it`, `no`, `fi`) collide with English words: match them only delimiter-anchored or beside "translation" or "locale".
- Parse CSV through the same workbook parser as XLSX, so a fix lands once.

## Image fields
- Never rewrite a CMS hero image field to resize it: the write re-imports the file and drops `srcset`. A listing tile gets its own `Thumbnail` Image field, filled by a script with a 1600px wide WebP at quality 80 (about 100 to 290KB instead of 1 to 4MB).
- Thumbnail script shape: `create-field` then `run`, dry run unless `--apply`, `--item <slug>` for one-item probes, skip items that already have a thumbnail, copy the hero's alt into the thumbnail, check the 60-field cap first. Upload through the presigned flow; the response keeps `id` and `hostedUrl` at the top level or under `.asset`, so read both.
- New CMS items need a thumbnail too: rerun the script, or have the editor upload a 1600px image into the field.

## Template bindings
- When a template section is split per item, bind every element in it (images and every heading included), not only the text that differs today; why: V19, Key Features images and one heading stayed static on both Legal and Corporate after the text was bound (Stephen, 23 Dec 2026).

## Generated data
- A script that builds JSON-LD or similar from the CMS is read-only. It pages through published items, resolves references, takes every URL from one `SITE_URL` constant and hardcodes no site or organisation name. Placement and size limits: `docs/reference/webflow-scripts-api.md`.
- Migrating numbered field sets to a multi-reference: back up the parent items, create the child items in one `POST /items`, `PATCH` the multi-reference, read everything back (count, text, alt, image URLs load), publish and check, and only then unbind and delete the old fields.
- A staging check at width 390 must open as a touch phone (`isMobile` and `hasTouch`), not a narrow desktop window; why: phone-only code branches on `(hover: none)` and a narrow desktop skips it; fix: copy the context flags in `scripts/api/webflow/staging-check.mjs`, never only the viewport (#736)
