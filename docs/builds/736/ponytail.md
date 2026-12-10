verdict: ship

What this change does: Adds `pnpm staging-check`. It opens Home plus any page paths given, headless, at 390 (as a touch phone) and 1440. It scrolls each page and exits 1 on any uncaught error, console error, failed load or redirect. Each failure names page, width, error text and source URL. A short committed ignore list (`staging-check-ignore.json`) hides third-party noise, one reason per entry. The scroll-and-settle code was moved out of the copy check into a shared helper. Notes in `native-pipeline.md`, `jsdelivr.md` and `webflow.md` say to run it after each change. Load assumed: one person running a script, a few pages at a time.

Must fix: none.

Should fix: none.

Nice to have:
1. **Unrelated docs ride along** (`docs/reference/designer-grid-repeat-collapses-columns.md`, `wrapper-div-breaks-sibling-css.md`, small edits in `component-patterns.md`, `runtime-modules.md`, `webflow-ids.md`)
   - What this is: Lessons moved into the reference notes so two docs clean-up tests pass (commit b528de2).
   - Problem: They are not part of the staging check, so the PR reads larger than it is.
   - Fix: None needed. It is logged in the build files, and issue 737 tracks the root cause.
   - If we skip it: Nothing breaks. A reviewer just has to know why those files are there.

Checked: the test file runs the real command against a local server. It covers a throwing page, console error, rejected promise, missing file, error on scroll, phone-only and desktop-only code, 404, redirect, no server, and ignore-list matching (the same text from our own page still fails). The ignore list refuses entries with no reason, no host, or that cover our own code. The Playwright `weberror` event does have `location()`. The shared helper keeps the copy check's behaviour.

Verdict: Ship.
Lean: -0 lines possible.
Not checked: a live run against staging, and the test suite itself (dependencies are not installed in this worktree).
