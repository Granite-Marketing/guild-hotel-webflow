# Retrospective: guild-hotel-webflow-build-876-spec-guild-feedback-round-2-23-dec-page-#876 (2026-12-23)

tokens_or_cost: 1046k tokens across 155 tool calls in 2 session(s) (out 3000, cache read 1018k, cache write 25k, $7.24 spent so far (transcripts, subagents included), headless runs reported $3.47); stages: implement 57, review 51, validate 19, visual 15, pr 13
cost_by_stage: $7.24 = implement $3.83 (opus-5-5 3.83), review $2.00 (opus-5-5 1.25+sonnet-5-5 0.75), pr $0.46 (opus-5-5 0.23+sonnet-5-5 0.23), validate $0.42 (opus-5-5 0.22+sonnet-5-5 0.19), ? $0.33 (sonnet-5-5 0.33), visual $0.20 (sonnet-5-5 0.12+opus-5-5 0.08); run total $3.47, gap $-3.77
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (10 file(s), 351 changed line(s); full panel: 10 files > 3; 351 lines > 80)
validate_attempts: 1   review_rounds: 1   escalations: 0   follow-ups: 3
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Review round 1 (fix-first): the module's no-break space is undone by SplitText callers outside `trackSplit` and by the day/night text swap. Root cause: the plan did not list every code path that rewrites or splits text; review found them. Filed as #890 and #897, not fixed here.
- Validate passed first time; no gate retries.

## Lessons
Evidence: review-round-1.md findings 1-3 (three P2 risks from text splitters and the day/night swap the build never listed).
- scope: this-repo | landed: note src/utils/CLAUDE.md | every `new SplitText` needs `reduceWhiteSpace: false` or the orphan join is lost.

Evidence: review-round-1.md "Spec" (tests and module landed in one commit 3b90b8f, so no red commit exists to prove "failing before the module exists").
- scope: everywhere | promote-to: skill | A spec-build ticket that says "tests failing before the code" should get a separate test-first commit; the gate cannot otherwise prove it.

Evidence: reports/visual.md (capture ran against live staging, so it could not exercise this branch's module).
- scope: everywhere | promote-to: skill | For a runtime module that only reaches a live site after a release, the visual stage should serve the built bundle locally (fixture or route override) instead of capturing unchanged staging.

## What worked and should stay
- Blank-slate held-out validator ran 18 assertions in real Chromium and passed first time.
- Review caught the cross-module regressions (day/night, sliders) before release, and the residuals were filed as issues instead of absorbed.
- Assumptions were few and specific (4 rows), each with a plain question.
