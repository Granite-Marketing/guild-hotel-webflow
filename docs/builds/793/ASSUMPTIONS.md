# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | A slide's video that is loading or stuck gets 6 seconds without progress before the carousel moves on. Broken links and blocked videos move on after 3 seconds. | On a phone the placeholder video took about 3 seconds to start, so a 3 second limit could skip a healthy video. | Is 6 seconds right for a stuck video? |
| 2 | A section link works when the page was opened with tracking tags in its address; a link that carries its own tags must match them exactly. | Visitors arriving from a newsletter would otherwise get a page reload. | None, unless you want it stricter. |
| 3 | The single recommended room now fills the row on tablet and desktop. Single results filled only half of it until now. | The ticket asks for one full-width card; the fix ships with the code. | Does the large photo look right to you on desktop? |
