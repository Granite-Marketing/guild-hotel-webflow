status: complete

- #718: commit 04fbd3b. Tests changed: tests/visual/sticky-cta.spec.ts first-load test split into "1440: docked at its own spot on first load" and "390: hidden at the top and shows docked after a short scroll"; refresh test scrolls past the phone threshold on phones and asserts the docked attribute. Fixture mirrors the live call ({ phoneShowAfter: RESERVE_PHONE_SHOW_AFTER }, shared constant exported from src/utils/stickyCta.ts and used by src/index.ts), hero one screen tall from 768px.
- Red run: the rewritten spec against the old fixture (dockFromLoad, 130vh hero): 4 failed, 4 passed (both new first-load tests and both refresh tests). Green after the fixture change: 8 passed.
- Diagnosis: fixture drift, not module drift. Commit 3fd11e0 (17 Nov) removed dockFromLoad on purpose; the fixture kept passing it, silently ignored because fixtures sit outside tsc.
- No live behaviour change: index.ts still passes 120, now via the named constant, so no visual-capture run was needed.
- Checks: build-preflight packages and pnpm check (tsc) pass. The repo has no ESLint config and Prettier is not installed, so no lint run was possible; the diff follows .prettierrc by eye.
- Assumptions: none.
