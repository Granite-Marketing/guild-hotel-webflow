# Two-axis review, round 1 (head 2e83e0b, base 38a1cf1)

## Standards
- Hard: docs/reference/runtime-modules.md:1542 still describes anchorScroll as "about 0.9s for a short hop, 2.8s from five viewports"; lenisGsap.ts:162 now gives 0.5s to 0.8s. The lenisGsap section (around line 112) has no word on the followTarget retarget. Rule: CLAUDE.md "Record learnings" (the matching docs/reference file) and "Shared changes reach every page" (anchorScrollOptions is also used by stickyTabs.ts:183).
- Judgement: followTarget keeps module state (stopFollowing, ResizeObserver, wheel/touch listeners); not a window helper, dedup guard or poll, so src/utils/CLAUDE.md is not breached.
- Judgement: stickyTabs gets the shorter duration but not the follower; docs do not record that the two paths now differ.
- Judgement: anchor-arrival.spec.ts wall-clock "under 1s" may flake on a slow runner.
- Checked clean: bookingLinks removal (index.ts, webflow-ids.md 570/867/929 updated, tests and CSS gone), roomsQuiz header and runtime-modules row removed, where-used regenerated, no em dashes added, fixture-based tests.
- Note: the live Global Styles embed 8b558ade may still hold the unlinked-booking style block; not visible in the diff.

## Spec
- RQ3 (#841): met. Group handling, constant and doc row removed; fixture footer has only "back to the quiz" and "see all rooms"; RQ3 test asserts one visible card /rooms/two-bedroom-loft-suite and plants a leftover group element to prove it is left alone.
- BK1 (#842): met in the diff. No surviving import or fixture entry. dist/index.js is tracked and still holds the old bundle until the release build. "PR body says release only after Designer BK1" cannot be checked in the diff.
- E3 (#843): the test passes on HEAD at 390 and 1440 (0.84s and 0.82s measured). It would fail on base by reasoning (base duration 2.8s for 11 viewports; target measured once). Partial: test and fix are one commit, so nothing records the run on base code.
- Not asked for: anchorScrollOptions is shared, so subnav (stickyTabs) jumps also shorten from 0.9-2.8s to 0.5-0.8s, against the Done-when "subnav ... keep their own handling" and the earlier Trello "Subnav" calm request. No subnav test covers timing.
- stopFollowing clears on wheel and touchstart, not on a programmatic scroll from another module (stickyTabs).

Summary: Standards 1 hard + 3 judgement; Spec 0 missing, 2 partial/scope notes. Worst: subnav timing changed by the shared cap.
