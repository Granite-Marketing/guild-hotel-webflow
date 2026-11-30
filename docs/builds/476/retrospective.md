# Retrospective: guild-hotel-webflow-build-476-spec-omar-s-in-progress-feedback-39-item#476 (2026-11-30)

tokens_or_cost: 2133k tokens across 643 tool calls in 2 session(s) (out 7151, cache read 2005k, cache write 121k, $25.57 spent so far (transcripts, subagents included), headless runs reported $7.79); stages: implement 364, review 159, validate 41, fix 36, visual 29, pr 14
cost_by_stage: $25.57 = implement $14.19 (opus-5-5 8.03+sonnet-5-5 6.16), review $6.50 (sonnet-5-5 4.05+opus-5-5 2.45), validate $2.07 (opus-5-5 1.47+sonnet-5-5 0.61), fix $1.42 (opus-5-5 1.42), pr $0.51 (sonnet-5-5 0.31+opus-5-5 0.20), ? $0.47 (sonnet-5-5 0.47), visual $0.40 (sonnet-5-5 0.23+opus-5-5 0.17); run total $7.79, gap $-17.78
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (34 file(s), 886 changed line(s); full panel: 34 files > 3; 886 lines > 80)
validate_attempts: 3   review_rounds: 1   escalations: 0   follow-ups: 1 (issue 495, 10 residual findings)
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 7   follow-ups: 1   escalations: 0

## What cost attempts or rounds
- Visual round 1 blocked: the capture ran against live staging, not the branch bundle (reviewer's reading), and button shapes were uncroppable tiny full-page shots. The fix stage changed no site code, only the capture tooling (commit d0a66cd) and pushed back on the staging claim.
- Review round 1 "fix first": 4 medium findings (eager download of every Book a table venue photo, no test for the art-to-artist swap, a CSS pattern the build itself banned for scroll jitter, no recorded result for N2 and N26); filed as follow-up 495.
- Validation: 2 of 18 Done-when lines unverifiable (N2, N26, no code change, need timed frames); no jobs walkthrough in the manifest, so nothing ran in a live browser.
- Embed-delivered CSS (gallery canvas, button shapes) cannot show on staging until the Designer embeds are updated, so two Done-when items cannot be proven in the pipeline (assumptions 1, 2).

## What a hook, rule, KB entry, or skill change would have prevented
- promote-to: skill. Evidence: visual round 1 failed because capture hit staging and gave tiny uncroppable shots. The visual capture should default to the branch bundle, produce crops for shape items and timed frames for motion items from the start.
- promote-to: rule. Evidence: review medium finding on a banned CSS pattern reintroduced within the same build. Record "banned patterns" from a fix (N37) in docs/solutions so later tickets in a spec build see them.
- promote-to: kb. Evidence: assumptions 1 and 2, Designer-embed CSS cannot ship via the bundle. Note in the Webflow conventions that embed-CSS items need an apply path (Webflow API script) or must be flagged unprovable in the spec's Done-when.
- promote-to: skill. Evidence: N2 and N26 "investigate, taste" items ended with no code change and no recorded finding. The spec-build implement stage should write a "not reproduced / proven" note per investigate item.

## What worked and should stay
- Six new factory tests that all fail on old code (none vacuous).
- Seven ticket merges into one branch with one build, 18 criteria covered at 0 escalations.
- Assumptions table with explicit check commands for the embed steps.
