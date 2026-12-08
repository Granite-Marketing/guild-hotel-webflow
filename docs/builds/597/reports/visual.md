Visual round 1 for C4 (iframe scroll jitter on the dining page).
- The capture could not test the fix: the reservation widget never appeared (empty embed, no iframe in any of the 8 timed frames), and the page captured is the deployed staging site, not this branch.
- So the "smooth past the widget" line is unproven by screenshots; I counted that as a P1 against the reference image.
- Page scrolling in the frames looks smooth with no layout overflow or console errors.
- The captured slug is /dining/garden-terrace; the issue names /dining/dining-gardenterrace (P2, confirm).
- Merge note: C4 needs a check where the OpenTable iframe loads (the repo's own iframe-scroll script) before it is trusted.
Review: docs/builds/597/visual-review.md
