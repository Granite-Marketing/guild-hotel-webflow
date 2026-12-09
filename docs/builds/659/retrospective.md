# Retrospective: guild-hotel-webflow-build-659-spec-arts-and-gallery-boards-never-end-o#659 (2026-12-08)

tokens_or_cost: 1175k tokens across 129 tool calls in 2 session(s) (out 3059, cache read 1148k, cache write 24k, $7.18 spent so far (transcripts, subagents included), headless runs reported $2.72); stages: implement 49, review 38, validate 18, pr 13, visual 11
cost_by_stage: $7.18 = implement $2.72 (opus-5-5 1.85+sonnet-5-5 0.87), review $1.89 (opus-5-5 1.42+sonnet-5-5 0.47), validate $0.88 (opus-5-5 0.64+sonnet-5-5 0.24), ? $0.87 (sonnet-5-5 0.87), pr $0.63 (opus-5-5 0.36+sonnet-5-5 0.27), visual $0.19 (sonnet-5-5 0.12+opus-5-5 0.07); run total $2.72, gap $-4.46
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (3 file(s), 201 changed line(s); full panel: 201 lines > 80)
validate_attempts: 1   review_rounds: 1   escalations: 0   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds

- Review round 1 asked for a fix: the repack widened or narrowed the board up to 40%, against the spec's "board width rules unchanged". Root cause: the spec did not say what to do when a fixed width crops too much.
- Three gallery canvas tests (zoom label, filter, touch joystick) were already red on main; implement, validate and review each re-proved it (filed as #661).
- Visual capture ran on staging, which serves the released bundle, so it could not show this branch's fix.

## Lessons

- scope: everywhere | promote-to: skill | Record base-red tests once at implement start and hand the list to validate and review; three stages each re-proved the same three red tests (validate.md, review.md).
- scope: everywhere | promote-to: skill | Visual capture hits staging (released bundle), so it cannot prove an unreleased code-only fix; the visual stage should say so up front (reports/visual.md caveat).
- scope: this-repo | landed: suggested CLAUDE.md | Gallery canvas has three known-red visual tests on main (#661) and packing changes must not move board width without a spec decision (review.md, ASSUMPTIONS.md row 1).

## What worked and should stay

- Held-out validator sweep of 234 packed layouts caught nothing wrong and proved order and stretch cheaply.
- New browser tests failed on old code and passed on new, as the done-when required.
- Assumptions were written as two plain questions for merge.
