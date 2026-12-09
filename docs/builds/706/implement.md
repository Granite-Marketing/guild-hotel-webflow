# Implement: spec #706

status: complete

- #707 GM1 sticky Book: merge 72baebb (ticket commit 88eedad). `data-sticky-book` extends `src/utils/stickyCta.ts` (new `phoneOnly` option, `stickyBook()` wrapper). Tests added: `tests/visual/sticky-book.spec.ts` + fixture `tests/visual/fixtures/sticky-book.{html,ts}` (hidden at top, docked after hero height, hidden at booking CTA and footer and back on scroll up, opens `#book`, no console errors, absent at 1440 and 992 with MUTATION comment).
- #708 PR1 press excerpts: merge 5bdf9f1 (ticket commit 7784bf6). `scripts/api/webflow/press-excerpts.mjs`. Tests added: `tests/scripts/press-excerpts.test.mjs` (16) on 5 HTML fixtures in `tests/scripts/fixtures/press-excerpts/`.

## Red runs
- #707: `npx playwright test tests/visual/sticky-book.spec.ts` against a stub using only the old `phoneShowAfter` option: the 1440 and 992 absence tests failed (button visible).
- #708: three planted offenders in `press-excerpts.mjs` (ignore approved column: 2 red; publish without flag: 1 red; list Omar's sentences: 2 red), restored after each.

## Checks on the build branch
- `node scripts/build-preflight.mjs packages && pnpm check`: pass. `node --test tests/scripts/*.test.mjs`: 42 pass.
- Playwright sticky specs: sticky-book and sticky-cta-m21 all pass. `sticky-cta.spec.ts` has 4 failures that also fail on untouched main 5fc6fde (re-run by the lead); filed as #718.
- No eslint or installed prettier in the repo; nothing to lint with. Em dash check on the diff: clean.
- Live read-only press run listed 58 items, 23 with a proposed sentence (sheet not committed). No apply, publish or Zyte call made.
- visual-capture not run: the Sticky Book component does not exist on staging until the Designer ticket places it, so the live page is unchanged by this code; fixture tests cover 390 and 1440.

## Assumptions
Rows 1 to 6 in `docs/builds/706/ASSUMPTIONS.md`.
