# Validation log

Every mechanical attempt, positive markers included. Held-out results live in validation-heldout.md.

## Attempt 1, mechanical, 2026-12-09 15:00, head 01d4f2d

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | FAIL |
| `pnpm build:check` | 0 | - | pass |

### `pnpm test:factory` (exit 1)
```
ok 259 - an unparseable link keeps the photo item
  ---
  duration_ms: 0.49897
  type: 'test'
  ...
# Subtest: a quote in the link cannot break out of the src attribute
ok 260 - a quote in the link cannot break out of the src attribute
  ---
  duration_ms: 15.805373
  type: 'test'
  ...
# Subtest: the video poster is read from data-video-poster, trimmed, empty when unset
ok 261 - the video poster is read from data-video-poster, trimmed, empty when unset
  ---
  duration_ms: 0.597454
  type: 'test'
  ...
# Subtest: the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
ok 262 - the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
  ---
  duration_ms: 1.114383
  type: 'test'
  ...
# Subtest: the lightbox video uses the video poster when set, else the photo
ok 263 - the lightbox video uses the video poster when set, else the photo
  ---
  duration_ms: 12.879981
  type: 'test'
  ...
1..263
# tests 263
# suites 0
# pass 261
# fail 2
# cancelled 0
# skipped 0
# todo 0
# duration_ms 12753.863956
$ node --experimental-strip-types --test tests/factory/*.test.mjs
[ELIFECYCLE] Command failed with exit code 1.
```

## Attempt 2, mechanical, 2026-12-09 15:03, head 6b58808

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 1 | - | FAIL |
| `pnpm build:check` | 0 | - | pass |

### `pnpm test:factory` (exit 1)
```
ok 259 - an unparseable link keeps the photo item
  ---
  duration_ms: 0.469856
  type: 'test'
  ...
# Subtest: a quote in the link cannot break out of the src attribute
ok 260 - a quote in the link cannot break out of the src attribute
  ---
  duration_ms: 0.670527
  type: 'test'
  ...
# Subtest: the video poster is read from data-video-poster, trimmed, empty when unset
ok 261 - the video poster is read from data-video-poster, trimmed, empty when unset
  ---
  duration_ms: 0.748952
  type: 'test'
  ...
# Subtest: the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
ok 262 - the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none
  ---
  duration_ms: 1.133592
  type: 'test'
  ...
# Subtest: the lightbox video uses the video poster when set, else the photo
ok 263 - the lightbox video uses the video poster when set, else the photo
  ---
  duration_ms: 6.808877
  type: 'test'
  ...
1..263
# tests 263
# suites 0
# pass 262
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9303.195642
$ node --experimental-strip-types --test tests/factory/*.test.mjs
[ELIFECYCLE] Command failed with exit code 1.
```

## Attempt 1, mechanical, 2026-12-09 18:13, head f4ec6a0

| Command | Exit | Count | Result |
|---|---|---|---|
| `node scripts/build-preflight.mjs packages && pnpm check` | 0 | - | pass |
| `pnpm test:factory` | 0 | - | pass |
| `pnpm build:check` | 0 | - | pass |
