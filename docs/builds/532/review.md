head: 873a8c87c033c76927333c492adefc6b218d0ee5
round: 2

## Actionable findings
- P2 #2 src/utils/autoAdvance.ts:108 Desktop mouse press released outside the slider or rows never fires pointerup there, so auto-play stays paused until the next click inside (autofix: manual) fix: in touchStart also listen for `pointerup`/`pointercancel` on `window` with `{ once: true }`, removed in cleanup.
- P2 #3 src/utils/mediaVideo.ts:57 Video hero hides the photo up front but a refused autoplay is swallowed, so the hero can sit empty for up to 6s and a slow video is removed for good (autofix: manual) fix: signal play() rejection or the video `error` event to finish(false) at once; only remove a slow video if it has failed.
- P2 #4 docs/reference/runtime-modules.md:1300 Module reference out of date for mediaTabs (still "below 768px"), offersSliderSplit (no auto-play note), heroImageScale and mediaVideo (no D6 contract) (autofix: manual) fix: update those four sections.
- P3 #5 src/utils/mediaVideo.ts:9 Header comment says the image stays underneath as poster, false for video heroes (autofix: manual) fix: add one sentence on the D6 hero path.
- P3 #6 src/utils/galleryLightbox.ts:36 Video-frame attribute pair duplicated from mediaVideo FRAME_SELECTOR (autofix: gated_auto) fix: import one shared selector constant.
- P3 #7 src/utils/mediaVideo.ts:31 HERO_FRAME_SELECTOR repeats heroImageScale's FRAME (autofix: gated_auto) fix: export FRAME from heroImageScale.ts and import it.
- P3 #8 src/utils/tabDropdown.ts:90 The /arts D2 justify-content rule also applies to /gallery, the reference menu (autofix: advisory) fix: check /gallery at 390; scope to /arts if it changed.
- P3 #9 docs/reference/site-head/newsletter-turnstile.css:3 `.cta-booking-newsletter_form > div` takes every direct div child out of flow, not only Turnstile (autofix: advisory) fix: narrow the selector to the Turnstile container after checking live markup.
- P3 #10 src/utils/mediaVideo.ts:28 `[data-video-src]` in FRAME_SELECTOR also makes /gallery tiles play inline, not asked by D7 (autofix: advisory) fix: confirm on staging; else skip frames inside `[data-gallery-lightbox]`.

## Previous round
- #1 resolved: src/utils/offersSliderSplit.ts:214 now calls `swiper.slideNext()` (loopFix runs), with `slideNext` added to the instance type at :38; fix report records a headless wrap 05 to 01 at 1440.
- #2 unresolved: autoAdvance.ts not touched by the delta.
- #3 unresolved: mediaVideo.ts not touched by the delta.
- #4 unresolved: runtime-modules.md not touched by the delta.
- #5 unresolved: mediaVideo.ts header unchanged.
- #6 unresolved: galleryLightbox.ts not touched by the delta.
- #7 unresolved: mediaVideo.ts not touched by the delta.
- #8 unresolved: tabDropdown.ts not touched; no /gallery check recorded.
- #9 unresolved: newsletter-turnstile.css not touched.
- #10 unresolved: no staging confirmation recorded.

## Spec
none (the delta fixes the D8 Offers wrap and breaks no Done-when line)

## Standards
none (the new comment and type member follow the module pattern and clean-naming rules)

## Verdict
ready: the delta is a one-line, regression-free fix of the only auto-fixable P2; the remaining P2s (#2 desktop pause can stick, #3 video hero blank up to 6s, #4 stale module docs) are manual and are merge-time risks for Stephen, not blockers for this round.
