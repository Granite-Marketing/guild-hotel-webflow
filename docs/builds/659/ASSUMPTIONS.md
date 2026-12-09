# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | When moving photos to avoid a lone last photo would crop a row more than 15%, the board may be up to 40% wider or narrower (never below its minimum width) if that crops less; very small boards may sit on one row. | Keeping the width fixed crops some photos by up to 31% on small boards at tablet width; today the width never moves. | Is a slightly wider or narrower board on small filtered views fine, or would you rather keep the width fixed and accept heavier crops? |
| 2 | A small board (for example 5 or 6 photos) may sit on a single row instead of splitting into rows, when splitting would leave a lone photo or crop photos heavily. | One row of natural-shape photos crops nothing; a split would crop up to 54% at phone width. | Fine for small filtered views, or do you always want at least two rows? |
