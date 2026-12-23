status: complete

Integration branch: build/854-spec-guild-feedback-round-2-23-dec-gener

- #855 V9 hero: merge 5f84be9 (ticket 6ed1d95). Tests: approved pinned changes in hero-image-scale.spec.ts, hero-on-load.spec.ts, hero-load-order.test.mjs; new 390/1440 frame-sampling tests in hero-on-load.spec.ts. Red run on unfixed code: hero-load-order "the photo is visible from the first paint (V9)" failed; playwright hero specs 4 failed with "Expected: 1" (received 0, 0, 0.031, 0).
- #856 V6 caption: merge 411dfd9 (ticket 2b71c1a). Tests: new room-caption.spec.ts (+ fixture). Red run with base module and CSS restored: 4 failed (headerMargin got 52; caption not hidden at full size), hexagon guards passed as expected.
- #857 V16 tab bar: merge 5c543dc (ticket e559d6c). Tests: new "bars wider than 800px (V16)" block in tab-dropdown.spec.ts (+ tab-dropdown-widths.html). Red run with HEAD tabDropdown.ts: all 5 failed (layout "full" not "compact"; toggle click timed out).
- #858 V15 sticky tabs: merge cf51f8c (ticket cab6f0d). Tests: new sticky-tabs.spec.ts (12, + fixture). Red run on unfixed code: 4 neighborhood tests failed ("at scroll 4300: bar bottom 700, expected 768"); happenings/blog/press baselines recorded on unchanged code and green there.
- #859 V27 to V29 gallery: merge a8f3702 (ticket e900813), binding rename 423096f. Tests: approved zoom steps change in gallery-canvas.spec.ts; new order: and edges: tests. Red runs: zoom minus aria-disabled "true" at 0.5; order longest run 5 > 3; edges first row top 18/26/12.4 under nav bottom 88/88/64.
- #860 V21/V22 hover: merge 1902a72 (ticket a5ce73d). Tests: new hover-follow-image.spec.ts (8, + fixture from staging markup). Red run on unfixed code: 5 failed at 1440 (frame shown expected true, received false).

Checks on the merged branch: build-preflight packages and pnpm check pass; pnpm build:check passes; pnpm test:factory 295 pass, 1 fail (known red area-notes size); all touched visual specs 95/95 pass; no eslint config in repo; no em dashes added.

Assumptions: rows 1 to 9 in ASSUMPTIONS.md.
Follow-ups: stale hero test name (internal leftovers on #807), #869 filter stagger order, #870 hexagon direct-jump race.
