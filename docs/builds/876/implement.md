status: complete

- #877 Orphan script (V37): merge 7be039d (ticket commits 3b90b8f, 46da7db, 4ce9674). Tests added: tests/factory/remove-orphans.test.mjs (7 node tests), tests/visual/remove-orphans.spec.ts (6 Playwright tests, fixtures remove-orphans.html, remove-orphans-empty.html, remove-orphans.ts).

Red runs (before the fix):
- `node --experimental-strip-types --test tests/factory/remove-orphans.test.mjs`: ERR_MODULE_NOT_FOUND for src/utils/removeOrphans.ts, 0 passed.
- `npx playwright test tests/visual/remove-orphans.spec.ts`: every test timed out at waitForFunction (fixture could not load the missing module).
- Line-mask case with the module but before 46da7db: `Expected: "luxe details." Received: "details."` (SplitText reduceWhiteSpace undid the no-break space).
- Entry-order node test before 4ce9674: `not ok 7 ... one removeOrphans() call`.

Checks on 7be039d: preflight ok, `pnpm check` ok, `pnpm test:factory` 302 pass / 1 fail (the listed area-notes size test), remove-orphans spec 6/6, optical-align, line-mask-lazy-split, scroll-reveals-268, scroll-reveal-fade-only, hero-on-load, heading-tags-420, history-sticky-year, scroll-enlarge-snap(-video) pass. No em dashes in the diff. ESLint has no config in this repo and prettier is not installed (installs blocked), so no lint or format run was possible.
Not done here: the live Done-when line needs a release (ASSUMPTIONS row 4). Visual capture skipped: build.py visual-capture is not on this machine and the module is not live yet.
Follow-up: #890 (SplitText users outside the shared split helper, and day/night switch copy).
Assumptions: docs/builds/876/ASSUMPTIONS.md rows 1 to 4.
