# Retrospective: smooth-scroll-jitter-transitions-1af938-build-633-spec-rooms-quiz-results-from-the-client-#633 (2026-12-08)

tokens_or_cost: 39965k tokens across 436 tool calls in 4 session(s) (out 56k, cache read 39510k, cache write 399k, $11.97 spent so far (transcripts, subagents included)); stages: implement 201, review 166, validate 30, visual 14, pr 14, fix 11
cost_by_stage: $11.97 = review $7.97 (sonnet-5-5 4.93+opus-5-5 3.04), pr $1.16 (opus-5-5 0.79+sonnet-5-5 0.37), fix $1.04 (opus-5-5 1.04), validate $0.90 (sonnet-5-5 0.53+opus-5-5 0.37), ? $0.51 (sonnet-5-5 0.51), visual $0.40 (opus-5-5 0.22+sonnet-5-5 0.17); no run row to reconcile
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (8 file(s), 655 changed line(s); full panel: 8 files > 3; 655 lines > 80)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 1
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 2   follow-ups: 1   escalations: 0

## What cost attempts or rounds
- Review round 1 (P2): the 100-row unit check compared only the main room, not alternates or their boxes; fixed in one commit (ac90923), round 2 ready. Root cause: the Done-when said "resolves to at least one room", which a weak check satisfies.
- Review took $7.97 of $11.97 (two full rounds on a 655-line diff); the round-2 delta review was cheap and correct.
- Validate mechanical ran twice only because the fix commit changed head; no failure.
- Two P3s survived both rounds (stale where-used index, silent drop of an unmatched room); filed as #652.

## Lessons
- scope: everywhere | promote-to: drop | (CLAUDE.md is protected and at its size limit, so no line lands; the where-used drift is already filed as #652) Removing or renaming a `data-*` attribute read by a module left docs/reference/where-used.md listing the old attributes (review round 1 and 2, finding #2); the repo rule says run `pnpm where-used` before planning but nothing makes the build regenerate it after.
- scope: everywhere | promote-to: skill | When a Done-when line says every row of a client table must resolve, the spec-build validator and the builder should assert the full expected row (main, alternate, boxes) against the source JSON, not just non-empty; round 1 P2 cost a fix round (review.md round 1 finding #1).
- scope: everywhere | promote-to: skill | The visual stage captured live staging, not the branch, so quiz result states were never judged visually (visual-review.md); for features gated behind a deploy, the visual stage should serve the built branch locally or skip with an explicit "not judged" line earlier, to save its $0.40 and the PR-stage caveat.

## What worked and should stay
- Held-out validator comparing all 100 keys to the client JSON caught nothing wrong and gave strong evidence cheaply.
- Delta-only review in round 2 verified the P2 fix by running the test.
- Assumption rows for the slug alias and card order kept the build moving with two clear merge questions.
