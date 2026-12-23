# Retrospective: halibut-build-854-spec-guild-feedback-round-2-23-dec-gener#854 (2026-12-23)

tokens_or_cost: 45272k tokens across 1130 tool calls in 5 session(s) (out 126k, cache read 44690k, cache write 455k, $27.84 spent so far (transcripts, subagents included), headless runs reported $13.18); stages: implement 317, review 288, validate 191, fix 183, visual 124, pr 27
cost_by_stage: $27.84 = implement $13.56 (opus-5-5 13.56), review $9.66 (sonnet-5-5 5.94+opus-5-5 3.72), fix $1.62 (opus-5-5 1.62), validate $0.92 (sonnet-5-5 0.55+opus-5-5 0.38), visual $0.92 (sonnet-5-5 0.78+opus-5-5 0.13), ? $0.62 (sonnet-5-5 0.62), pr $0.53 (sonnet-5-5 0.33+opus-5-5 0.20); run total $13.18, gap $-14.66
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (30 file(s), 1883 changed line(s); full panel: 30 files > 3; 1883 lines > 80)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 4
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Review round 1 (3 must-fix): the builder loosened a pinned nav-delay assertion in `tests/factory/hero-load-order.test.mjs` that the spec said stays (only the photo and failsafe opacity lines were approved). Cause: it rewrote a whole test to fit a renamed constant.
- Review round 1: dropping the 3.25rem lift for everyone left reduced-motion visitors with the caption under the docked button, because the line mask does nothing under reduced motion. Cause: no reduced-motion case in the new spec.
- Review round 1: the padding test measured two of the four sides the Done-when named.
- Implement was the biggest spend ($13.56 of $27.65, six tickets).

## Lessons
- scope: everywhere | promote-to: hook | When a spec lists approved pinned test changes, a check should diff each pinned test file against the approved lines and fail on any other changed assertion (round 1 P1 on hero-load-order.test.mjs:11 was caught only by the reviewer).
- scope: everywhere | promote-to: skill | A ticket that removes a motion-based offset must name the reduced-motion path in its Done-when and ship a `reducedMotion: 'reduce'` case; round 1 P2 on scrollEnlargeSnap.ts was found only in review.
- scope: this-repo | landed: test tests/factory/hero-photo-no-fade-wording.test.mjs | When a spec removes a visual behaviour, comments describing it linger (scrollReveal.ts:284 still said "photo dissolve", residual in #893); the test fails on the old comment.
- scope: this-repo | landed: note src/utils/CLAUDE.md | Removing a motion-based offset needs a reduced-motion case; one line added to the area notes (the file was already over the 4,000 byte limit, the known red test).

## What worked and should stay
- Per-ticket branches merged into the build branch, with new specs that fail on the old code.
- Blind review caught a loosened pinned test that the builder's own checks passed.
- Visual capture honestly marked what stills cannot show instead of guessing.
