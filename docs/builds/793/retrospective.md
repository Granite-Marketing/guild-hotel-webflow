# Retrospective: guild-hotel-webflow-build-793-spec-trello-round-16-dec-gf1-hc1-rq1-ri1#793 (2026-12-16)

tokens_or_cost: 42841k tokens across 788 tool calls in 5 session(s) (out 189k, cache read 40624k, cache write 2028k, $22.27 spent so far (transcripts, subagents included), headless runs reported $9.31); stages: review 342, implement 268, validate 75, visual 68, fix 20, pr 15
cost_by_stage: $22.27 = implement $9.31 (opus-5-5 9.31), review $8.65 (opus-5-5 4.34+sonnet-5-5 4.31), visual $1.31 (opus-5-5 0.88+sonnet-5-5 0.42), validate $1.20 (opus-5-5 0.73+sonnet-5-5 0.46), fix $0.87 (opus-5-5 0.87), pr $0.48 (sonnet-5-5 0.30+opus-5-5 0.19), ? $0.45 (sonnet-5-5 0.45); run total $9.31, gap $-12.96
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (30 file(s), 1833 changed line(s); full panel: 30 files > 3; 1833 lines > 80; binary change tests/visual/fixtures/carousel-video/clip.webm, tests/visual/fixtures/carousel-video/long-clip.webm)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 4
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Review round 1: a right-click or ctrl-click on a video carousel left the press flag set (the browser menu swallows the release), so it stuck on that slide. Root cause: the press-pause listened for `pointerup` only. Fixed in 72cec5e; validate re-ran (attempt 2) with no new failure.
- Review is 38 percent of the $22.27: a full panel on 30 files and 1833 lines for one real finding.

## Lessons
- scope: this-repo | landed: note docs/reference/runtime-modules.md | a press-and-hold pause must also end on `contextmenu` for a mouse press, never for touch. Evidence: review round 1 P2 #1, fix 72cec5e, same fault filed as #812 in `autoAdvance.ts`.
- scope: everywhere | promote-to: rule | a repo's size-limit test that is already red on main should be fixed (or its limit changed) in its own ticket before spec builds start, so notes lessons can land without worsening it. Evidence: validation attempts 1 and 2 both list `docs-cleanup.test.mjs` red on base (`src/utils/CLAUDE.md` over 4,000 bytes), so every build carries a known-red line.
- scope: everywhere | promote-to: skill | when review and a later reviewer disagree on a library behaviour, settle it with one run (a test), not two readings; put that step in the review skill. Evidence: ponytail should-fix on Swiper cloned slides in a looping carousel was read from code, not run; review had already "checked and dismissed" it by reading Swiper 12.

## What worked and should stay
- Held-out validator wrote 21 checks from Done-when alone; all passed, including 100 of 100 quiz answer sets.
- Tests named the fault that turns each red, and the round 1 fix came with tests that fail on the old code.
- Follow-ups were filed (#806, #812) rather than absorbed.
