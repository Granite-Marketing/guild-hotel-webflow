# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | Rooms with two sizes now show one range, "180‑206sqft / 16‑19sqm" (smallest to largest of the type, non-breaking hyphen, no trailing full stop), on both the card and the room page. Written and published to staging for 10 rooms. | Shows every figure in the client doc once, in the style of the rooms that were already right, and wraps to two lines in the card (the "to" wording wrapped to eight). | Is a range right for these rooms, or should each show only one size (say the smaller)? |
| 2 | Apprentice King ADA keeps "250 sq. ft. \| 23 sq. meters" (one size in two units, as the doc has it); it still wraps to five lines in the card at 1440. | It is not a doubled size, and the ticket says nothing else changes. | Rewrite it as "250sqft / 23sqm" like the others? |
