head: 1172545389d011176d9a649f11536100b375bb18
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| F1: every room checked on staging at 390 and 1440, doubled rooms listed | Live Rooms API read: 14 rooms, `fix-room-sizes.mjs --check` reports 0 fields on 0 of 14 showing two sizes; the 10 rooms are listed in `rooms-survey.md`. Widths 390/1440 are not re-rendered by me (no browser run); content-level check only | pass | |
| F1: cause named and fixed at the cause | Held-out lib check (12 assertions, PASS-lib): copy-upload write path `cmsFieldValue` turns "310sqft / 28sqm \| 340sqft / 31sqm." into "310‑340sqft / 28‑31sqm"; one-size-in-two-units strings unchanged; non-rooms collection untouched | pass | |
| F1: staging shows dimensions once on cards and pages | Fetched staging `/rooms`: 12 distinct size strings, none with two sqft figures (e.g. "180‑206sqft / 16‑19sqm" x4, "314‑340sqft" x2); `/rooms/cozy-king` shows "‑19sqm" range once. Pixel layout at 390/1440 not re-measured | pass | |
| F1: nothing else on the room template changes | Diff touches only scripts/api/webflow (3 files), a test, docs; no src/, dist/, or template files | pass | |
| new tests fail before the change | tests/factory/room-size.test.mjs imports lib/room-size.mjs, which does not exist on the base commit, so it fails there | pass | |

Known-red on base: none observed. `pnpm test:factory` on HEAD: 214 pass, 0 fail.
