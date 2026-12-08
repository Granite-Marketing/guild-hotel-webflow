# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | The old option slug `elevator-proximity` gives the same results as `best-value` | The live Quiz Options item still carries the old slug until the Q3 rename; without this, 20 answer sets would show no room | Keep the fallback after the rename, or remove it once "Best value" is live? |
| 2 | Shown cards are moved to the end of the room list in the table's order, so the main room always comes first | The CMS sorts rooms by sort order, which often puts the alternate first (Guild Double before Cozy King) | None, unless a card's position must never change in the page code |
