# Retrospective: guild-hotel-webflow-build-597-spec-cms-questions-and-fixes-trello-roun#597 (2026-12-08)

tokens_or_cost: 2728k tokens across 280 tool calls in 3 session(s) (out 9310, cache read 2681k, cache write 38k, $12.65 spent so far (transcripts, subagents included), headless runs reported $4.17); stages: review 110, implement 61, visual 47, validate 29, fix 21, pr 12
cost_by_stage: $12.65 = review $4.35 (sonnet-5-5 2.35+opus-5-5 2.00), implement $4.17 (opus-5-5 4.17), fix $1.32 (opus-5-5 1.32), validate $1.20 (opus-5-5 0.79+sonnet-5-5 0.41), visual $0.80 (sonnet-5-5 0.53+opus-5-5 0.27), pr $0.46 (sonnet-5-5 0.25+opus-5-5 0.21), ? $0.36 (sonnet-5-5 0.36); run total $4.17, gap $-8.49
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (5 file(s), 373 changed line(s); full panel: 5 files > 3; 373 lines > 80)
validate_attempts: 3   review_rounds: 2   escalations: 0   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Visual round 1 (fix-first): the capture hit deployed staging, not the branch bundle, and the OpenTable widget never rendered, so the C4 smoothness line was unproven by screenshots. Root cause: the fix ships through a CDN bundle the capture tool cannot swap in. The builder then wrote scripts/iframe-scroll.mjs and a committed evidence run (d18577c).
- Review round 1 (P2): the solutions note's measurement table quoted an earlier run and contradicted docs/builds/597/c4-iframe-scroll-evidence.md. Cost one fix round (729fe14).
- Spec path /dining/dining-gardenterrace returns 404 on staging; the check ran on /dining/garden-terrace and became ASSUMPTIONS row 1, surfacing only at merge.
- Five P3 review residuals carried unchanged through round 2 (filed as #617), including one doc pointer (runtime-modules.md) that was cheap to add in the build.

## Lessons
- scope: everywhere | promote-to: skill | Doc tables of measured numbers are copied from the final committed evidence artefact, never typed from an earlier run (review round 1 P2 on the C4 note, fix commit 729fe14).
- scope: everywhere | promote-to: skill | When a change ships only through a published bundle, the visual stage must be given a way to load the branch build (route swap) and a route that actually renders the third-party widget; otherwise it reports fix-first on an untestable capture (visual round 1, then d18577c).
- scope: everywhere | promote-to: skill | to-spec should fetch every URL path named in Done-when before the spec is labelled spec-ready; a 404 path became a merge-time question (ASSUMPTIONS row 1).
- scope: this-repo | landed: suggested CLAUDE.md | A change to a shared runtime module (lenisGsap, lenisRootClass) updates its contract section in docs/reference/runtime-modules.md in the same build (review P3 #6, issue #617).

## What worked and should stay
- Tests that fail on the old code (4 new repo tests) gave the validator hard proof where the live widget could not be run.
- Committing a repeatable measurement script plus a raw evidence file made the unverifiable timed-frame claim reviewable.
- Round 2 review was a delta-only pass, cheap and decisive.
