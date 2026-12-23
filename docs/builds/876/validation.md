# Validation log

Every mechanical attempt, positive markers included. Held-out results live in validation-heldout.md.

## Attempt 1, mechanical, 2026-12-23 23:16, head 7be039d

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `44abd28`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-23 23:27, head 85d1368

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | FAIL |
| `pnpm build:check` | 0 | - | pass |

### `pnpm test:factory` (exit 1)
- `area notes and service notes are at most 4,000 bytes` in `tests/factory/docs-cleanup.test.mjs` failed on the base commit too, but with another message: `+   'src/utils/CLAUDE.md is 4721 bytes, limit 4000'`
```
ok 298 - an unparseable link keeps the photo item
  ---
  duration_ms: 0.160013
  type: 'test'
  ...
# Subtest: a quote in the link cannot break out of the src attribute
ok 299 - a quote in the link cannot break out of the src attribute
  ---
  duration_ms: 0.235969
  type: 'test'
  ...
# Subtest: the video poster is read from data-video-poster, trimmed, empty when unset
ok 300 - the video poster is read from data-video-poster, trimmed, empty when unset
  ---
  duration_ms: 0.185187
  type: 'test'
  ...
# Subtest: the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
ok 301 - the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
  ---
  duration_ms: 0.366368
  type: 'test'
  ...
# Subtest: the lightbox video uses the video poster when set, else the photo
ok 302 - the lightbox video uses the video poster when set, else the photo
  ---
  duration_ms: 0.574244
  type: 'test'
  ...
1..302
# tests 302
# suites 0
# pass 301
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 23836.790617
$ node --experimental-strip-types --test tests/factory/*.test.mjs
[ELIFECYCLE] Command failed with exit code 1.
```

## Already failing before this build

Red on `a4c413c`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-23 23:29, head 7d5e80d

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `70891b1`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`

## Attempt 1, mechanical, 2026-12-23 23:29, head fdf20f3

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | already failing |
| `pnpm build:check` | 0 | - | pass |

## Already failing before this build

Red on `70891b1`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
