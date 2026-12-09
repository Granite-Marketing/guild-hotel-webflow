Visual round 1: ready, no findings.
Captured /arts and /gallery at 390 and 1440. No overflow, no console errors, no lone photo in the last row of either board.
Caveat: capture hits the staging site, which runs the released script, not this branch. So these shots show the board looks right, but they do not prove the fix. The new gallery canvas visual tests (1440, 800, 390, filter case) are the proof.
Not covered by capture: 800 width and the gallery filter changes. Worth a live check on staging after release, as the issue already says.
