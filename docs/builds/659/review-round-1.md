head: 47fde2bacdde6642b25aef3471bb38a864646759
round: 1

## Actionable findings
- P2 #1 src/utils/galleryCanvas.ts:161 Width-search fallback changes the board width up to 40%, against "board width rules unchanged" (autofix: manual) fix: Stephen decides at merge: keep the fallback (it is what holds rows within 15% on about a third of repacked boards) and record it as an accepted deviation, or drop the loop and keep targetWidth
- P2 #4 tests/visual/gallery-canvas.spec.ts:137 Three existing gallery canvas tests fail (zoom label, filter "Normal" label at :169, touch joystick at :264), identically on the base commit, so not caused by this diff (autofix: manual) fix: file a follow-up to repair the stale tests; do not change them in this build
- P3 #2 src/utils/galleryCanvas.ts:244 Last-row stretch limit duplicated as literal 1.15 beside MAX_LAST_ROW_STRETCH (autofix: gated_auto) fix: use MAX_LAST_ROW_STRETCH at line 244
- P3 #3 src/utils/galleryCanvas.ts:223 Layout comment still describes greedy-only packing (autofix: gated_auto) fix: say packRows packs greedily then repacks so no row holds a lone photo
- P3 #5 src/utils/galleryCanvas.ts:155 packRows is exported but nothing imports it (autofix: gated_auto) fix: drop `export`

## Spec
- Done-when 1-3 (last row holds two or more at 390/800/1440, no lone rows, filter case): met. New tests pass at head; run against the base code in a scratch copy, 9 of 10 fail (the single-photo case passes, as expected), so the cases really do leave a lone photo under today's packing (Done-when 5, first half).
- Fuzz of packRows over 6000 random boards (2 to 81 photos, all three bands): no lone row, reading order kept; of 1218 boards that needed a repack, 2 still have a row past 15% (both were worse under today's packing).
- Done-when 5, second half ("existing gallery canvas tests pass unchanged"): the existing tests are unchanged, but 3 of them fail on base and head alike (finding #4). Partial, pre-existing.
- Unasked behaviour: "Any change to ... the board width rules" is a Non-goal, yet packRows may pick a flush width 40% either side of the target (411 of 1218 repacked fuzz boards moved width). Finding #1.
- The repack is a full cheapest-breaks pass rather than the default "move the previous row's last photo down"; the spec allows "or repack", but rows above the last can change. Within spec wording; noted.

## Standards
- No hard violations of CLAUDE.md or the canon; no em dashes; module pattern and GSAP rules not affected (pure layout math).
- Judgement calls only (constants split from the top block, uncommented `best[from] === undefined` guard, `?photos=0` falls back to 24); see docs/builds/659/review/two-axis.md.

## Build vs buy lens
none (no approved libraries declared; the row breaker is a small custom DP with no library equivalent in the canon)

## Verdict
fix-first: the board width change against the Non-goal (#1) needs Stephen's call and the P3 tidy-ups are cheap; the lone-photo behaviour itself is correct and tested.
