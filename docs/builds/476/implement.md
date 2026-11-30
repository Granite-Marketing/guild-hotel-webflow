status: complete

| Ticket | Items and outcome | Merge commit | Tests added |
|---|---|---|---|
| #477 | N1 fixed, N2 not reproduced (single in-order fade measured at 390, no change), N3 fixed | 2e8945b | tests/factory/auto-advance.test.mjs (red run: restart() not clearing the interval made "restart gives a full fresh interval" fail) |
| #478 | N16 fixed, N13 fixed (g descender clipped about 1px; measured after reveal only) | 212dd34 | none (DOM and font metrics only); red evidence: staging v1.3.32 pixel and transform measurements before the fix |
| #479 | N22, N25, N28, N36, N29 fixed (N22 not applicable on /neighborhood: no venue pop-ups there) | 5dabfc0 (+ bba60c6 shared interval) | none (DOM only); red evidence: Playwright runs on unfixed staging showed no autoplay, non-sticky bar, 1.4 to 1.8px offsets, sliding second pop-up |
| #480 | N24 fixed (100dvh), N26 proven (same module and curve on both pages), N31 fixed | b8ee0ff | tests/factory/gallery-canvas-css.test.mjs (red run: old CSS, 0 pass 2 fail) |
| #481 | N33 fixed, N37 proven already fixed by v1.3.32 (27 Nov), not reproduced beyond that | 26f785e | tests/factory/hero-load-order.test.mjs (red run: unfixed code, 0 pass 2 fail); tests/visual/hero-image-scale.spec.ts and hero-on-load.spec.ts updated because N33 overrides the old no-fade rule |
| #482 | N38 fixed for submit inputs, proven for anchor buttons and sub-nav base (already 7px) | d6cab58 | tests/factory/button-art.test.mjs (red run: width-scaled corner mutation, 2 of 4 fail) |
| #483 | N35 fixed | 69cc2ac | tests/factory/hover-image-swap-keep.test.mjs (red run: restoresDefaultOnLeave forced true, 1 fail) |

Gates on the merged branch: preflight, pnpm check, pnpm test:factory (152 pass), pnpm build:check green; no em dash in the diff. ESLint is not runnable (legacy config under ESLint 9).
Assumptions: rows 1 to 7 in ASSUMPTIONS.md (rows 1 and 2 are Designer embed pastes for N24, N31, N38).

## Fix round 2

Gate feedback: N37 had no smooth-scroll code change. Investigated and fixed the cause in commit 31665d7.

- What changed 25 to 28 Nov: bundle bisect on today's staging pages (perf-scroll at 4x throttle, 50-step wheel trace) shows frames over 33ms on / at 1440 rising from about 10 (v1.3.23 to v1.3.28) to about 25 (v1.3.29) and about 40 (v1.3.31, v1.3.32). Chrome invalidation traces name the cause: whole-page style recalcs on every DOM change mid-scroll from `[data-btn-label]:has([data-underline]) > ...` and the phone `:not(:has(.is-strip))` venue-stage rules (P-B8 added one on 25 Nov), plus Lenis rewriting the html class at each scroll start and stop.
- Fix: lenisGsap installs `quietLenisRootClass` (new `src/utils/lenisRootClass.ts`, html keeps only `lenis` and `lenis-stopped`); underlineHover marks labels `[data-underline-label]` and the CSS keys off it; the phone venue-stage rules use positive `:has(.is-strip)` overrides (computed margin, pointer events and positions unchanged on /, /dining, /arts, /meetings, /rooms/guild-double, /legal-corporate/corporate at 390); idle text splits also wait for wheel, touch and key input; perf-scroll gains `--css`.
- Measured (4x throttle, bundle and site CSS swapped in): / at 1440 scroll style recalc 2,400ms to about 380ms, p95 frame 67 to 83ms down to 33ms; / at 390 full-page recalcs 44 on the pre-fix build branch (4 on staging) down to 2, p95 16.8ms; /history at 1440 and 390 unchanged or better. No console errors; underline buttons behave as before (label marked, copy hidden, no roll).
- Tests: tests/factory/scroll-jitter.test.mjs (6 tests). Red run: HEAD bba60c6 plus the test file and a planted Lenis-style `lenisRootClass` (rewrites the class on every state change): 0 pass 6 fail. Green on the fix: 6 pass. Factory suite 158 pass.
- Gates: preflight, pnpm check, pnpm test:factory, pnpm build:check green; no em dash in the diff. Prettier and ESLint are not installed in this repo's toolchain.
- Solution doc: docs/solutions/integration-issues/smooth-scroll-jitter-has-invalidation-2026-11-30.md.
