# Retrospective: mojarra-build-830-spec-guild-feedback-round-23-dec-pc1-d1-#830 (2026-12-23)

tokens_or_cost: 4130k tokens across 505 tool calls in 3 session(s) (out 14k, cache read 4063k, cache write 53k, $8.20 spent so far (transcripts, subagents included), headless runs reported $2.56); stages: visual 190, implement 152, review 105, validate 34, pr 24
cost_by_stage: $8.20 = review $2.63 (opus-5-5 1.50+sonnet-5-5 1.13), implement $2.56 (opus-5-5 1.36+sonnet-5-5 1.20), visual $1.17 (opus-5-5 0.71+sonnet-5-5 0.46), validate $0.79 (opus-5-5 0.59+sonnet-5-5 0.21), pr $0.58 (sonnet-5-5 0.30+opus-5-5 0.27), ? $0.47 (sonnet-5-5 0.47); run total $2.56, gap $-5.63
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (16 file(s), 1280 changed line(s); full panel: 16 files > 3; 1280 lines > 80; deletes docs/reference/site-head/unlinked-booking.css, src/utils/bookingLinks.ts, tests/factory/booking-links.test.mjs)
validate_attempts: 1   review_rounds: 1   escalations: 2   follow-ups: 2
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Visual gate blocked (2 escalations): the spec's Refs line pointed at images (MM1, N1, N2) that only the Designer tickets use, so no code ticket could satisfy it; visual was the biggest stage by tool calls (190) and Stephen had to answer twice.
- Review round 1 (no P0/P1) found the shared anchor duration cap also sped up subnav tab jumps, and a reference doc still quoting the old 2.8s timing.

## Lessons
- scope: everywhere | promote-to: skill | A spec that mixes Designer and code tickets should put a Refs line only on the Designer tickets; the visual gate should ignore reference ids no code ticket cites instead of blocking (evidence: ESCALATION.md, two escalations, visual stage 190 calls).
- scope: everywhere | promote-to: rule | A "fails on today's code" criterion needs the failing test committed before the fix; E3's test and fix landed in one commit so the review could only reason about the old behaviour (evidence: review round 1 note, commit 98b8604).
- scope: this-repo | landed: note src/utils/CLAUDE.md | `anchorScrollOptions` is shared with subnav tab jumps, so a change to its duration cap moves them too (evidence: review round 1, P2).

## What worked and should stay
- Three small tickets merged cleanly; validation passed first time (12 of 13, one unverifiable until the PR body existed).
- Deleting the booking module with its pinned tests approved up front avoided a gate argument.
