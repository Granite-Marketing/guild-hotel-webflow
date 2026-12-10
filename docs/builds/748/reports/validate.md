Verdict: pass. 18 criteria checked; 15 pass, 3 unverifiable here, 0 fail.
Held-out checks for NV1, PK1, LA1 and RM1 (Chromium) all pass at HEAD; typecheck and 291 factory tests are green.
The diff's new specs fail on the base code (11 failures) and pass after; the few that pass on both are regression guards.
Unverifiable: the WebKit RM1 test (no WebKit installed on this machine), live-page checks on /history, /blog etc. and the 390 nav comparison (need staging; the visual stage covers them).
At merge: run the WebKit test once with WEBKIT=1 on a machine that has WebKit; the saved before/after captures are in docs/builds/748/evidence/rm1.
Detail: docs/builds/748/validation-heldout.md.
