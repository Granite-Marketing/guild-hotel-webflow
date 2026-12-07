# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | Sheet rows 67 to 76 repeat rows 35 to 44 with small changes (Batch 23, 2023, "405"); the first row is kept and the repeat is listed, and a link one row keeps and another drops (two There San Diego event links, Visit California) is held, not added. | The sheet contradicts itself on those links. | Keep or drop the two past There San Diego events and Visit California? |
| 2 | `press-logo-luxurytraveldaily.svg` is the logo for "Luxury Travel Diary" in the sheet. | Same outlet, filename spelling differs. | Is that the right logo? |
| 3 | `press-logo-sandiego.svg` is not placed: it could be San Diego Magazine or the San Diego Tourism Authority. | Placing it would be a guess. | Which outlet is it for? |
| 4 | The old logos folder is on Stephen's Mac and cannot be reached from the build machine; existing CMS items keep the logos they already have, and 12 outlets with no logo anywhere are listed in docs/feedback/press-links-2026-12-07.md. | No route to that folder from here. | Send SVGs for the 12 listed outlets, or leave them text only? |
| 5 | Five CMS items not in the sheet (CN Traveler, Travelocity, California Meetings & Events, ELLE Decor Italia, MoneyInc) stay as they are, as do the two held There San Diego event items. | The sheet does not say to remove them. | Keep or remove them? |
