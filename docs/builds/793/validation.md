# Validation log

Every mechanical attempt, positive markers included. Held-out results live in validation-heldout.md.

## Attempt 1, mechanical, 2026-12-16 12:11, head 2c77bb8

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `dcf60fb`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-16 12:55, head 72cec5e

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `dcf60fb`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-16 15:33, head ad3913a

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | FAIL |
| `pnpm build:check` | 0 | - | pass |

### `pnpm test:factory` (exit 1)
- `area notes and service notes are at most 4,000 bytes` in `tests/factory/docs-cleanup.test.mjs` failed on the base commit too, but with another message: `+   'src/utils/CLAUDE.md is 4493 bytes, limit 4000'`
```
# Subtest: an unparseable link keeps the photo item
ok 291 - an unparseable link keeps the photo item
  ---
  duration_ms: 0.074458
  type: 'test'
  ...
# Subtest: a quote in the link cannot break out of the src attribute
ok 292 - a quote in the link cannot break out of the src attribute
  ---
  duration_ms: 0.165333
  type: 'test'
  ...
# Subtest: the video poster is read from data-video-poster, trimmed, empty when unset
ok 293 - the video poster is read from data-video-poster, trimmed, empty when unset
  ---
  duration_ms: 0.077792
  type: 'test'
  ...
# Subtest: the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
ok 294 - the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
  ---
  duration_ms: 0.297417
  type: 'test'
  ...
# Subtest: the lightbox video uses the video poster when set, else the photo
ok 295 - the lightbox video uses the video poster when set, else the photo
  ---
  duration_ms: 0.614083
  type: 'test'
  ...
1..295
# tests 295
# suites 0
# pass 294
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 22856.275417
 ELIFECYCLE  Command failed with exit code 1.
```

## Already failing before this build

Red on `dcf60fb`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-16 15:35, head 60f81f9

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `dcf60fb`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-16 15:36, head cf06af9

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `dcf60fb`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
