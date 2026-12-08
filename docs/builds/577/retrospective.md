# Retrospective: guild-hotel-webflow-build-577-rooms-dimensions-show-twice-on-some-room#577 (2026-12-07)

tokens_or_cost: 1336k tokens across 131 tool calls in 2 session(s) (out 4560, cache read 1256k, cache write 75k, $7.50 spent so far (transcripts, subagents included), headless runs reported $3.98); stages: implement 64, validate 27, review 16, fix 13, pr 11
cost_by_stage: $7.50 = implement $3.98 (opus-5-5 3.98), validate $1.04 (opus-5-5 0.70+sonnet-5-5 0.35), review $0.95 (opus-5-5 0.95), fix $0.70 (opus-5-5 0.70), pr $0.43 (sonnet-5-5 0.24+opus-5-5 0.19), ? $0.39 (sonnet-5-5 0.39); run total $3.98, gap $-3.52
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (5 file(s), 239 changed line(s); full panel: 5 files > 3; 239 lines > 80)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 1
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 2   follow-ups: 1   escalations: 0

## What cost attempts or rounds
- Review round 1: the "two sizes" detector only caught exactly two `|`-joined sizes, and the cleanup script published straight to every domain. Root cause: the first implementation guarded the one observed shape and copied a publish habit not used by sibling CMS scripts. Fixed in one fix round.
- Validate ran twice only because the head moved after the fix (both mechanical attempts passed).
- The same bug had been fixed on 30 Nov and undone by the 3 Dec content restore; the earlier fix lived in data, not in the write path.

## What a hook, rule, KB entry, or skill change would have prevented
- Evidence: review round 1 finding #1 (script published to every domain). promote-to: rule. CMS maintenance scripts leave items staged and publish only behind an explicit `--publish` flag.
- Evidence: review round 1 finding #2 (detector missed 3 sizes, newline, slash). promote-to: kb. A "cannot repeat" guard for CMS content should count the repeated token globally, not match one literal shape.
- Evidence: the 30 Nov fix undone by the 3 Dec restore. promote-to: rule. A content fix to a CMS field must also change the writer that restores or uploads that field, otherwise a restore reverts it.
- Evidence: validator and builder both note pixel layout at 390 and 1440 was not measured. promote-to: skill. Give the validate stage a headless capture step for the named widths when Done-when names viewports.

## What worked and should stay
- Fixing at the shared writer plus a `--check` script, with a test that fails on old code.
- Blind validation against live staging data (0 of 14 rooms doubled).
- Delta review in round 2 closed three of four findings; the P3 was filed (#585) instead of absorbed.

## Slot experiment
No slot in this build.
