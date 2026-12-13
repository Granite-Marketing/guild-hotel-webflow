status: in progress
approach: single ticket, built inline by the lead on the build branch (budget $7): run the spec, diagnose fixture vs module drift, fix, prove red on old code. Paused: test files are guarded; escalated for an unlock.
- [x] reproduce failures: 4 failed, 4 passed on 52f8368
- [x] diagnose: fixture and spec drifted after 3fd11e0 (see implement-decisions.md)
- [ ] fix gate feedback / apply fix to fixture and spec (blocked: needs unlock, ESCALATION.md)
- [ ] prove red on old code
- [ ] checks (preflight, pnpm check, lint, em dash)
- [ ] implement.md, report, commit
