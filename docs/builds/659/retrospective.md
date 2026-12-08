# Retrospective: guild-hotel-webflow-build-659-spec-arts-and-gallery-boards-never-end-o#659 (2026-12-08)

tokens_or_cost: tokens_or_cost: 1175k tokens across 129 tool calls in 2 session(s) (out 3059, cache read 1148k, cache write 24k, $6.60 spent so far (transcripts, subagents included), headless runs reported $2.72); stages: implement 49, review 38, validate 18, pr 13, visual 11
cost_by_stage: cost_by_stage: $6.60 = implement $2.72 (opus-5-5 1.85+sonnet-5-5 0.87), review $1.89 (opus-5-5 1.42+sonnet-5-5 0.47), validate $0.88 (opus-5-5 0.64+sonnet-5-5 0.24), pr $0.48 (sonnet-5-5 0.27+opus-5-5 0.20), ? $0.44 (sonnet-5-5 0.44), visual $0.19 (sonnet-5-5 0.12+opus-5-5 0.07); run total $2.72, gap $-3.89
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (3 file(s), 201 changed line(s); full panel: 201 lines > 80)
validate_attempts: 1   review_rounds: 1   escalations: 0   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 2   follow-ups: 2   escalations: 0

## What cost attempts or rounds
- Review round 1 returned fix-first: the width fallback in packRows crossed the spec's "board width rules unchanged" non-goal (judged P2 manual, moved to ASSUMPTIONS #1) plus three P3 tidy-ups filed as residuals (#665). No validation retry.
- Three older gallery canvas tests were already red on main; each stage (implement, validate, review) had to rediscover and re-prove that, ending in follow-up #661.

## Lessons
- scope: everywhere | promote-to: skill | Record which existing tests are red on the base commit once, at the start of implement, and pass that list to validate and review. Evidence: the same 3 failures were re-proved on base in implement, validation and review (review.md finding #4, validation.md).
- scope: everywhere | promote-to: skill | The visual stage's capture hits staging, which serves the released bundle, so it cannot show an unreleased layout fix; for a code-only fix the visual stage should say so up front and rely on tests. Evidence: reports/visual.md caveat, repeated in the PR body.
- scope: this-repo | landed: suggested CLAUDE.md | The gallery canvas has three known-red visual tests on main (#661); compare against base before blaming a change, and a row-packing fix must not move the board width without a spec decision.

## What worked and should stay
- Tests written first that fail on the old code (9 of 10 failed on base) made validation and review quick.
- A fuzz of packRows (6000 boards) and a 234-layout sweep gave evidence beyond the fixtures.
- Surfacing the width deviation as an assumption instead of an escalation kept the build moving.
