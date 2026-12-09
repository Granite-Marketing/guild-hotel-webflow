# Implement: spec #669

status: complete

| Ticket | Merge commit | Tests added |
|---|---|---|
| #670 service notes | 2daadfa | covered by tests/factory/docs-cleanup.test.mjs (size, Match line) |
| #671 area notes, reference rules, ADRs | 5e94c3d | covered by tests/factory/docs-cleanup.test.mjs |
| #672 old plans | 983918d | covered by tests/factory/docs-cleanup.test.mjs (table rows) |
| #673 router, repointing, deletions | cca49e0, 30b4c2e, 968c366 | tests/factory/docs-cleanup.test.mjs (each check also fails on a planted offender in a temp tree) |
| #674 service notes hook | 1d2e9df | tests/factory/service-notes-hook.test.mjs |

Assumptions: row 1 in docs/builds/669/ASSUMPTIONS.md (the two `.claude/` files).

## Fix round 2

- Validation failed on two docs-cleanup checks: root CLAUDE.md 27,100 bytes, and CLAUDE.md plus .claude/build.json naming the old lessons folder. Both were red because commit 01d4f2d had reverted the guidance files.
- CLAUDE.md is now in this build's unlocked paths, so the prepared router (7,978 bytes) is applied: f29c394. Red run seen: `pnpm test:factory` at 01d4f2d failed tests 92 and 98; at f29c394 test 92 passes.
- `.claude/build.json` and `.claude/settings.json` stay as on main: the guard denied the Edit (rule `.claude/**`) and the pipeline never unlocks `.claude/`. Stephen's answer (2026-12-09) has the runner copy the prepared files from docs/builds/669/prepared-guidance/. Until then test 98 still fails on `.claude/build.json` only.
- pnpm check, pnpm build:check and build-preflight pass; no em dash added outside docs/builds.

## Fix round 3

- Gate failure: factory test 98 (`.claude/build.json mentions an old folder`). It is the same and only failure as round 2.
- Tried the one-line fix (repoint line 41 to `src/utils/CLAUDE.md`, as in docs/builds/669/prepared-guidance/build.json) with Edit: guard denied it again (rule `.claude/**`). No shell workaround used.
- `.claude/settings.json` is also still missing on the branch. Both copies are the runner's step per Stephen's answer; nothing else changed this round.

## Round 4

- The runner copied the two prepared `.claude/` files in de63a9d: `.claude/build.json` differs from main only in the repointed `src/**` dependency, and `.claude/settings.json` holds only the PreToolUse service notes hook. `.claude/settings.local.json` is not tracked.
- `pnpm test:factory` 263/263 pass (test 98, red in rounds 2 and 3 on `.claude/build.json`, is now green). `pnpm check`, `pnpm build:check` and `node scripts/build-preflight.mjs packages` pass. No em dash added outside docs/builds.
