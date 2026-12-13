head: f7bd0e6d7a1aaae4cda2f9a7bc4ca5e5a4ccbe11
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| #661: the three failing gallery-canvas visual tests are fixed | Playwright gallery-canvas spec: 20 passed (zoom, filter, touch tap-to-enter included) | pass | |
| #661: with a test that fails on the old code | Unit test "a lone last photo never pushes a row past maxWidth" fails on base (not ok 1), passes on HEAD; the visual spec's three tests were red on main and are green | pass | |
| new tests fail before the change | 4 new packRows tests: 1 fails on old code; 3 pass on old code but are already true (guard unchanged behaviour: lone photo joins, borrows, no maxWidth) | pass | |
| Regression | pnpm test:factory 295 pass 0 fail; pnpm check clean | pass | |
