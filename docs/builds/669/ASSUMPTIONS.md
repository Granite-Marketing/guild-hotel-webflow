# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | Done in de63a9d (runner copy). Was: copy the two prepared `.claude/` files (`docs/builds/669/prepared-guidance/build.json` to `.claude/build.json`, `settings.json` to `.claude/settings.json`) outside the build lock, as Stephen answered on 2026-12-09 (follow-up #682); check: `pnpm test:factory` | The guard never opens `.claude/` to a build, even with an answered unlock; the root CLAUDE.md is now applied on the branch | Copy them before or right after merge? Until then the service notes hook is off and one factory check fails (build.json still names the old lessons folder) |
