# Retrospective: guild-hotel-webflow-build-718-sticky-cta-spec-ts-4-tests-fail-on-main-#718 (2026-12-12)

tokens_or_cost: 845k tokens across 86 tool calls in 3 session(s) (out 3033, cache read 774k, cache write 68k, $5.12 spent so far (transcripts, subagents included), headless runs reported $2.27); stages: review 28, implement 23, visual 15, validate 11, pr 9
cost_by_stage: $5.12 = implement $2.27 (opus-5-5 2.27), review $1.25 (opus-5-5 0.89+sonnet-5-5 0.36), validate $0.69 (opus-5-5 0.58+sonnet-5-5 0.11), pr $0.38 (opus-5-5 0.19+sonnet-5-5 0.19), ? $0.34 (sonnet-5-5 0.34), visual $0.19 (sonnet-5-5 0.13+opus-5-5 0.06); run total $2.27, gap $-2.85
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (5 file(s), 48 changed line(s); full panel: 5 files > 3)
validate_attempts: 1   review_rounds: 1   escalations: 1   follow-ups: 1
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds

- Implement stopped at one escalation: the failing tests sit on protected paths and fixing them changes what counts as passing; Stephen answered yes. Root cause: the issue did not say the code was right and the tests stale.
- Validate and review each passed in one round; no failures.

## Lessons

- scope: everywhere | promote-to: skill | When a "tests fail on main" issue is diagnosed as test drift (code changed on purpose, tests did not), the planner should say so in the ticket and name the test files under `## Unlock` up front; #718 spent an escalation round to learn this.
- scope: this-repo | landed: note src/utils/CLAUDE.md | Visual fixtures are outside `tsc`, so a removed module option is silently ignored and the spec keeps testing old behaviour (the cause of #718; type-checking fixtures filed as #786).

## What worked and should stay

- The escalation named the cause, the exact unlock files and the planned test split; the answer was one tap.
- Sharing the 120px constant between live code and fixture removes the drift path.
