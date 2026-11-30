head: d0a66cd385b6e3fd4a11f3d3dc135daaa1875950
round: 1

## Actionable findings
- P2 #3 src/utils/hoverImageSwap.ts:65 Book a table photo clones load eagerly at full size on every page (autofix: manual) fix: copy srcset/sizes onto each clone and build the clones lazily (first open of #book-table or first row pointerenter) instead of loading='eager' at init.
- P2 #4 src/utils/modals.ts:243 In-place art/artist pop-up swap (N29) has no test (autofix: manual) fix: extract isInPlaceSwap/inPlaceSettleMs as pure helpers with unit tests, and add a Playwright fixture spec for open art piece, step to artist, back, ESC, focus inside the one open dialog.
- P2 #6 docs/reference/site-head/reveal-prehide.css:15 New nav pre-hide rule uses :has() before a descendant combinator, the shape this branch's N37 rule bans (autofix: manual) fix: have heroImageScale (or the head) set a marker such as `html.has-hero-photo` / a data attribute on the nav and key the rule off it; update tests/factory/hero-load-order.test.mjs to match.
- P2 #7 docs/builds/476/review-response.md:13 N2 and N26 have no committed closure record (proven with what was checked, or not reproduced) (autofix: manual) fix: record each item's closure and evidence (timed frames for the N2 newsletter fade; /arts vs /gallery Filter-by open/close timings for N26) in a committed build doc and the PR body.
- P3 #5 src/utils/modals.ts:354 Reduced-motion users wait ~0.9s for focus after an in-place swap (autofix: gated_auto) fix: return 0 from inPlaceSettleMs when prefers-reduced-motion: reduce matches.
- P3 #8 src/utils/heroImageScale.ts:59 Nav held at opacity 0 (here and reveal-prehide.css:15) stays clickable and focusable while invisible (autofix: manual) fix: add visibility hidden to the pre-hide and include visibility in the fade (autoAlpha semantics per gsap-module-conventions).
- P3 #9 docs/reference/site-head/modal-bar-align.css:18 N36 `top:-1.2px` nudge scoped by `.image-bg` may shift back labels in other image-bg dialogs (autofix: manual) fix: scope the rule to `#book-table` (or a dedicated combo) and note the measured fonts it depends on.
- P3 #10 src/utils/hoverImageSwap.ts:36 Book a table ids and classes hard-coded inside the generic data-attribute swap module (autofix: manual) fix: move prepareVenueSwap into its own small module, or ship the data-hover-swap attributes in the Designer.

## Spec
- N2 (investigate, taste) and N26 (taste): no code change and no committed closure. The issue says "Each item closes as: proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked"; review-response.md says N26 sub-nav motion is "not capturable". Finding #7.
- N38 "filled and outline hexagon buttons and the sub-nav base use Omar's shapes": the diff changes only submit inputs; button-system.md states the sub-nav bars already clip to the same 7px chamfer (fits "fix only what fails") but nothing records that check.
- N38 inputs and N24/N31 live in Designer-embed CSS (button-system.css, gallery-canvas.css), not the bundled site.css, so they cannot pass on staging until those embeds are re-pasted; the fix stage should make sure this is owned, not left as a hand step.
- N33 "the hero image dissolves in first, then the nav appears, then the heading and text": nav starts at 0.7s while the 0.9s photo fade is still running; reads as intended overlap, flag for Stephen's taste check.
- N24 /gallery relies on existing galleryCanvas resize handling for height-only changes (not changed or verified in the diff).
- No unrequested behaviour beyond what items need. Remaining items (N1, N3, N13, N16, N22, N25, N28, N29, N31, N35, N36, N37) have matching code; full detail in docs/builds/476/review/two-axis.md.

## Standards
- reveal-prehide.css:15 breaks the branch's own documented rule (smooth-scroll-jitter-has-invalidation-2026-11-30.md, Rules: "no :has() before a combinator, in CSS that is live while the page scrolls"). Finding #6.
- modal-bar-align.css:12-18 measured pixel nudges (`top:2px`, `top:1px`, `top:-1.2px`) rather than alignment fixes (designer-visible-css-embed-component.md rule 1: classes first). Judgement call; #9 covers the scope risk.
- heroImageScale.ts:59 opacity-only hide on the nav (gsap-module-conventions rule 3, autoAlpha keeps pointer events honest). Finding #8.
- gallery-canvas.css `100dvh` over `100svh`: CLAUDE.md's svh rule is for heroes; acceptable here, judgement call.
- Clean: module pattern, no em dashes, solutions doc frontmatter, autoAlpha in swapInPlace.

## Build vs buy lens
none (no approved libraries declared; autoAdvance's timer is small and Swiper autoplay is already used where Swiper owns the slider)

## Verdict
fix-first: no P0/P1, but four P2s (eager full-size image downloads on every page, an untested modal-stack change, a :has() rule the branch itself bans, and missing closure for N2/N26) should be fixed in the next round.
