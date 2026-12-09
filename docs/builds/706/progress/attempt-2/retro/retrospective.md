# Retrospective: guild-hotel-webflow-build-706-spec-trello-round-9-dec-dn1-gm1-rc2-bl1-#706 (2026-12-09)

tokens_or_cost: 1825k tokens across 282 tool calls in 2 session(s) (out 5770, cache read 1739k, cache write 80k, $13.66 spent so far (transcripts, subagents included), headless runs reported $2.48); stages: review 170, implement 45, validate 27, fix 18, visual 11, pr 11
cost_by_stage: $13.66 = review $7.62 (sonnet-5-5 4.23+opus-5-5 3.38), implement $2.48 (opus-5-5 1.32+sonnet-5-5 1.17), fix $1.31 (opus-5-5 1.31), validate $1.14 (opus-5-5 0.72+sonnet-5-5 0.42), pr $0.51 (sonnet-5-5 0.30+opus-5-5 0.20), ? $0.40 (sonnet-5-5 0.40), visual $0.20 (sonnet-5-5 0.12+opus-5-5 0.08); run total $2.48, gap $-11.17
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (14 file(s), 718 changed line(s); full panel: 14 files > 3; 718 lines > 80; risky content `method: 'POST',`)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Review round 1 (two P1, nine P2): the press apply step trusted the sheet (never re-checked that the live paragraph was unchanged) and the subject match was case-sensitive. Root cause: the implement brief named the guarantees but not the stale-data and case traps. Fixed in b68d94a.
- Review round 2 only re-confirmed six leftover items (one P2 sticky-book resize, five P3); it cost most of the $7.62 review spend for no new defect.
- Validation ran mechanical checks twice (second on the fix head); both passed.

## Lessons
- scope: everywhere | promote-to: skill | A spec whose apply step writes live data from an earlier snapshot (sheet, export) should list "re-read the live value at apply time and skip if it changed" in the implement brief. Evidence: review round 1 P1 #7 (apply overwrote a paragraph edited after the sheet was made).
- scope: everywhere | promote-to: rule | When round 2 of review finds only items already known and already filed as residuals, stop at round 1 plus a targeted delta check; review was 56% of build cost ($7.62 of $13.66) and round 2 produced no new defect. Evidence: review-round-2.md lists only items from round 1.
- scope: this-repo | landed: suggested CLAUDE.md | Show/hide breakpoints read once at init go stale on rotate or resize (stickyCta.ts phoneOnly, review finding #12, filed in #728).

## What worked and should stay
- Held-out validation plus a fix round with tests per finding: both P1s resolved with tests, 30 tests green.
- Filing residuals as one follow-up issue (#728) instead of absorbing them.
