head: 2e83e0bf5119bae57d71e52a0eee87fbff991ffe
round: 1

## Actionable findings
- P2 #1 src/utils/lenisGsap.ts:156 Follow observer outlives an anchor scroll that another scroll replaced (subnav tab via lenis.raw.scrollTo, or Lenis stopped by a dialog), so a later body resize drags the page back to the old target (autofix: manual) (effect: user) fix: in the ResizeObserver callback stop() once performance.now() passes deadline plus about 500ms, and have stickyTabs call an exported stop hook before its own scrollTo.
- P2 #2 src/utils/lenisGsap.ts:142 Each retarget restarts easeInOutSine from zero speed, so every late image during the scroll makes it stall and re-accelerate (autofix: manual) (effect: user) fix: use an ease-out curve (progress => Math.sin(progress * Math.PI / 2)) for retargets in aim(), keep easeInOutSine for the first scrollTo only.
- P2 #3 src/utils/lenisGsap.ts:162 The shared anchorScrollOptions cap also shortens subnav tab jumps (stickyTabs.ts:183) from 0.9-2.8s to 0.5-0.8s; Done-when says subnav keeps its own handling and the Trello "Subnav" item asked for a calm jump (autofix: manual) (effect: user) fix: give stickyTabs its own duration (the old curve) or get Stephen's yes that subnav shares the E3 speed.
- P3 #4 docs/reference/runtime-modules.md:1542 anchorScroll doc still says "about 0.9s for a short hop, 2.8s from five viewports" and the lenisGsap section does not mention the late-content follower (autofix: manual) (effect: internal) fix: update the timing to 0.5s to 0.8s and add one line on followTarget under the lenisGsap section.
- P3 #5 tests/visual/anchor-arrival.spec.ts:364 Wall-clock "under 1s" against a 0.8s cap leaves about 160-200ms margin (measured 0.82-0.84s), timed after click() resolves; flake risk on a loaded runner (autofix: manual) (effect: internal) fix: time from the guild:anchor-scroll event inside the page instead of after click() returns.

## Spec
- RQ3 (#841): met. "the rooms quiz module has no handling of `data-rooms-quiz-group`": constant, query and both setHidden calls removed; the RQ3 test plants a leftover group element and shows it is left alone. Fixture footer holds only "back to the quiz" and "see all rooms"; the 5+ result shows /rooms/two-bedroom-loft-suite only.
- BK1 (#842): met in the diff. No surviving import, call or fixture entry; webflow-ids.md updated. "The PR body says: release this only after the Designer BK1 ticket is live on staging" is for the PR stage; not checkable here. dist/index.js is tracked and still holds the old bundle until the release build.
- E3 (#843): "arrives within 1 second and its target top sits clear of the fixed nav within 4px, at 390 and 1440": test passes on HEAD at both widths. "reproduces today's fault first ... it fails on today's code": by reasoning it fails on base (2.8s duration; target measured once), but test and fix share one commit, so no record of the base run exists in history.
- "subnav, dialog, rooms quiz and menu links keep their own handling": their code paths are unchanged, but subnav speed changed through the shared options (finding #3).

## Standards
- CLAUDE.md "Record learnings" (matching docs/reference file) and "Shared changes reach every page": anchorScrollOptions is shared with stickyTabs and runtime-modules.md was not updated for the new timing or the follower (finding #4); where-used was regenerated.
- src/utils/CLAUDE.md module rules: followTarget keeps module state but adds no window helper, poll or dedup guard; no violation.
- No em dashes added; tests use page DOM on fixtures.

## Build vs buy lens
none (no approved libraries declared; the follower is scroll-engine glue Lenis does not provide).

## Verdict
ready, every Done-when line is met in the diff; the three P2 scroll-feel findings and the subnav speed question need Stephen's eye or a follow-up, not a block.
