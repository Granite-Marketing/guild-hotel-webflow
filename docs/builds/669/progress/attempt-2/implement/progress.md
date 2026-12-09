status: in progress
approach: tickets #670-#672 merged and #673/#674 merged except the three locked files; with Stephen's unlock, verify the staged CLAUDE.md, build.json and settings.json against the issue, copy them in, commit, run the full checks.
- [x] read issue, escalation answer, branch history: docs/builds/669/issue.md
- [x] verify staged files against main and the criteria: docs/builds/669/notes/staged/
- [x] copy staged CLAUDE.md in and commit: 30b4c2e
- [ ] copy staged .claude/build.json and .claude/settings.json in: guard still denies (.claude/** is never unlockable by the pipeline); escalated
- [x] run checks: preflight, pnpm check, pnpm build:check pass; test:factory 262/263 (only `.claude/build.json mentions an old folder` fails, fixed by the locked repoint)
- [ ] write implement.md, ASSUMPTIONS, report
