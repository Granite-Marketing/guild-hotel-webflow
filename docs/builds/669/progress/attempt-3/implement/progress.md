status: in progress
approach: tickets #670-#674 already merged on the branch; only the two `.claude/` settings edits remain, and the guard still refuses them after Stephen's yes, so escalate.

- [x] check branch state: tickets 670-674 merged (2daadfa, 5e94c3d, 983918d, 1d2e9df, cca49e0, 30b4c2e); 262/263 factory tests pass, the one failure is `.claude/build.json mentions an old folder`
- [ ] copy staged build.json and settings.json into .claude/ and commit: denied by guard (rule .claude/**), escalated
- [ ] run test:factory, check, build:check, preflight, em-dash scan
- [ ] write implement.md, report
