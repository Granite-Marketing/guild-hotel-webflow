head: 7be039d8413675720c94a8462a6de077f3248dd7
round: 1

## Actionable findings
- P2 #1 src/utils/dayNight.ts:108 Day/night toggle rewrites tagged text and drops the orphan join (autofix: manual) (effect: user) fix: after each click-driven applyContent (dayNight.ts:240, :253) call removeOrphans() again (idempotent), or pass the text swapText writes through joinLastTwoWords; add a fixture case toggling night then day.
- P2 #2 src/utils/swiperSliders.ts:27 Untracked SplitText callers keep the default reduceWhiteSpace, so the no-break space may become a breakable gap again (also hoverFollowImage.ts:38) (autofix: manual) (effect: user) fix: pass reduceWhiteSpace: false in swiperSliders.ts:27 and hoverFollowImage.ts:38 (share one exported options constant with splitRegistry), and cover a slider hero title in the fixture.
- P2 #3 src/utils/splitRegistry.ts:40 reduceWhiteSpace: false now applies to every trackSplit caller (heroTextReveal, scriptReveal, lineMaskReveal) with no check that headings containing newlines or double spaces still split the same (autofix: manual) (effect: user) fix: add a fixture heading with a newline and a double space for the trackSplit path and assert the same line and word count as before; if it differs, scope the option to elements whose text contains U+00A0.
- P3 #4 docs/reference/runtime-modules.md:18 removeOrphans has only a table row; no `### removeOrphans` section with the `[orphan-free]` / `[ignore-orphan]` DOM contract and test command like other modules (autofix: safe_auto) (effect: internal) fix: add a short section beside the others naming the attributes, the skip rules and `tests/visual/remove-orphans.spec.ts`.

## Spec
- Done-when 1 to 3 met: selectors, child-element and `[ignore-orphan]` skips, text-node writes, idempotence, one-word text (src/utils/removeOrphans.ts:20-48); early return (:35) and one call after dayNight (src/index.ts:110); line-masked fixture keeps "luxe details." on one line and reveals line by line. Factory test pass 7 fail 0; Playwright spec 6 of 6 pass.
- "Unit tests for each case, failing before the module exists": tests and module landed in one commit (3b90b8f), so no red commit exists; plausible since the test imports the module. Child-link and ignore-orphan cases are covered by the browser spec, not the node unit test.
- Done-when 4 ("live, after release: the /rooms intro, the /offers hero intro (V54), the Zuma group dining text (V57) and the Garden Terrace page (V61) end on at least two words at 1440 and 390") is outside this diff; it needs the release and footer URL update. Findings #1 and #2 are the risks to it.
- Not asked for, defensible: `closest('[ignore-orphan]')` also skips descendants; `element.normalize()`; site-wide `reduceWhiteSpace: false` (finding #3).

## Standards
- No hard violations: module rules (one module export, early return, one call in Webflow.push, nothing on window), no em dashes, slot text in runtime-modules.md matches src/index.ts order.
- CLAUDE.md "Shared changes reach every page": the splitRegistry.ts:40 default reaches every trackSplit caller; only the lineMaskReveal path is checked (finding #3).
- Judgement only: `joinLastTwoWords` is a second export (test helper); import at src/index.ts:56 out of alphabetical order.

## Build vs buy lens
none (no approved libraries declared; the module is a few lines of string handling).

## Verdict
fix-first, the join is lost after a user toggles day/night and in the two SplitText callers outside trackSplit, both of which threaten the live Done-when line.
