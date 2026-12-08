# Review, round 1

- The fix works: no board ends on a lone photo on /arts or /gallery at 390, 800 or 1440, or after a filter. The new tests fail on the old code and pass on the new.
- One thing for Stephen at merge: to keep rows near their natural shape, the code sometimes makes the board up to 40% wider or narrower than today. The spec said board width rules stay unchanged. Keep it, or drop it and accept some rows a bit more stretched.
- Three older gallery tests (zoom label, filter label, touch joystick) fail on main as well. This change did not cause them; they need their own follow-up.
- Three small tidy-ups (a duplicated number, a stale comment, an unused export) are for the fix round.
- Verdict: fix first. Detail: docs/builds/659/review.md.
