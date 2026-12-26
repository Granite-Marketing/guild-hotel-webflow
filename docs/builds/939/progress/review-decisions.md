# Review decisions

## Round 1
- ce-code-review ran on its focused depth (own read plus one independent cross-model read); alternatives: full roster; why: 143 executable lines, no auth, money or data; landed: docs/builds/939/review/ce-code-review.json
- Peer finding "a later shadow root leaves its button visible" not retained; alternatives: P1; why: on staging with each service held back until the footer was on screen, both buttons were hidden as they appeared at 1440 and 390; landed: residual_risks
- Peer finding "hybrid touch users see the hint" not retained; why: the issue ties the exception to devices where "tap to enter gallery" shows, which is the rule the code uses
- Verdict ready with one P3; alternatives: fix-first; why: no Done-when line unmet, staging runs clean; landed: docs/builds/939/review.md
