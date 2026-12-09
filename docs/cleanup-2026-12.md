# Docs clean-up, December 2026

Where each old document from the lesson, plan and brainstorm folders went (spec #669). Git history keeps every removed document.

The destination is one of: a repo path that exists, `bin` (the reason names what already covers it, or that the work shipped), or `outside` (a proposal for outside this repo, listed in the PR).

## Service lessons (#670)

| Old path | Destination | Reason |
|---|---|---|

## Other lessons (#671)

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

## Plans (#672)

| Old path | Destination | Reason |
|---|---|---|
