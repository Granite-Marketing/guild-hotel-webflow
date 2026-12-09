status: done
approach: fix round; reapply the spec-named guidance files (CLAUDE.md, .claude/build.json, .claude/settings.json) from the prepared versions, rerun checks
- [x] reapply CLAUDE.md router: f29c394
- [x] reapply .claude/build.json and .claude/settings.json: guard denies .claude/**; left for the runner per Stephen's answer (ASSUMPTIONS row 1)
- [x] run test:factory, check, build:check, preflight, em dash scan: 262/263 pass (only build.json mention left)
- [x] write implement.md fix round section and report: docs/builds/669/implement.md, docs/builds/669/reports/implement.md
- [x] fix gate feedback: guard denied .claude/build.json again; runner copy still pending (implement.md Fix round 3)
