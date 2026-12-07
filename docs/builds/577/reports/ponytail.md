# Ponytail, final review of PR 586

- Verdict: ship. Nothing must be fixed before merge.
- The fix sits at the cause: one shared formatter turns two sizes into one range, and the CMS copy upload uses it, so the doubling cannot return.
- Small notes only: the clean-up script reads the first 100 rooms (already filed as #585), and a room with two square-feet sizes but one metric size would lose the metric one (no such room today).
- Not checked: the pixel layout at 390 and 1440 on staging.
- Full review: docs/builds/577/ponytail.md, posted on the PR.
