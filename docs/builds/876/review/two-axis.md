# Two-axis review, round 1 (head 7be039d)

## Standards
No hard violations. Module rules, em dashes and the runtime-modules slot text all pass (removeOrphans.ts: one module export, early return at :35; one call at src/index.ts:110 inside Webflow.push; nothing on window).
Judgement calls:
1. src/utils/splitRegistry.ts:40 `reduceWhiteSpace: false` is a shared change (CLAUDE.md "Shared changes reach every page"): it reaches every trackSplit caller (heroTextReveal.ts:31, lineMaskReveal.ts:342, scriptReveal.ts:37). Only the lineMaskReveal path has a regression check; no where-used entry.
2. docs/reference/runtime-modules.md:18 has only a table row; other modules have a `### <module>` section with DOM contract and test command. `[orphan-free]` / `[ignore-orphan]` contract not documented there.
3. src/index.ts:56 import out of alphabetical order (cosmetic).
4. Test placement follows conventions; generated fixture JS is gitignored.
5. Extra export `joinLastTwoWords` is a test helper; mild stretch of "one named export".

## Spec
Factory test: pass 7, fail 0. Playwright remove-orphans.spec.ts: 6 of 6 pass.
(a) Missing/partial: none against Done-when 1 to 3. "Failing before the module exists" not provable (test and module in one commit 3b90b8f), plausible since the test imports the module. Done-when 4 (live, after release) not in this diff.
(b) Scope creep, small: closest('[ignore-orphan]') also skips descendants; element.normalize(); site-wide reduceWhiteSpace:false not named by the spec.
(c) May be wrong:
1. Untracked SplitText callers keep the default reduceWhiteSpace: hoverFollowImage.ts:38, swiperSliders.ts:27 (scrollTextReveal.ts:40 is unwired). The join may be lost on those paths; untested.
2. dayNight toggles (click-driven, dayNight.ts:240/253 -> swapText :100-110) rewrite text via textContent/innerHTML, dropping the join after a user toggle.
3. Ordering is checked only by a text search of src/index.ts, not by running the entry.

Summary: Standards 5 judgement calls, 0 hard; Spec 0 missing, 3 possibly wrong. Worst: join lost after day/night toggle and in untracked SplitText callers.
