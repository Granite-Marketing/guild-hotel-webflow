# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | The C4 staging check ran on /dining/garden-terrace, because /dining/dining-gardenterrace (the path in the ticket) returns 404 on staging. | Same Garden Terrace venue page with the OpenTable widget; the ticket path looks like a typo of the slug. | Is /dining/garden-terrace the page Omar meant? |
| 2 | A Lenis "native" scroll with zero speed is not treated as scrolling, so the booking widget never stays unclickable. | Lenis 1.3.4 on staging can stick in that state after a scroll that did not move the page; the widget then stayed blocked until the next scroll. | None unless the widget ever feels unresponsive right after a scroll. |
