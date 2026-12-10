## Summary

Turned the old lesson, plan and brainstorm folders into short notes, decision records and automatic checks. Service notes now load by themselves before a matching tool call, and the root `CLAUDE.md` is a router under 8,000 bytes. All 74 old files are gone, each with a row below.

## Go through with Stephen before merge

1. Settings files: the runner copied the prepared `.claude/build.json` and `.claude/settings.json` in, because the build lock never opens that folder. Is the service notes hook the one you wanted switched on?
2. Are the lessons folded into `docs/reference/` short enough? No check can judge prose (marked unverifiable in validation).

## Known residuals

- P3, `docs/reference/runtime-modules.md:1138`: still names one deleted lesson file by bare name. Staged for your decision in #733.

## Follow-ups filed

#678 (guard cannot unlock spec-named `.claude/` files), #682 (settings edits, now applied), #733 (review residual).

## Visual review

Visual capture: 3 of 4 pages captured, visual round 1 of 2. Verdict: ready. Only comments changed in `src/`; `/location` is a guessed route (404), the map shows on home. No findings.

## How it was validated

`pnpm test:factory` 263/263 (base 218/218), `pnpm check` and `pnpm build:check` pass. Held-out checks: 26 pass, 3 unverifiable (two were this PR body, now supplied; one is prose quality). Review: ready, one P3.

## Post-deploy monitoring

No additional operational monitoring required: docs, tests and a never-blocking hook only; `dist/` is unchanged.

Closes #669
Closes #670
Closes #671
Closes #672
Closes #673
Closes #674
## Where every old document went

Git history keeps every removed document. Destination is a repo path, `bin` (covered elsewhere or shipped) or `outside` (a proposal below).

### Service lessons (#670)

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

### Other lessons (#671)

| Old path | Destination | Reason |
|---|---|---|
| `docs/solutions/conventions/button-fill-static-clip.md` | `docs/reference/button-system.md` | Rule kept short; the stretched SVG outlines it fixed are gone. |
| `docs/solutions/conventions/cms-driven-nav-links.md` | `docs/reference/component-patterns.md` | CMS-bound Collection List rule for nav and footer links. |
| `docs/solutions/conventions/cms-growing-lists-use-multi-reference.md` | `docs/reference/component-patterns.md` | Multi-reference rule and the slot limit; migration order is in scripts/api/webflow/CLAUDE.md. |
| `docs/solutions/conventions/designer-visible-css-embed-component.md` | `docs/reference/site-scripts.md` | Embed-component delivery, state-class scoping and the Layout Styles embed. |
| `docs/solutions/conventions/gsap-module-conventions.md` | `src/utils/CLAUDE.md` | Module rules for src/utils; the SplitText and footer rules are checked by tests/factory/gsap-module-rules.test.mjs. |
| `docs/solutions/conventions/per-item-heading-tag.md` | `docs/reference/component-patterns.md` | Two-copy heading or paragraph pattern with its Webflow limits. |
| `docs/solutions/conventions/room-sizes-one-range.md` | `scripts/api/webflow/CLAUDE.md` | Writers go through lib/room-size.mjs; tests/factory/room-size.test.mjs guards it. |
| `docs/solutions/conventions/sackers-small-caps-vertical-centring.md` | `docs/reference/style-guide.md` | Font offset values and how to measure them. |
| `docs/solutions/conventions/sitewide-body-text-size-lives-on-component-classes.md` | `docs/reference/style-guide.md` | Query-then-measure method for sitewide type changes. |
| `docs/solutions/conventions/stacked-tab-panels-sequenced-mask.md` | `src/utils/CLAUDE.md` | Reveal and panel rules for modules. |
| `docs/solutions/conventions/sticky-inside-component-instance.md` | `docs/reference/scroll-pin.md` | Sticky holds zero distance inside an instance; use a pin (stickyTabs.ts). |
| `docs/solutions/conventions/webflow-cms-image-emission.md` | `docs/reference/alt-text-pipeline.md` | Sizing facts folded in; the alt and re-import rules were already there. |
| `docs/solutions/design-patterns/cms-listing-thumbnail-field-webp.md` | `scripts/api/webflow/CLAUDE.md` | Thumbnail field script pattern. |
| `docs/solutions/design-patterns/hero-background-video-youtube-vimeo-poster.md` | `docs/reference/runtime-modules.md` | Module already documented there and in backgroundVideo.ts; platform advice added. |
| `docs/solutions/design-patterns/json-ld-listing-schema-from-bundle.md` | `docs/reference/webflow-scripts-api.md` | Slot cap and bundle injection pattern; generator rules in scripts/api/webflow/CLAUDE.md. |
| `docs/solutions/design-patterns/too-fast-scrubbed-animation-needs-timed.md` | `src/utils/CLAUDE.md` | Timed timeline instead of retuning scrub. |
| `docs/solutions/integration-issues/copy-ingestion-multi-format-parsing.md` | `scripts/api/webflow/CLAUDE.md` | Safe-parsing rules for scripts that read client files. |
| `docs/solutions/integration-issues/history-landmark-one-element-clip-scale-lockstep.md` | bin | CONCEPTS.md "Mask reveal" holds the rule; historyStickyYear.ts holds the layout. |
| `docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md` | bin | tests/factory/iframe-scroll.test.mjs and lenisRootClass.ts cover it; one-line rule in src/utils/CLAUDE.md. |
| `docs/solutions/integration-issues/lenis-main-thread-jitter-2026-11-27.md` | `src/utils/CLAUDE.md` | Idle loops, clearProps repaint and split timing rules. |
| `docs/solutions/integration-issues/map-scroll-freeze-roboto-2026-11-19.md` | bin | map.ts blockGoogleFonts holds the fix; the late-font rule is in src/utils/CLAUDE.md. |
| `docs/solutions/integration-issues/page-load-scroll-freeze-2026-11-16.md` | `src/utils/CLAUDE.md` | Lazy split and late-font rules; tests/visual/line-mask-lazy-split.spec.ts guards it. |
| `docs/solutions/integration-issues/scroll-driven-reveal-window-too-narrow.md` | `src/utils/CLAUDE.md` | Drive reveals from timeline time, with dwell and settle. |
| `docs/solutions/integration-issues/scroll-shake-mid-scroll-freezes-2026-12-03.md` | `src/utils/CLAUDE.md` | Frame-time rule now checked by tests/factory/gsap-module-rules.test.mjs; freeze sources listed. |
| `docs/solutions/integration-issues/scrollsmoother-vs-lenis-cache-divergence.md` | `docs/adr/0001-lenis-default-scroll-engine.md` | Engine choice and its consequences. |
| `docs/solutions/integration-issues/scrolltrigger-mobile-premature-animations.md` | `docs/reference/runtime-modules.md` | eagerImages is documented there; fetchpriority and CLS findings in src/utils/CLAUDE.md. |
| `docs/solutions/integration-issues/scrolltrigger-stale-positions-late-image-loads.md` | bin | scrollTriggerRefresh.ts implements the refresh layers and runtime-modules.md documents them. |
| `docs/solutions/integration-issues/smooth-scroll-jitter-has-invalidation-2026-11-30.md` | bin | tests/factory/scroll-jitter.test.mjs checks the selectors and root class; rules in src/utils/CLAUDE.md. |
| `docs/solutions/integration-issues/swiper-init-inside-cmsnest-injected-content.md` | `docs/reference/swiper-slider-setup.md` | Re-init rule for CMS Nest content. |
| `docs/solutions/test-failures/assertion-free-visual-tests.md` | bin | Visual specs in tests/visual assert; test:capture and test:regression are split by tag in package.json. |
| `docs/solutions/ui-bugs/css-attribute-selector-case-sensitivity-data-alignment.md` | `docs/reference/style-guide.md` | Case-sensitivity rule with the i flag (also in gallery-layouts.md). |
| `docs/solutions/ui-bugs/flex-item-shrinks-when-sibling-appears.md` | `docs/reference/component-patterns.md` | flex-shrink rule for logos and icons. |
| `docs/solutions/ui-bugs/hover-panel-above-follow-photo-z-layers.md` | `docs/reference/component-patterns.md` | Raise only the panel and children. |
| `docs/solutions/ui-bugs/ios-safari-pinned-full-bleed-short-and-stutter.md` | `src/utils/CLAUDE.md` | 100vh probe rule for full-screen sizes. |
| `docs/solutions/ui-bugs/mobile-swipe-opens-filter-dropdowns-normalizescroll.md` | bin | filterPanels.ts holds the travel guard (TAP_SLOP_PX); ScrollSmoother-only rule in src/utils/CLAUDE.md. |
| `docs/solutions/ui-bugs/modal-overflow-with-column-count-text.md` | `docs/reference/modal-setup.md` | Modal scroll CSS rule. |
| `docs/solutions/ui-bugs/step-crossfade-flashes-page-behind.md` | `docs/reference/component-patterns.md` | Fade the incoming over the opaque outgoing; quiz CSS is in rooms-quiz-crossfade.css. |
| `docs/solutions/ui-bugs/underline-on-inline-span-not-link-box.md` | `docs/reference/button-system.md` | Underline on an inline span; underlineHover.ts implements it. |
| `docs/solutions/workflow-issues/bundle-migration-and-release-gotchas.md` | bin | Root CLAUDE.md Custom Code Delivery covers module pattern, tagging and jsDelivr check; SplitText rules in src/utils/CLAUDE.md. |
| `docs/solutions/workflow-issues/feedback-section-name-to-wrong-animation.md` | outside | Method for reading section-named feedback; proposal in the PR. |
| `docs/solutions/workflow-issues/relayed-fix-briefs-must-state-breakpoint-scope.md` | outside | Brief-writing rule for every session; proposal in the PR. |
| `docs/solutions/workflow-issues/site-head-css-two-delivery-paths.md` | bin | Every site-head file is now imported by src/site.css; check rule kept in docs/reference/site-scripts.md. |
| `docs/solutions/workflow-issues/splitting-variant-components.md` | `docs/reference/component-patterns.md` | Variant-split method and gotchas. |

### Plans (#672)

| Old path | Destination | Reason |
|---|---|---|
| `docs/plans/2026-07-16-001-feat-react-devlink-private-factory-plan.md` | `docs/adr/0003-react-lane-client-repo-and-drift-rules.md` | Lane choice is already in docs/reference/hybrid-lane-routing.md; the client-repo, drift and promotion decisions become the record; scripts/factory/ is the shipped code. |
| `docs/plans/2026-10-19-001-feat-figma-snapshot-cache-plan.md` | `docs/adr/0002-figma-snapshot-committed-offline.md` | figma/README.md records how to refresh; the why (quota, one full fetch, committed raw file, manual lanes) becomes the record. |
| `docs/plans/2026-10-27-001-feat-rooms-quiz-plan.md` | bin | Shipped in src/utils/roomsQuiz.ts and src/utils/roomsQuizResults.ts; the module contract is in docs/reference/runtime-modules.md. |
| `docs/plans/2026-11-03-001-feat-mobile-figma-parity-plan.md` | bin | Work shipped; the snapshot is figma/mobile/ and the per-page diffs are in docs/figma/mobile/compare/. |
| `docs/plans/2026-11-10-001-feat-gallery-canvas-plan.md` | bin | Shipped in src/utils/galleryCanvas.ts; the rules are in docs/reference/runtime-modules.md and the term is in CONCEPTS.md. |
| `docs/plans/button-component-plan.md` | bin | Shipped: Button component in docs/reference/webflow-ids.md, looks in src/utils/buttonHover.ts and src/utils/buttonComponentAttributes.ts, contract in docs/reference/button-system.md. |
| `docs/plans/button-inventory-2026-12-03.json` | bin | Read-only audit snapshot of the old buttons; nothing reads it (only the plan and a prose mention in webflow-ids.md name it). |

## Proposals for outside this repo

Not written anywhere here; Stephen decides where they go.

- Every parallel build or worktree brief says: "commit a changeset, do not run `changeset version` and do not tag; the orchestrator releases once from the integration branch" (source: `parallel-branch-release-tag-collisions`; a tag from a feature branch drops the other branches' code from staging).
- Factory method (brief template for worktree and relayed fix sessions): every relayed fix brief quotes the user's words verbatim, adds only checked facts, states breakpoint scope every time ("below 768px only, desktop must not change" or "all sizes"; a phone screenshot defaults to mobile only), never uses "unless the Figma shows otherwise" as a scope rule, turns an ambiguous word into a Figma frame reference, and asks the session to verify 390px and 1440px and report desktop unchanged. Source: workflow-issues/relayed-fix-briefs-must-state-breakpoint-scope.md.
- Factory method (feedback intake, skill or shared conventions): when feedback names a section rather than an effect, look the section up in the client's component table, check which data attribute it carries, and if it has or sits next to more than one scroll animation, ask which one with a screenshot of each before the first release; if a fix "still feels the same", first check the right animation changed. Source: workflow-issues/feedback-section-name-to-wrong-animation.md.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
