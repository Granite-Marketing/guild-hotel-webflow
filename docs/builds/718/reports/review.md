# Review, round 1

- Verdict: ready. No P0 to P2 findings; three optional P3 notes.
- Cause: the test page still used a setting the Reserve button code dropped on 17 Nov, so the tests checked the old behaviour. The button code was right.
- The tests now check the 17 Nov behaviour you approved: on phones the button is hidden at the top and appears after a short scroll; on desktop it sits under the hero copy from load. All 8 pass when run here.
- One small code tidy rides along: the 120px scroll value is now shared by the site code and the test. Nothing live changes.
- At merge: nothing to decide. Optional follow-up: typecheck the test pages so this kind of drift is caught next time.
- Artefacts: docs/builds/718/review.md, docs/builds/718/review/ce-code-review.json, docs/builds/718/review/two-axis.md
