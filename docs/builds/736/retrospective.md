# Retrospective: guild-hotel-webflow-build-736-staging-check-fails-on-any-browser-error#736 (2026-12-10)

tokens_or_cost: 1537k tokens across 139 tool calls in 2 session(s) (out 4672, cache read 1508k, cache write 25k, $8.19 spent so far (transcripts, subagents included), headless runs reported $2.93); stages: review 54, implement 39, validate 24, fix 11, pr 11
cost_by_stage: $8.19 = implement $3.57 (opus-5-5 3.57), review $2.32 (opus-5-5 1.58+sonnet-5-5 0.73), validate $0.90 (opus-5-5 0.64+sonnet-5-5 0.26), fix $0.62 (opus-5-5 0.62), pr $0.40 (sonnet-5-5 0.23+opus-5-5 0.17), ? $0.39 (sonnet-5-5 0.39); run total $2.93, gap $-5.27
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (13 file(s), 360 changed line(s); full panel: 13 files > 3; 360 lines > 80)
validate_attempts: 3   review_rounds: 2   escalations: 0   follow-ups: 3
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Validate attempt 1 failed: 2 docs clean-up tests were already red on main (two old lesson folders had come back). Root cause: the baseline was never run before building; fixed by moving the files (b528de2), filed as #737.
- Review round 1 found one P2: the 390 pass was a narrow desktop, so phone-only code (`hover: none`) was never run. Fixed in 2ce8fd2 with a two-way test; round 2 clean.

## Lessons
- scope: everywhere | promote-to: hook | Run the repo's full test command on the base commit at implement start and log red tests as pre-existing, so a red main does not burn a validate attempt (evidence: validate attempt 1, 2 failures not caused by the diff).
- scope: this-repo | landed: note scripts/api/webflow/CLAUDE.md | A 390 browser check must emulate a touch phone, not only the width (evidence: review round 1 finding, fixed in 2ce8fd2).

## What worked and should stay
- The blind reviewer measured the real browser (`hover: none` false at 390) instead of arguing it, so the finding was concrete.
- The test drives the real command against local pages that throw only on phones or only on desktops, so it proves both directions.
