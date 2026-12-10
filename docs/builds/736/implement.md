# Implement #736

status: complete

- #736: ticket commit 5d90ba4, merge commit 0dd022d. Tests added: `tests/factory/staging-check.test.mjs` (8 tests, driving the real command against a local server).

## Checks on the merged branch

- `node scripts/build-preflight.mjs packages && pnpm check`: pass. `pnpm build:check`: pass.
- `pnpm test:factory`: 288 of 290 pass. The two failures, "the three old folders are gone" and "no tracked file outside the record mentions an old folder" in `tests/factory/docs-cleanup.test.mjs`, also fail on the base commit b4a3083 (run before the merge). Follow-up #737.
- `pnpm staging-check /meetings /rooms/cozy-king /contact` on live staging: exit 0, 8 page loads, no errors beyond the two listed Cloudflare Turnstile messages.
- The repo has no ESLint config, so there is no lint run to report. No em dash in the diff.

## Red runs (implementer's runs, recorded in the `MUTATION:` comments)

- First test red before the command existed.
- Red with each of these switched off in turn: uncaught-error listener, console listener, exit code, width 390, Home, duplicate collapse, HTTP status, load errors, redirect check, scrolling, ignore matching (text only, source only, never), the reason rule and the own-code rule.
- Matching noise on source alone first stayed green; a case was added and then seen red.

## Assumptions

None recorded.

## Follow-ups

#737 (docs clean-up tests fail on main), #738 (out-of-date dining addresses), #739 (one line in CLAUDE.md).

## Fix round 2

- Gate failure: the two docs clean-up tests described above. Commit b528de2 moves `designer-grid-repeat-collapses-columns.md` and `wrapper-div-breaks-sibling-css.md` unchanged into `docs/reference/`, repoints the link in `docs/reference/webflow-ids.md`, and adds one pointer line for each in `docs/reference/component-patterns.md`.
- Red before the fix (288 of 290), green after: `pnpm test:factory` 290 of 290. No test was edited.
- `node scripts/build-preflight.mjs packages && pnpm check` and `pnpm build:check`: pass.
- Live staging was not re-run this round: the fix touches documents only.
- This covers what #737 asks for. The issue is still open.
