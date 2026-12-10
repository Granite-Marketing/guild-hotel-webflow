Validated HEAD against all Done-when lines with held-out shell checks plus a baseline and old-code run.
Result: pass. 26 rows pass, 3 unverifiable (PR body items not yet written, and prose quality of reference rules).
pnpm test:factory 263/263, pnpm check and pnpm build:check pass; base was green too (218/218), so nothing is known-red.
New tests fail on the old code (docs-cleanup 5 failures, hook tests fail), except gsap-module-rules, a regression guard for rules src already met.
The table has 74 rows; the base had 76 files because two empty .gitkeep placeholders (plans, brainstorms) have no row. This matches the criterion's 74.
For merge: the PR body must carry the table and the outside-repo proposals; confirm that when opening the PR.
Held-out check: /home/sanindo/.claude/build-runs/guild-hotel-webflow-build-669-spec-turn-the-old-lesson-and-plan-docume/669/heldout/1-docs-cleanup.sh
