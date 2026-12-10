# Implement: build #669

status: complete

| Ticket | Merge commit | Tests added |
|---|---|---|
| #670 service notes | 2daadfa | none new (service notes covered by docs-cleanup and service-notes-hook tests) |
| #671 area notes, reference rules, ADRs | 5e94c3d | none new |
| #672 old plans | 983918d | none new |
| #674 service notes hook | 1d2e9df | tests/factory/service-notes-hook.test.mjs |
| #673 router, folder deletion, cleanup test | cca49e0, 30b4c2e | tests/factory/docs-cleanup.test.mjs |

Red runs: docs-cleanup and service-notes-hook checks each fail on a planted offender in a temporary tree (MUTATION comments in the tests). The live red today is check 98 ("no tracked file outside the record mentions an old folder") on `.claude/build.json`, which goes green once the staged file is copied in.

Pending outside this session (Stephen's answer 2026-12-09: the runner copies them outside the build lock, then reruns the checks): `docs/builds/669/notes/staged/build.json` to `.claude/build.json` (repoints one `dependencies` entry to `src/utils/CLAUDE.md`) and `docs/builds/669/notes/staged/settings.json` to `.claude/settings.json` (PreToolUse hook only). See ASSUMPTIONS.md row 1.

Checks this attempt: `node scripts/build-preflight.mjs packages` exit 0; `pnpm check` passes; `pnpm test:factory` 262/263 (the one red above); root CLAUDE.md 7,978 bytes; `.claude/settings.local.json` gitignored; no em dash in added lines.

## Fix round 1

Gate: the build deleted eight `docs/plans` files it did not create. Restored from 434fbac in 370fb18. `pnpm test:factory` now 261/263: red are "the three old folders are gone" and "no tracked file outside the record mentions an old folder" (both caused by the restored plans and, for the second, the pending `.claude/build.json` copy). Escalated for the plan-deletions unlock: docs/builds/669/ESCALATION.md.
