# Retrospective: guild-hotel-webflow-build-686-spec-forms-email-routing-dining-book-now#686 (2026-12-09)

tokens_or_cost: 3436k tokens across 21 tool calls in 2 session(s) (out 6266, cache read 3414k, cache write 16k, $19.22 spent so far (transcripts, subagents included)); stages: visual 8, review 7, implement 6
cost_by_stage: $19.22 = review $7.05 (opus-5-5 7.05), ? $6.74 (sonnet-5-5 4.87+opus-5-5 1.87), implement $3.58 (opus-5-5 3.58), visual $1.84 (opus-5-5 1.47+sonnet-5-5 0.37); no run row to reconcile
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (2 file(s), 301 changed line(s); full panel: 301 lines > 80)
validate_attempts: 3   review_rounds: 2   escalations: 0   follow-ups: 1
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Review round 1: P2 email text rewritten inside a non-mailto link (label and target disagreed). Fixed in ccda53e with a test.
- Review round 1 and 2: P2 "form wiring untested" was manual and never fixed; round 2 repeated it unchanged and it went to follow-up #703 with four P3s, two of them one-line gated_auto fixes (setField data-name, `$&` in replace).
- The retro stage failed twice on gate rules (CLAUDE.md over 200 lines; queue bullet count), costing two redo attempts.

## Lessons
Evidence: round 1 and 2 reviews list P2 #2 unresolved; follow-up #703.
- scope: everywhere | promote-to: skill | When Done-when names a test of DOM wiring, implement extracts the per-form step into an exported, testable function; otherwise the review P2 survives to a residual.
Evidence: round 2 "Previous round" shows #3 and #4 (gated_auto, one-line fixes) unresolved and shipped in #703.
- scope: everywhere | promote-to: skill | The fix stage applies every gated_auto finding, not only the blocking one; cheap P3 fixes should not ship as residuals.
Evidence: cost_by_stage shows `?` $6.74 (35% of spend) with no stage label.
- scope: everywhere | promote-to: hook | The action log attributes every subagent and helper call to a stage; a third of this build's spend was unlabeled.
Evidence: docs/builds/686/reports/pr.md and PR 704: CLAUDE.md is 311 lines, protected, and still describes the module as /press-only context via duplicate shared-change rules (lines 20 and 32).
- scope: this-repo | landed: suggested CLAUDE.md | Merge the duplicate "Shared things change everywhere" line into one that also says a module that goes sitewide updates its docs/reference rows (webflow-ids.md, where-used.md, runtime-modules.md) in the same change.

## What worked and should stay
- Held-out validation in a real browser (7 of 7) and a test that fails on the old code.
- Round 1 review caught a real label/target mismatch that the tests had missed.
