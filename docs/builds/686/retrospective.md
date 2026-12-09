# Retrospective: guild-hotel-webflow-build-686-spec-forms-email-routing-dining-book-now#686 (2026-12-09)

tokens_or_cost: 3436k tokens across 21 tool calls in 2 session(s) (out 6266, cache read 3414k, cache write 16k, $18.47 spent so far (transcripts, subagents included)); stages: visual 8, review 7, implement 6
cost_by_stage: $18.47 = review $7.05 (opus-5-5 7.05), ? $6.42 (sonnet-5-5 4.55+opus-5-5 1.87), implement $3.58 (opus-5-5 3.58), visual $1.42 (opus-5-5 1.04+sonnet-5-5 0.37); no run row to reconcile
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (2 file(s), 301 changed line(s); full panel: 301 lines > 80)
validate_attempts: 3   review_rounds: 2   escalations: 0   follow-ups: 1 (#703)
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 4   follow-ups: 1   escalations: 0

## What cost attempts or rounds
- Review round 1 (fix-first): an email shown inside a non-mailto link was relabelled but still went elsewhere. Root cause: the first version rewrote every text node without checking the link target. Fixed in round 2.
- Mechanical validation ran at three heads (52b1048, 3d572e1, ccda53e), all green; the extra runs came from the visual and review fixes, not failures.
- Visual round 1 to 2: /press showed no legible address in stills; only a probe script was added, the P2 stayed open.

## Lessons
- scope: everywhere | promote-to: skill | When Done-when names a test of wiring (hidden fields, excluded forms, text on submit), implement extracts the DOM step into an exported function that takes its inputs, so the test can exist; here the review's P2 "no test drives the form wiring" survived both rounds and shipped as residual #703 (review-round-1.md #2, review-round-2.md #2).
- scope: everywhere | promote-to: skill | The fix stage applies every `gated_auto` finding, not only the blocking P2; two one-line fixes (`$&` in String.replace, data-name lookup) stayed open across both rounds and went to a follow-up (review-round-2.md #3, #4; followups.md).
- scope: everywhere | promote-to: drop | A module that goes from one page to sitewide needs its reference rows updated in the same change; docs/reference/webflow-ids.md:634 still calls emailLinks.ts the /press-only hook (review-round-1.md #5). Dropped as a CLAUDE.md line: CLAUDE.md is at 311 lines (limit 200) and no stale line can come out; the stale row is listed as a residual in the PR.

## What worked and should stay
- Held-out validation in a real browser caught nothing missing and confirmed the new test file fails on old code.
- The round-2 delta review checked each earlier finding by number, so unresolved items were explicit.
- Assumptions were written as four plain merge questions.
