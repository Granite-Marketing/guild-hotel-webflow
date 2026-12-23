# Validation log

Every mechanical attempt, positive markers included. Held-out results live in validation-heldout.md.

## Attempt 1, mechanical, 2026-12-23 22:17, head 423096f

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `8644912`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-23 23:03, head 0412d1a

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `8644912`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
