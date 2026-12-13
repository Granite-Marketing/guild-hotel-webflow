## Question

May this build rewrite the Reserve a table button's tests to match your 17 Nov change? The tests still expect the button on screen before any scroll on every screen, but on 17 Nov you had it show only after a short scroll on phones and sit in its own spot on desktop, so they fail. Code is fine; only the tests are out of date. A yes unlocks `tests/visual/sticky-cta.spec.ts`, `tests/visual/fixtures/sticky-cta.ts` and `tests/visual/fixtures/sticky-cta.html` for this build.

## Options

1. Yes, update the tests to the 17 Nov behaviour (recommended)
2. No, bring back the old behaviour of showing it on load on phones
3. Leave it, close the ticket as known

## Why this is a critical branch

Tier 4 and a protected path: the fix changes what the tests count as passing, and the build guard refuses edits to the test files. Diagnosis: commit 3fd11e0 (Stephen, 17 Nov) removed the `dockFromLoad` option and its below-the-fold dock-from-load path on purpose ("docking at the bottom covered the copy"); `src/index.ts` now passes `{ phoneShowAfter: 120 }`. The fixture still passes `{ dockFromLoad: true }`, which is silently ignored because visual fixtures sit outside `tsc`, on a 130vh hero, so the button stays below the fold and undocked at load. The module did not drift; the fixture and the two tests did. Reproduced on 52f8368: 4 failed, 4 passed.

Planned change on a yes: export the 120 as a shared constant used by `src/index.ts` and the fixture; fixture mirrors the live call and its hero fits the screen from 768px; the first-load test splits into "1440: docked at its own spot on load" and "390: hidden at the top, docked and on screen after a short scroll"; the refresh test scrolls past the phone threshold first and also asserts the docked attribute. Proof of red: the new spec run against the old fixture fails (no docked attribute at load).

## Unlock

- `tests/visual/sticky-cta.spec.ts`
- `tests/visual/fixtures/sticky-cta.ts`
- `tests/visual/fixtures/sticky-cta.html`

## What decisions.md said

No entry for this repo or these tests. Precedent across repos (#76, #137, #153, #210, #385, #122): Stephen extends a build to own the paired test files it needs, assertions changed only where the Done-when requires.

## Answer (2026-12-12 21:43)

Yes, update the tests to the 17 Nov behaviour (recommended)
