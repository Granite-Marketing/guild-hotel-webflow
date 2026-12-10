status: complete

- #670: merged 2daadfa; service notes (tests in tests/factory/docs-cleanup.test.mjs)
- #671: merged 5e94c3d; area notes, reference rules, ADR 0001
- #672: merged 983918d; decision records and plan rows
- #674: merged 1d2e9df; tests/factory/service-notes-hook.test.mjs (settings registration staged in notes/staged/settings.json)
- #673: merged cca49e0, 30b4c2e; tests/factory/docs-cleanup.test.mjs (build.json repoint staged in notes/staged/build.json)

Attempt 4 run: pnpm check pass; pnpm build:check pass; pnpm test:factory 262 pass, 1 fail ("no tracked file outside the record mentions an old folder", red because .claude/build.json still names the old lesson path until the staged copy lands). Assumptions: see ASSUMPTIONS.md.
