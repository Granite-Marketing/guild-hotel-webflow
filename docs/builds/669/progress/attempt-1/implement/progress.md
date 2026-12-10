status: done
approach: all tickets already merged on the build branch (plans folder deleted in 968c366 after Stephen's yes); verify every Done-when line and run the gates, fix gaps only
- [x] verify Done-when against the branch: all lines hold
- [x] run preflight, pnpm check, test:factory, build:check, lint: green, no linter configured
- [x] write implement.md and stage report: docs/builds/669/implement.md
- [x] fix gate feedback: the diff touches protected paths: .claude/build.json, .claude/settings.json, CLAUDE.md. Revert those changes (git revert or checkout from the base) and file a follow-up with build.py followup; the pipeline never edits repo guidance mid-build: reverted in 01d4f2d, follow-up #682
