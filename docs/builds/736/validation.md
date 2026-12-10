# Validation log

Every mechanical attempt, positive markers included. Held-out results live in validation-heldout.md.

## Attempt 1, mechanical, 2026-12-10 11:04, head 0dd022d

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | FAIL |
| `pnpm build:check` | 0 | - | pass |

### `pnpm test:factory` (exit 1)
```
ok 286 - an unparseable link keeps the photo item
  ---
  duration_ms: 0.178895
  type: 'test'
  ...
# Subtest: a quote in the link cannot break out of the src attribute
ok 287 - a quote in the link cannot break out of the src attribute
  ---
  duration_ms: 0.30504
  type: 'test'
  ...
# Subtest: the video poster is read from data-video-poster, trimmed, empty when unset
ok 288 - the video poster is read from data-video-poster, trimmed, empty when unset
  ---
  duration_ms: 0.292546
  type: 'test'
  ...
# Subtest: the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
ok 289 - the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
  ---
  duration_ms: 0.576768
  type: 'test'
  ...
# Subtest: the lightbox video uses the video poster when set, else the photo
ok 290 - the lightbox video uses the video poster when set, else the photo
  ---
  duration_ms: 0.640501
  type: 'test'
  ...
1..290
# tests 290
# suites 0
# pass 288
# fail 2
# cancelled 0
# skipped 0
# todo 0
# duration_ms 20346.016613
$ node --experimental-strip-types --test tests/factory/*.test.mjs
[ELIFECYCLE] Command failed with exit code 1.
```

## Attempt 2, mechanical, 2026-12-10 11:06, head b528de2

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 0 | - | pass |
| `pnpm build:check` | 0 | - | pass |

## Attempt 1, mechanical, 2026-12-10 11:17, head 2ce8fd2

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 0 | - | pass |
| `pnpm build:check` | 0 | - | pass |

## Attempt 1, mechanical, 2026-12-10 11:23, head f78bc82

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 0 | - | pass |
| `pnpm build:check` | 0 | - | pass |

## Attempt 1, mechanical, 2026-12-10 11:24, head 7ac9eec

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 0 | - | pass |
| `pnpm build:check` | 0 | - | pass |
