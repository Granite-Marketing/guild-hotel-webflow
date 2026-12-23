head: 423096f23aa5820e0b249080151e40b53e33abcf
round: 1

## Actionable findings
- P1 #1 tests/factory/hero-load-order.test.mjs:11 Pinned nav-delay assertion loosened outside the approved test changes (autofix: gated_auto) (effect: internal) fix: restore the bound `HERO_NAV_DELAY < HERO_IMAGE_FADE_DURATION` (0.9, still exported) or pin `HERO_NAV_DELAY === 0.7` and `HERO_TEXT_DELAY === 1.1`; keep only the approved photo and failsafe opacity changes.
- P2 #2 src/utils/scrollEnlargeSnap.ts:215 Reduced-motion visitors lose the docked-button caption lift with no replacement (autofix: gated_auto) (effect: user) fix: drop `!reduce` from `captionWaits` so reduced motion also holds the caption until it clears the docked button (instant reveal via `syncContent(shownIndex())`), and add a `reducedMotion: 'reduce'` case to tests/visual/room-caption.spec.ts asserting caption bottom <= button top once docked.
- P2 #3 tests/visual/room-caption.spec.ts:85 V6 padding test checks bottom and left only, the Done-when names all four sides (autofix: gated_auto) (effect: internal) fix: also measure topGap and rightGap against the content's computed paddingTop and paddingRight at 390 and 1440.
- P3 #4 src/utils/heroImageScale.ts:35 Two stacked doc comments leave the "Load order" block orphaned (autofix: gated_auto) (effect: internal) fix: make line 35 a plain `//` comment above the delay constants, keep the JSDoc only on HERO_IMAGE_FADE_DURATION.
- P3 #5 src/utils/scrollReveal.ts:284 Comment still says the hero copy follows "the photo dissolve" (V9 removed it) (autofix: manual) (effect: internal) fix: reword to "after the photo zoom starts and the nav fade (N33, V9)".
- P3 #6 docs/reference/webflow-ids.md:231 Reference docs still describe the retired hover attributes and the 3.25rem floating-bar lift (line 1059) (autofix: manual) (effect: internal) fix: mark lines 231-232 and the 3.25rem mention at 1059 as retired by V21/V22 and V6 (23 Dec); regenerate docs/reference/where-used.md with `pnpm where-used` after the Designer clean-up.
- P3 #7 .changeset/wide-tab-bars-compact.md:1 Only V16 has a changeset; V9, V6, V15, V21/V22 and V27 to V29 ship in the bundle without one (autofix: gated_auto) (effect: internal) fix: extend the changeset text (or add one) so the release notes name every module change.
- P3 #8 src/utils/galleryCanvas.ts:121 Category run check compares the whole `data-gallery-filter-item` string, so comma-separated multi-category items never count as the same run (autofix: manual) (effect: user) fix: treat neighbours as the same run when their parsed category lists share an entry (reuse galleryFilter's parser); staging items carry empty values today, so no visitor sees it yet.

## Spec
- #855 "Approved pinned test changes: ... `tests/factory/hero-load-order.test.mjs` (hero photo opacity and failsafe opacity assertions) ...; the nav and video hero assertions stay." The nav assertion at hero-load-order.test.mjs:11 was changed from `< HERO_IMAGE_FADE_DURATION` (0.9s) to `< HERO_IMAGE_DURATION` (1.8s). Not on the approved list, and looser: a 1.5s nav delay would now pass, so the test no longer guards "the nav still fades in after the photo starts ... with today's delays". The constants themselves (0.7, 1.1) are unchanged, so behaviour is correct today (finding #1).
- #856 "once shown it is not covered by the docked floating button": met for default motion (room-caption.spec.ts). With prefers-reduced-motion the caption shows at once and the old 3.25rem lift is gone for everyone, so it can sit under the docked button; validated by reading, not measured in a browser (finding #2).
- #856 "the caption's top, bottom, left and right padding are equal to the section's normal padding": implementation plausible, test covers bottom and left only (finding #3).
- #857 V16, #858 V15, #859 V27/V28/V29, #860 V21/V22: read as implemented and covered by the new specs (testing reviewer ran them: all pass). V27 "the lightbox's next arrow follows the on-screen order" is proven by DOM order vs on-screen order only; the fixture never mounts galleryLightbox (testing gap, not a finding: galleryLightbox reads page order and the photos are moved in the page before it runs).
- Runtime notes and module headers updated for #855 and #860 as asked; floating-bar-clearance.css header records V6 replacing the 16 Dec lift.
- No behaviour nobody asked for beyond V28 support (galleryCanvas `glideTo(camera(), 0)` on enter/exit, rewritten `centred()`).

## Standards
- No hard violations of CLAUDE.md, src/utils/CLAUDE.md or the canon in src, CSS or tests; no em dashes in added lines.
- Judgement call, approved by the spec: hoverFollowImage.ts:78-110 builds the frame and tint with inline styles the Designer cannot show (CLAUDE.md "The Designer must show what ships"); V21/V22 explicitly asks the module to create the frame. Worth Stephen's one-line confirmation at merge.
- CLAUDE.md Deploy "bump a changeset": only V16 has one (finding #7).
- CLAUDE.md "Record learnings ... the matching docs/reference/ file": webflow-ids.md still documents retired contracts (finding #6).

## Build vs buy lens
none (no approved libraries declared; the shuffle, measurement and frame code use GSAP and DOM APIs already in the bundle).

## Verdict
fix-first: the pinned nav-delay assertion was loosened outside the issue's approved test changes (P1), and reduced-motion visitors can get the caption under the docked button (P2); both are small fixes on lines the diff already touches.
