# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | An element is skipped when it or any ancestor carries `[ignore-orphan]`, not only the element itself. | Lets the client switch off a whole block (a section or rich text wrapper) with one attribute. | Is ancestor-level `ignore-orphan` what you want, or only on the element itself? |
| 2 | Only ordinary spaces, tabs and line breaks count as word gaps; text already ending on a no-break-space pair is left alone. | Makes the second run a no-op and leaves copy the client joined on purpose untouched. | Fine to leave text that already ends on a no-break space as it is? |
| 3 | Every text split that goes through the shared split helper keeps no-break spaces inside one word (`reduceWhiteSpace: false`). | GSAP's default turned the joined words back into a breakable gap, so line-masked headings still ended on one word; line-mask, hero and script reveal specs pass with it. | OK to apply this to every line-mask, hero text and script reveal on the site? |
| 4 | The live check (/rooms, /offers, Zuma, Garden Terrace at 1440 and 390) runs after the release and footer URL change, not in this stage. | A release changes staging, which needs your go. | Release this module to staging after merge? |
