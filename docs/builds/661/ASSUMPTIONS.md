# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | On /gallery and /arts at desktop and tablet widths, a row of photos now wraps rather than running past twice the window width, so a few rows may hold one photo fewer than before. | Keeps the promise that the zoomed-out view shows the whole board, which #666 broke. | Happy for rows to wrap slightly earlier so zoom-out shows everything? |
