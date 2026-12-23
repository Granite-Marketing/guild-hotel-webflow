Retro written: docs/builds/830/retrospective.md. Build cost $8.11 across 505 tool calls.
Top lessons:
1. Spec Refs lines for Designer-only images blocked the visual gate and cost two escalations (queued for a skill change).
2. Commit the failing test before the fix so "fails on today's code" is on record (queued as a rule).
3. The anchor duration cap is shared with subnav jumps; one note line added in src/utils/CLAUDE.md and listed in the PR.
Elsewhere: runtime-modules.md line 1542 still quotes the old 2.8s timing (not fixed here).
