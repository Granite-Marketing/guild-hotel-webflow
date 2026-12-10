status: complete

- #670 service notes: merge 2daadfa; tests: tests/factory/service-notes.test.mjs
- #671 area notes, reference rules, ADRs: merge 5e94c3d; tests: tests/factory/gsap-module-rules rules referenced, docs-cleanup sizes
- #672 old plans to ADRs and table rows: merge 983918d; tests: covered by docs-cleanup.test.mjs
- #673 router CLAUDE.md, native-pipeline.md, folders deleted, table: merge cca49e0 plus 30b4c2e, 16e6706, 968c366 (plans folder deleted on Stephen's yes, 2026-12-09); tests: tests/factory/docs-cleanup.test.mjs
- #674 service notes hook: merge 1d2e9df, registration 16e6706; tests: tests/factory/service-notes-hook.test.mjs

Red runs: this attempt planted `docs/plans/planted.md` and ran docs-cleanup.test.mjs: 11 pass, 1 fail; removed it: green. Each guard test also plants offenders in a temp tree (MUTATION comments: docs-cleanup 6, service-notes-hook 4).
Gates this attempt: build-preflight packages exit 0, pnpm check clean, pnpm test:factory 263/263, pnpm build:check built. dist unchanged vs base; src .ts edits are comment-only; no em dash in added lines.
Lint: the repo has no lint or format script, no ESLint config, and Prettier is not installed, so no linter ran.
Assumptions: docs/builds/669/ASSUMPTIONS.md row 1 (settings files copied by the runner; now present and committed in 16e6706).

## Fix round 1 (attempt 8, gate: protected paths)
- Reverted CLAUDE.md and .claude/build.json to base and untracked .claude/settings.json: commit 01d4f2d. Protected diff vs base is now empty.
- Prepared versions kept in docs/builds/669/prepared-guidance/ (CLAUDE.md, build.json, settings.json, claude-dir.patch); applying them is follow-up #682.
- Gates: build-preflight packages exit 0, pnpm check clean, pnpm test:factory 261 pass / 2 fail. The two failures are the expected cost of the revert and clear when #682 lands: "the root CLAUDE.md is at most 8,000 bytes" and "no tracked file outside the record mentions an old folder" (base CLAUDE.md and build.json still name docs/solutions). No em dash in added lines.

Rerun (attempt 9, no gate feedback): gates re-run with the same result as fix round 1; nothing changed on the branch.
