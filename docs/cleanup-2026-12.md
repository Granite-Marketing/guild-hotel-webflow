# Docs clean-up, December 2026

Where each old document from the lesson, plan and brainstorm folders went (spec #669). Git history keeps every removed document.

The destination is one of: a repo path that exists, `bin` (the reason names what already covers it, or that the work shipped), or `outside` (a proposal for outside this repo, listed in the PR).

## Service lessons (#670)

| Old path | Destination | Reason |
|---|---|---|
| `docs/solutions/integration-issues/webflow-data-api-builders-without-designer.md` | `docs/services/webflow.md` | Still-true builder, binding and headless-limit traps compressed to short rules; the per-build diary (Q-numbers) is dropped. |
| `docs/solutions/integration-issues/webflow-data-api-primary-locale-page-content.md` | `docs/services/webflow-data-api.md` | The 400 on primary-locale page text and the MCP route for page text. |
| `docs/solutions/integration-issues/mcp-api-gap-asset-pipeline.md` | `docs/services/webflow-data-api.md` | The MCP cannot upload assets, alt or SEO, so the REST scripts do it; the architecture write-up and review table are covered by `scripts/api/` and its tests. |
| `docs/solutions/integration-issues/webflow-mcp-slots-and-cms-lists-in-components.md` | `docs/services/webflow.md` | Slot wrapper div fix and the no-CMS-context-in-components limit. |
| `docs/solutions/integration-issues/webflow-mcp-input-placeholder-not-settable.md` | `docs/services/webflow.md` | Placeholder cannot be set headlessly; runtime route kept as one line. |
| `docs/solutions/integration-issues/webflow-mcp-element-builder-textblock-text-ignored.md` | `docs/services/webflow.md` | Use Paragraph or Heading instead of TextBlock, read the tree back. |
| `docs/solutions/integration-issues/webflow-unlink-truncates-url-values.md` | `docs/services/webflow.md` | Unlinking a variant can break CSS and silently block publishing; check `lastPublished`. |
| `docs/solutions/integration-issues/webflow-id-caching-strategy.md` | `docs/services/webflow.md` | The ID-cache rule moves from the root notes into the Webflow notes; the table itself lives in `docs/reference/webflow-ids.md`. |
| `docs/solutions/integration-issues/webflow-radio-group-name-published-as-data-name.md` | `docs/services/finsweet.md` | Radios publish `name="radio"`; restore from `data-name` (also one line in the Webflow notes). |
| `docs/solutions/integration-issues/animated-gif-compression-webflow-4mb-cap.md` | `docs/services/webflow-data-api.md` | 4MB upload cap; ffmpeg frames plus gifski recipe in two lines, the failed attempts dropped. |
| `docs/solutions/integration-issues/webflow-cms-image-alt-reimport-srcset-loss.md` | `docs/services/webflow-data-api.md` | CMS image writes re-import and lose srcset; probe one item first (already softened by the 1 Dec alt-on-image rule). |
| `docs/solutions/integration-issues/finsweet-cms-nest-v1-two-modes-collection-page-links.md` | `docs/services/finsweet.md` | Real attribute vocabulary, the `#` link trap and the replaced nest target. |
| `docs/solutions/integration-issues/finsweet-cmsfilter-double-flash-back-to-all.md` | `docs/services/finsweet.md` | Duration 0 plus one decode-gated fade, thumbnails for tiles, hidden-tab check. |
| `docs/solutions/integration-issues/finsweet-cms-filter-webflow-setup.md` | `docs/services/finsweet.md` | Form Block requirement, active class on the label, lowercase query params, 2-list limit. |
| `docs/solutions/integration-issues/gsap-fromto-startat-shared-property-scrub-reverse.md` | `docs/services/gsap-lenis.md` | One property per tween in scrubbed timelines. |
| `docs/solutions/integration-issues/gsap-ypercent-vs-css-translate-individual-property.md` | `docs/services/gsap-lenis.md` | Designer Move uses `translate`, so `yPercent` no-ops; rest state on `transform`. |
| `docs/solutions/integration-issues/lenis-stale-limit-html-height-100.md` | `docs/services/gsap-lenis.md` | Lenis content must be `document.body` and resize from the refresh event. |
| `docs/solutions/integration-issues/webflow-js-anchor-scroll-overrides-lenis.md` | `docs/services/gsap-lenis.md` | Webflow.js re-scrolls same-page hash links; stop propagation. |
| `docs/solutions/integration-issues/scrollsmoother-modal-paused-scroll-lock.md` | `docs/services/gsap-lenis.md` | ScrollSmoother-only rules (dialog outside the transformed wrapper, no body lock with pause, deferred focus); dialog Designer placement goes to `docs/reference/modal-setup.md` through the handoff list. |
| `docs/solutions/integration-issues/scrollsmoother-position-fixed-sticky-replacement.md` | `docs/services/gsap-lenis.md` | Fixed and sticky break under the smoother transform; use `[data-pin]`, already built (`docs/reference/scroll-pin.md`). |
| `docs/solutions/integration-issues/jsdelivr-50mb-dist-only-tags.md` | `docs/services/jsdelivr.md` | Kept as a fallback line: recent tags carry the full tree and serve 200, so the dist-only commit is no longer routine. |
| `docs/solutions/workflow-issues/webflow-cms-field-limit-migration.md` | `docs/services/webflow-data-api.md` | 60-field limit rotation, 409 on bound fields, token-plus-`~=` option merge. |
| `docs/solutions/workflow-issues/parallel-branch-release-tag-collisions.md` | `docs/services/jsdelivr.md` | Release only from the integration branch; the session-brief rule is also proposed for outside this repo. |
| `docs/solutions/workflow-issues/mobile-figma-snapshot-and-live-comparison.md` | `CLAUDE.md` | Figma has only this one lesson, so it becomes one root line (`docs/builds/669/notes/670-root-lines.md`); `scripts/api/figma/snapshot-mobile.mjs` already covers the snapshot. |

## Other lessons (#671)

| Old path | Destination | Reason |
|---|---|---|

## Plans (#672)

| Old path | Destination | Reason |
|---|---|---|
