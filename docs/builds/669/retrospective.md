# Retrospective: guild-hotel-webflow-build-669-spec-turn-the-old-lesson-and-plan-docume#669 (2026-12-09)

tokens_or_cost: 874k tokens across 598 tool calls in 13 session(s) (out 3215, cache read 807k, cache write 64k, $22.85 spent so far (transcripts, subagents included), headless runs reported $19.19); stages: implement 499, review 47, validate 25, visual 15, pr 12
cost_by_stage: $22.85 = implement $18.70 (opus-5-5 13.97+sonnet-5-5 4.74), review $1.87 (opus-5-5 1.06+sonnet-5-5 0.81), validate $1.29 (opus-5-5 1.04+sonnet-5-5 0.25), pr $0.45 (sonnet-5-5 0.27+opus-5-5 0.18), ? $0.35 (sonnet-5-5 0.35), visual $0.19 (sonnet-5-5 0.12+opus-5-5 0.06); run total $19.19, gap $-3.66
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (151 file(s), 7435 changed line(s); full panel: 151 files > 3; 7435 lines > 80; deletes docs/brainstorms/.gitkeep, docs/solutions/conventions/button-fill-static-clip.md, docs/solutions/conventions/cms-driven-nav-links.md; risky path docs/solutions/workflow-issues/bundle-migration-and-release-gotchas.md, docs/solutions/workflow-issues/webflow-cms-field-limit-migration.md; risky content `2. **Unlinking or copying variant styles can truncate `url(...)` values** to `ur`)
validate_attempts: 1   review_rounds: 1   escalations: 0   follow-ups: 3
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Implement took $18.70 of $22.85 and six attempts: the build guard denied edits to `CLAUDE.md`, `.claude/build.json` and `.claude/settings.json` that the spec itself required, even after Stephen answered unlock three times; the runner finally copied the prepared files (follow-ups #678, #682).
- A first deletion of `docs/plans/` was blocked and restored (370fb18), then re-done after an answered escalation (968c366).
- Review round 1: one P3, a surviving reference doc names a deleted lesson file by bare filename; the old-folder check matches folder paths only (follow-up #733).

## Lessons
- scope: everywhere | promote-to: hook | A spec whose Done-when edits protected paths (`CLAUDE.md`, `.claude/**`) cannot be built: an answered unlock never opens `.claude/`, which cost repeated escalations and a runner hand-copy. Make the spec-ready or implement preflight reject, or auto-route to the runner copy, any spec that names a protected path. Evidence: ESCALATION answers 2026-12-09 (five), commits 01d4f2d, de63a9d, follow-ups #678, #682.
- scope: everywhere | promote-to: skill | Docs clean-up specs should ship their link and mention check keyed on every deleted file's bare name as well as the folder path, and run it before review. Evidence: review P3 (runtime-modules.md:1138), `checkOldFolderMentions` matches folders only.
- scope: this-repo | landed: suggested CLAUDE.md | When deleting a note, grep its bare filename as well as its folder; why: the old-folder check missed `history-landmark-one-element-clip-scale-lockstep.md` in `docs/reference/runtime-modules.md`; fix: grep the basename of every deleted file before committing.

## What worked and should stay
- One clean-up table with a test that plants an offender per check: all five tickets validated first attempt (26 pass, 263/263 tests).
- Held-out validator plus blind review found only one P3; PR carried table and outside-repo proposals.
