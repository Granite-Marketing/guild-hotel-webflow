# Webflow Scripts API and Custom Code Limits

How Webflow's custom-code surfaces behave, for anyone tempted to manage scripts through the MCP or API. The starter ships custom code as one bundle in a footer `<script src>` (see `CLAUDE.md` > Custom Code Delivery), which avoids nearly everything below. Read this before reaching for `data_scripts_tool`.

## Recommended route

- **Bundle:** one `<script src="https://cdn.jsdelivr.net/gh/<org>/<repo>@vX.Y.Z/dist/index.js">` in **Site Settings > Custom Code > Footer**, after the CDN tags (GSAP, ScrollTrigger, SplitText, Swiper, Lenis).
- **CDN tags and small inline config:** pasted directly into the site head or footer slot.
- **Data too large for a slot** (e.g. JSON-LD for a listing page): imported into the bundle and injected at runtime. See [Data API script notes](../../scripts/api/webflow/CLAUDE.md).

## Custom code slot limit: 10,000 characters

Page-level custom-code slots (page head, page before-body) hold at most **10,000 characters**, which is the limit a generated listing schema hit. Webflow has changed slot limits before and site-level slots may allow more, so check the character counter under the slot rather than assuming headroom. Count everything already in the slot plus the `<script>` wrappers. Anything that does not fit comfortably goes in the bundle.

## Releasing: a new tag changes nothing until the footer URL changes

jsDelivr serves a new git tag as soon as it resolves, but Webflow keeps serving the version named in the footer `<script src>`. The live site updates only when you edit that URL and publish.

1. Tag and push (`pnpm changeset version` does not tag; see [jsDelivr service notes](../services/jsdelivr.md)).
2. Confirm jsDelivr has the tag before touching Webflow:

   ```bash
   curl -sI https://cdn.jsdelivr.net/gh/<org>/<repo>@vX.Y.Z/dist/index.js | head -1   # expect HTTP 200
   ```

3. Edit the version in the footer `<script src>`, then publish. The site-wide head and footer are freeform site code, editable headlessly with the Webflow MCP `data_scripts_tool` (`get_site_freeform_code`, then `set_site_freeform_code` with the new version), so a session can bump the tag itself.

Pointing the footer at a tag that jsDelivr has not resolved yet breaks every script on the live site until it does.

## `data_scripts_tool` (Webflow MCP) behaviour

Measured in a spike on a test site. Relevant if a project registers scripts through the MCP or Data API rather than pasting into Site Settings.

### Actions

| Action | Purpose |
|---|---|
| `add_inline_site_script` | Register an inline script (`sourceCode`, max 2000 chars) |
| `list_registered_scripts` | List every registered script on the site |
| `list_applied_scripts` | List scripts applied to the site (404 if none) |
| `get_page_script` | Get scripts applied to one page |
| `upsert_page_script` | Apply registered scripts to a page by id |
| `delete_all_site_scripts` | Remove every site-level application |
| `delete_all_page_scripts` | Remove every application on a page |

### Rules

- **Inline only, 2000-character cap.** There is no action for an external `<script src>`. Webflow hosts the inline code on its own CDN. The workaround is a loader stub that creates a `<script>` element pointing at jsDelivr, but dynamically created scripts ignore `defer` ordering, so stubs need polling for CDN globals. That cost is why the starter uses a footer `<script src>` instead.
- **Register, then apply.** `add_inline_site_script` returns an `id`; `upsert_page_script` (or the site-level equivalent) applies it. There is no one-call inject.
- **`displayName` is 1 to 50 alphanumeric characters.** Hyphens and underscores are rejected ("must be between 1 and 50 alphanumeric characters"). Use camelCase (`animationsLoader`, not `animations-loader`). The name is slugified into the script `id` (`"Loader Test"` becomes `loader_test`).
- **Bump the version to re-register.** A duplicate `displayName` + `version` pair is rejected, even for a path-only change. Registrations accumulate; there is no delete for a single registration.
- **`delete_all_*` clears applied references only.** Registered scripts persist after `delete_all_site_scripts`, so you still cannot re-register the same `displayName` + `version`. Both delete actions return 404 "Custom code block not found" when nothing is applied; that is not an error.
- **`upsert_page_script` replaces every script on the page.** Sending one script removes all others. Always read, merge, write:
  1. `get_page_script`
  2. merge the new script into the returned array
  3. `upsert_page_script` with the full combined set
- **Site and page applications are independent.** Removing a script from a page does not remove its site-level application; both render in published HTML.
- **Registration fields:** `sourceCode` (required, max 2000), `version` (required, semver), `displayName` (required, rules above), `location` (`header` or `footer`), `canCopy` (copies on site duplication), `attributes` (key/value pairs on the script tag; available at registration and at application).
- **Applications stack across deploys.** Every `add_inline_site_script` applied anew adds another copy, so a per-deploy registration flow means `delete_all_site_scripts` plus re-registering every loader at a new version, every time.

## Related

- [webflow-ids.md](webflow-ids.md): cache page and script ids; verify them before any `upsert_page_script`
- [Webflow service notes](../services/webflow.md)
- [runtime-modules.md](runtime-modules.md): what the bundle runs, in order

## Schema markup (JSON-LD) per page

Built 30 Dec 2026 with `scripts/api/webflow/schema-markup.mjs`; record in `docs/seo/2026-12-30-schema-upload.md`.

- **Static page:** the page's own Schema markup setting, `PUT https://api.webflow.com/beta/pages/{id}/schema-markup` with `{ "jsonLdSchema": "<json text>" }`. Head code stays untouched, and 15,451 characters went in. `/v2/beta/...` is a 404, and `PUT /v2/pages/{id}` ignores the field without an error.
- **CMS template:** the template's own Schema markup box stays empty on purpose (Stephen, 30 Dec 2026). Each collection has a rich text field "SEO - Schema markup" holding `<div data-rt-embed-type='true'><script type="application/ld+json">...</script></div>`, printed by a rich text element with class `hide` at the end of the template. An empty field prints nothing.
- **Do not try to move it into the box or the head code.** Tested on Offers, 30 Dec 2026, on the published pages:
  - A plain text field stores the whole document unchanged (4,729 characters, line breaks included), but Webflow prints it HTML-encoded in both places: `"` becomes `&quot;` and `&` becomes `&amp;`. The JSON does not parse. In head code an empty field also leaves an empty script tag.
  - "+ Add field" on the box does not list rich text fields, and a rich text token written by API prints nothing in either place.
  - The API refuses a bare token in the box ("must be valid JSON"). A token inside a JSON string is accepted, and works only as `{{wf {&quot;path&quot;:&quot;<slug>&quot;,&quot;type&quot;:&quot;PlainText&quot;} }}`; the form the SEO description uses (`\"` and `\}`) prints empty.
  - One field per value could work for text only (`\u0026` and `\u0027` came through intact; a typed `"` or `&` does not). Not used: rooms, venues and the legal and corporate pages have lists of different lengths, and numbers would become text.
- A new item needs its own schema in the field. When page facts change, change the file, run `--apply`, publish, run `--check`.

## Large JSON-LD for a listing page

Try the page's Schema markup setting above first; the bundle route below predates it.

A listing page's JSON-LD (46 items came to 30,690 characters minified) fits no page slot (10,000 characters each). Generate it by script from the published CMS (`scripts/api/webflow/CLAUDE.md`), write the minified payload to `src/data/<page>-schema.json`, and inject it from a bundle module gated on `window.location.pathname` as a `script[type="application/ld+json"]` in `<head>` (`resolveJsonModule: true` in `tsconfig.json`; esbuild bundles the JSON). Googlebot indexes injected JSON-LD; confirm with the Rich Results Test. The schema is a snapshot: regenerate and release when items change. A linked static file is not reliably read, and a split across slots plus a CMS embed breaks on one stray comma. Per-item schemas use the CMS template route above.
