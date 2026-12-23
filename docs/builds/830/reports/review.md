# Review, round 1
- All three code fixes do what the spec asks: the quiz drops the group line, the booking module is gone with nothing left using it, and anchor links now arrive in under a second at 390 and 1440 (0.82 to 0.84s measured).
- No P0 or P1. Verdict: ready.
- Three P2s, all about scroll feel: the new "follow late content" logic can keep running after another scroll takes over, it pauses briefly each time an image loads mid-scroll, and the speed cap is shared, so subnav tab jumps also got faster (0.5 to 0.8s, was up to 2.8s).
- At merge Stephen should decide: keep subnav at the new speed, or give it back its calmer one.
- Two P3s: a reference doc still quotes the old timing, and the 1s test has a thin margin.
- The E3 test and fix landed in one commit, so the "fails on today's code" check rests on reasoning (old timing was 2.8s), not a recorded run.
- Release the booking clean-up only after the Designer BK1 change is live, as the spec says.
- Detail: docs/builds/830/review.md, docs/builds/830/review/.
