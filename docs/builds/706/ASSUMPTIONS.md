# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | Sticky Book appears after scrolling the height of the page's first section (the hero), or one screen when there is none. | Spec leaves the distance as a taste item, starting at roughly the hero's height. | Does it appear at the right moment on your phone? |
| 2 | Sticky Book shows on every width below 992px, so tablets get it as well as phones. | Site's desktop layout starts at 992px. | Fine on tablets too, or phones only? |
| 3 | The press card paragraph is the Press item's publication field, so an approved sentence replaces the outlet name there. | The collection has no other paragraph field; the 7 Dec wording script set this field to the outlet name. | OK to replace the outlet name with the sentence on those cards? |
| 4 | A paragraph counts as "only the outlet name" when empty, or 4 words or fewer with no full stop, question or exclamation mark; anything else is treated as Omar's and left alone. | Needed a rule to protect Omar's sentences. | Any short sentence of Omar's this would wrongly list? |
| 5 | A sentence longer than 30 words is skipped for the next qualifying one, and the sheet says why. | Spec caps it at about 30 words and forbids trimming or rewording. | Happy with skipping rather than cutting long sentences? |
| 6 | Zyte key is read from `ZYTE_API_KEY`; no key was found on this machine, so 403-blocked articles are listed as "Zyte key is missing" until it is set. | No existing variable name in the repo or the knowledge base. | Set the key before the first real run? |
| 7 | Proposals under 4 words are dropped as fragments, and "the Guild" counts in either case of "the" but always with a capital G, so "the Guild of Food Writers" would still count (the reviewer sees it in the sheet). | Review findings #4 and #5; a capital-G "Guild" that is not the hotel is rare and every row is reviewed before apply. | Any outlet that writes about another "Guild"? |
