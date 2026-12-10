# Implement, spec #748

status: complete

| Ticket | Merge | Tests added |
|---|---|---|
| #749 NV1 | 13b5e30 | 4 in `tests/visual/nav-theme.spec.ts` |
| #750 LA1 | 0fcc1ca | 10 in `tests/visual/line-mask-lazy-split.spec.ts`, fixture `line-mask-underline` |
| #751 PK1 | 055648f | 2 in `tests/visual/focus-tilt-directions-270.spec.ts` |
| #752 RM1 | 43c93e6 | `tests/visual/sticky-cta-enlarge.webkit.ts`, fixture `sticky-cta-enlarge` |

## Red runs

- `npx playwright test nav-theme line-mask-lazy focus-tilt` with the three modules from d6f51ec: 11 failed, 19 passed. Failing: 3 NV1 tests (gap, dark areas and footer, Dark header), 7 LA1 tests, the PK1 offer link.
- Guards that pass on the old code were each run against the mutation their comment names, and only that test went red: dark page gap (NV1); hover, reduced motion, night colour (LA1); unchanged links (PK1).
- `WEBKIT=1 npx playwright test --project=webkit` with stickyCta.ts from d6f51ec: red at all six pinned steps, down and up. Green on the merged code.

## Merged build

- `node scripts/build-preflight.mjs packages && pnpm check`, `pnpm build:check`: clean. `pnpm test:factory`: 291 of 291.
- Related browser specs: 72 passed, 5 failed. The same 5 fail on untouched d6f51ec: four in `sticky-cta.spec.ts` (filed as #718) and F45 in `history-sticky-year.spec.ts` (see #471). `sticky-cta-m21` and `sticky-book` pass.
- `npx playwright test --list` shows no WebKit test.
- Staging with the merged bundle swapped in, 11 pages at 390 and 1440, full scroll: no sideways overflow, no console errors, same as the live bundle. `visual-capture`: 5 of 5 pages, no overflow, no console errors.
- PK1 on all three package pages at 390 and 1440: Book now opens that package's Marriott offer in a new tab and the page stays; Book now in the header (in the open menu at 390) opens the booking menu in the page.
- No linter is configured in this repo; the typecheck and the em dash scan are clean.

## Evidence

`evidence/nv1`, `evidence/la1` and `evidence/rm1`, each with notes. The list of pages that pair the docked button with an enlarging section (14 room pages and home) is in `evidence/rm1/notes.md` and on ticket #752.

## Running the WebKit test on this laptop

The installed WebKit does not start: the system lacks `libevent-2.1-7t64`, `libgstreamer-plugins-bad1.0-0` and `libavif16`. A scratch copy has them; run `. /tmp/t752rm1/env.sh` in the same shell first, then `WEBKIT=1 npx playwright test --project=webkit`. The fault only shows in `page.screencast` frames, never in `page.screenshot()` or computed styles.

## Assumptions

Rows 1 and 2 in `ASSUMPTIONS.md` (line direction, hover during the reveal).
