# Retrospective: guild-hotel-webflow-build-748-spec-guild-feedback-round-10-dec-fb1-nv1#748 (2026-12-10)

tokens_or_cost: 1493k tokens across 456 tool calls in 2 session(s) (out 5426, cache read 1456k, cache write 31k, $27.57 spent so far (transcripts, subagents included), headless runs reported $18.44); stages: implement 172, review 151, visual 68, validate 34, fix 18, pr 13
cost_by_stage: $27.57 = implement $18.80 (opus-5-5 18.36+sonnet-5-5 0.44), review $5.19 (opus-5-5 3.02+sonnet-5-5 2.17), fix $1.01 (opus-5-5 1.01), visual $0.89 (sonnet-5-5 0.77+opus-5-5 0.12), validate $0.85 (sonnet-5-5 0.56+opus-5-5 0.28), pr $0.47 (sonnet-5-5 0.28+opus-5-5 0.19), ? $0.36 (sonnet-5-5 0.36); run total $18.44, gap $-9.12
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (16 file(s), 504 changed line(s); full panel: 16 files > 3; 504 lines > 80)
validate_attempts: 2   review_rounds: 2   escalations: 0   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Review round 1 found one P2: the nav theme picked the site footer by the `footer` tag, which pop-ups and CTA wrappers also use. Root cause: `src/utils/CLAUDE.md` names `.footer`, but the live footer carries `.section_footer-links`. Fixed in f56babd; round 2 clean.
- Implement was 68% of cost ($18.80 of $27.57), four tickets built in one stage.
- Three Done-when lines were unverifiable on this machine (WebKit absent, /history and 390 nav comparison needed staging).

## Lessons
- scope: this-repo | landed: note src/utils/CLAUDE.md | The repo note named the wrong footer class (`.footer`); the live footer is `.section_footer-links`. Evidence: review round 1 finding, fix report.
- scope: everywhere | promote-to: skill | A ticket that says "match the live site" must have its selectors read from the live page by the implementer, not copied from a repo note; the wrong note produced the only review finding. Evidence: fix-decisions.md.
- scope: everywhere | promote-to: skill | A spec whose Done-when needs a browser engine (WebKit) the build machine lacks should say so in the ticket, so the check is planned for a capable machine instead of ending "unverifiable" in validation. Evidence: validate report, 3 unverifiable criteria.
- scope: everywhere | promote-to: rule | Cost accounting shows a gap of -$9.12 between transcript total and headless runs; the stage cost report double counts subagents or misses them. Evidence: cost_by_stage line.

## What worked and should stay
- New fixture tests that fail on base code and pass after (11 failures on base), plus named mutation guards.
- Blind review checking selectors against 12 staging pages caught the footer class issue cheaply.
- Filing residuals (#762, #766) instead of absorbing them.
