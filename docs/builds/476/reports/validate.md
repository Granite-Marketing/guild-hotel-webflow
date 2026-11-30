Validation of build 476: pass. 18 Done-when lines checked; 16 pass, 2 unverifiable, 0 fail.

- All 16 held-out checks pass on the current head, and the repo's own 158 factory tests and the build check pass.
- The 6 new factory tests all fail on the old code, so none are vacuous.
- Unverifiable as written: N2 (newsletter fade) and N26 (Filter by sub-nav motion). The diff has no code change for either, and both need timed frames on staging.
- The motion and centring items (N28, N33, N36, N37, N38) are checked at source and function level only. Smoothness and the within-1px centring were not measured here.
- No jobs walkthrough exists in this repo's manifest, so nothing was run in a live browser.
- For merge: confirm N2 and N26 by eye on staging; the visual stage is the real check for the taste items.
