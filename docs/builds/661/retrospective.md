# Retrospective: guild-hotel-webflow-build-661-gallery-canvas-three-visual-tests-fail-o#661 (2026-12-12)

tokens_or_cost: 1818k tokens across 137 tool calls in 2 session(s) (out 6768, cache read 1735k, cache write 77k, $5.60 spent so far (transcripts, subagents included), headless runs reported $1.88); stages: visual 48, implement 28, validate 21, review 17, fix 14, pr 9
cost_by_stage: $5.60 = implement $1.88 (opus-5-5 1.88), validate $0.87 (opus-5-5 0.66+sonnet-5-5 0.21), review $0.83 (opus-5-5 0.83), fix $0.69 (opus-5-5 0.69), visual $0.62 (sonnet-5-5 0.41+opus-5-5 0.21), pr $0.39 (opus-5-5 0.20+sonnet-5-5 0.20), ? $0.32 (sonnet-5-5 0.32); run total $1.88, gap $-3.73
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (4 file(s), 86 changed line(s); full panel: 4 files > 3; 86 lines > 80)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 1
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 1   follow-ups: 1   escalations: 0

## What cost attempts or rounds
- Review round 1: a lone-photo tidy-up in `packRows` could push a row past the overview width (P2). Root cause: the first fix capped the wrap but not the rebalance step. Fixed in round 2 with a failing-first unit test.
- Validate took 2 attempts (second after the fix commit).

## Lessons
- scope: everywhere | promote-to: rule | When realigning stale red tests, run each assertion past the stale one before calling the tests "just stale": here an out-of-date label assertion hid a real layout regression (board 38px too wide), found only after the label was fixed (review.md, spec section).
- scope: this-repo | landed: note src/utils/CLAUDE.md | `packRows` must respect the overview width in every merge or borrow step; review round 1 P2 R1 found a rebalance that broke it.

## What worked and should stay
- Blind review caught the edge case the builder missed; the fix landed with a test checked against old and new code.
- Filing the cosmetic residuals as one follow-up (#780) instead of another round.
