Match: api.webflow.com, mcp__claude_ai_webflow__data_cms_tool, mcp__claude_ai_webflow__data_component_props_tool, mcp__claude_ai_webflow__data_assets_tool, mcp__claude_ai_webflow__data_pages_tool, scripts/api/webflow, update_collection_items, upload-assets, update-metadata, copy-upload
# Webflow Data API, CMS and assets

Designer and MCP builder rules: `docs/services/webflow.md`.

## Pages and copy
- `POST /v2/pages/{id}/dom` needs a secondary `localeId`; on this primary-only site it answers 400. Page text and component props go through the MCP with the Designer open (`data_element_tool set_text`, `data_component_props_tool set_component_instance_prop_values`, `type: "string"`). Only CMS items take API text writes (`PATCH /v2/collections/{id}/items`, staged until a publish).
- `scripts/api/webflow/copy-upload.mjs` plans each write; a line can read "differs" while live when the same text sits in a second copy of the block. Check the page text before calling it a miss.
- Schema (JSON-LD): page setting or CMS rich text field, never plain text: `docs/reference/webflow-scripts-api.md`.

## CMS items
- Create items with `POST /v2/collections/{id}/items` and `{ "items": [...] }` (not `/items/bulk`); set `isDraft: false` or template pages show nothing on staging.
- Image fields: every write is "import from `url`". It stores a new copy (new `fileId`, double-id filename) and the copy never gets responsive `srcset`. `{ fileId, alt }` without `url` is a 400. Send `{ fileId, url, alt }`, rebuild a whole MultiImage array (a partial one drops images), never echo image fields in unrelated updates, and verify alt, not URL equality. Alt lives on the image, not in a separate alt field.
- Before a bulk image write, patch one item, publish it, and diff the live HTML for `srcset`. API-imported images (`<newId>_<oldId>_name`) never had `srcset`, so the write costs nothing there; Designer or Editor uploads (`<id>_name`) do, and most of The Guild's CMS images are now such uploads (23 Dec 2026).
- Static library images: `PATCH /v2/assets/{id}` with `{ altText }` is non-destructive and reaches the site on a full publish. Space bulk asset PATCHes about 1.5s apart; 820 back-to-back calls gave 13 429s.
- Bound fields cannot be deleted (409). Unbind elements, conditional visibility and attributes first. If Webflow still reports a binding after a headless unbind, open the page once in the Designer to refresh its record.
- Collections cap at 60 fields. At the limit, free fields before creating: snapshot values, delete one field type, create the merged fields, delete the next type. Run migrations with a dry run and an explicit `--apply`; re-verify before each delete. Merge option values as space-separated tokens and match with `[data-x~='token']`.

## Uploads
- The MCP cannot upload assets, set asset alt text or page SEO. Use `pnpm run upload-assets`, `update-metadata` and `update-seo` (`scripts/api/webflow/`); uploads dedupe by MD5.
- Upload cap is 4MB per file. Resize the long edge only. Animated GIFs: `sharp` keeps one frame and Webflow's AVIF drops animation, so extract frames with `ffmpeg` (`fps=15,scale=400:400:flags=lanczos`) and encode with `gifski`, lowering `--quality` from 70 by 5 until under 4MB, then lowering fps. Not `gifsicle --lossy` or the ffmpeg GIF encoder.

## Publishing
- A publish that returns 202 while `lastPublished` stays put means invalid CSS blocked it (see the unlink rule in `docs/services/webflow.md`). After a 429 wait the stated delay and send one call.

## Component props
- `update_prop` with several props in one call can write names onto the wrong props. Rename one prop per action, use a temporary name when swapping two, and read the list back.
- Before `remove_prop`, clear that prop's value on every instance on every page. It cleans only the page passed as `pageId`; elsewhere a hidden value stays that no tool can reach, and a CMS field bound to it cannot be deleted (409).
