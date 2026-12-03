status: complete

Build 532 implement. Tickets built in attempt 1; attempt 2 applied Stephen's answer. Six tickets built by Sonnet implementers (tdd) in nested worktrees, merged into build/532-spec-2-dec-feedback-round-d1-to-d17-form.

- #533 (D1, D9): merge 9b9b340; tests/factory/reveal-rows.test.mjs (2). Red run: both tests failed against HEAD scrollReveal.ts and site.css (`node --test tests/factory/reveal-rows.test.mjs`, not ok 1, not ok 2).
- #534 (D2): merge 238bd53; tests/factory/tab-dropdown-canvas-open.test.mjs (1). Red run: failed before the fix (pass 0, fail 1).
- #535 (D5): merge 42ed3e6; tests/factory/button-device-pixels.test.mjs (3). Red run: deviceArtMetrics mutated to CSS values, 2 of 3 failed.
- #537 (D8): merge 5b0df11; tests/factory/auto-advance.test.mjs (+3). Red runs: removing the hover pause, the pointer-type check and the touch sync each turned one test red. Image Trio Text at desktop: Stephen answered the escalation (2 Dec) to keep it as the scroll stack; it still auto-advances every 3s on phones (imageStackCollapse.ts, unchanged). Nothing further to build.
- #538 (D7): merge cba2daf; tests/factory/video-src.test.mjs (7). Red run: `if (false) return` planted in lightboxItem, 2 of 7 failed. Webflow lightbox plays the html video item; no fallback needed.
- #536 (D6): merge 9b4ed1f (resolved a mediaVideo.ts import conflict with #538); tests/factory/hero-video-load.test.mjs (4). Red run: HEAD heroImageScale.ts and reveal-prehide.css restored, 3 of 4 failed (the photo-hero test is green by design).

Checks on the merged branch: `node scripts/build-preflight.mjs packages && pnpm check` green; `pnpm test:factory` 178 pass, 0 fail; `pnpm build:check` green; no em dash in the diff; no single-letter bindings found. ESLint has no config in this repo (v9 flat config missing) and prettier is not installed, so neither could run.

Live checks: `build.py visual-capture` refused outside an active build ("No active build in this repo"), so each implementer ran headless Playwright on staging with .build-check/index.js and site.css swapped for the jsDelivr URLs, at 390 and 1440 with timed frames; no page errors. Gaps: D8 offers slider timed frames only on /, not other pages that use it; D5 fractional-zoom batches at 390 x1.5 and 1440 x1.25 not finished; Safari not tested (D5, D7).

Assumptions: rows 1 to 6 in docs/builds/532/ASSUMPTIONS.md.

## Attempt 2

No code changes. Re-ran on the merged branch: preflight and `pnpm check` green, `pnpm test:factory` 178 pass 0 fail, `pnpm build:check` green, no em dash in the code diff.
