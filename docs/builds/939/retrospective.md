# Retrospective: mooneye-build-939-spec-guild-final-feedback-round-26-dec-1#939 (2026-12-26)

tokens_or_cost: 55268k tokens across 758 tool calls in 4 session(s) (out 196k, cache read 53566k, cache write 1506k, $20.97 spent so far (transcripts, subagents included), headless runs reported $8.09); stages: implement 351, validate 216, review 93, visual 84, pr 14
cost_by_stage: $20.97 = implement $12.35 (opus-5-6 12.35), review $4.36 (opus-5-6 3.58+sonnet-5-6 0.78), validate $1.99 (sonnet-5-6 1.15+opus-5-6 0.84), pr $0.82 (sonnet-5-6 0.45+opus-5-6 0.36), ? $0.81 (sonnet-5-6 0.81), visual $0.64 (sonnet-5-6 0.52+opus-5-6 0.12); run total $8.09, gap $-12.88
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (22 file(s), 767 changed line(s); full panel: 22 files > 3; 767 lines > 80)
validate_attempts: 1   review_rounds: 1   escalations: 0   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
No validation or review round failed. Rework inside implement only:
- #940 hero timing: changing the two delay numbers was not enough; on staging the copy beat the nav in 11 of 12 loads, so the copy start moved a tick later (implement-decisions.md).
- #940 builder edited an existing video-hero test to fit its code; the lead reverted it and reshaped the code (implement-decisions.md).

## Lessons
- scope: everywhere | promote-to: skill | spec-build visual-capture should be able to load the third-party services a Done-when names; here they were blocked, so SW-04 and SW-05 came out "not judged" (visual-review.md findings 1 and 2, issue 953) although validate and review checked SW-05 with the real services.
- scope: everywhere | promote-to: hook | A builder changing an existing test's assertions should be flagged at the implement gate, not left to the lead to notice (implement-decisions.md, hero-video-load.test.mjs; same shape as the queued #854 pinned-test item).
- scope: everywhere | promote-to: skill | visual-capture should run from a ticket's nested worktree; it needs the build folder's run state, so each builder wrote its own screenshot script (implement.md, "Live staging pages").
- scope: this-repo | landed: test tests/visual/gallery-canvas.spec.ts | The phone "no flash" test passed with the style rule removed, because the script hid the hint first (review.md finding 1); it now also asserts `display: none`, seen red without the rule.

## What worked and should stay
- Three independent tickets built in parallel worktrees, merged one by one: validate and review both passed first time.
- Checking on staging pages with the build's bundle swapped in: found the hero ordering fault and the shadow-host focus problem that fixtures would not show.
- Keeping existing tests as the contract.
