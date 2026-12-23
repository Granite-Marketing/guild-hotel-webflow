status: complete

- #841 RQ3: merge 2e83e0b (ticket commit 10258e2). Tests: RQ3 test in tests/visual/rooms-quiz.spec.ts plants a hidden group element and checks a 5+ result shows only the Two Bedroom Loft Suite with back to the quiz and see all rooms. Red run: `npx playwright test tests/visual/rooms-quiz.spec.ts -g RQ3` on old code failed (planted element un-hidden). 18/18 rooms quiz green after.
- #842 BK1 clean-up: merge d5bc098 (ticket commit 1888141). Removed bookingLinks.ts, its calls in src/index.ts, unlinked-booking.css, and the two approved pinned tests; where-used and webflow-ids docs updated. Red run: dist bundle had 1 data-booking-link match before, 0 after. Factory: only the known area-notes failure. PR body must say: release this only after the Designer BK1 ticket is live on staging.
- #843 E3: merge d1156cb (ticket commit 98b8604). Tests: tests/visual/anchor-arrival.spec.ts with fixtures/anchor-arrival.{html,ts} (9000px spacer, 1500px of content arriving 300ms after the click). Red run: `npx playwright test tests/visual/anchor-arrival.spec.ts --project=chromium` on old code failed at 390 and 1440 (target 1499.9px below the nav after 6s). Green: arrives in 0.80s (390) and 0.81s (1440), gap -0.09px.

Checks on the merged branch: preflight, `pnpm check`, `pnpm run build` pass; `pnpm test:factory` 291 pass, 1 fail (known area-notes size). Visual: anchor-arrival, rooms-quiz, section-links, nav-toggle, modal-back-chain, sticky-* and tab-dropdown all green (96 tests).
Visual-capture on staging not run: the code reaches staging only after a release, so staging still serves the old bundle.

Assumptions: none recorded in ASSUMPTIONS.md.
