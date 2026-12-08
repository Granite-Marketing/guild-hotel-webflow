Review round 2 (delta since 6a38a7b, one fix commit ac90923): ready.
- The P2 from round 1 is fixed: the 100-row table test now checks each answer's alternate room and its box ("High floor", "2x Rooms") against the client's table, not just the main room. I ran it: 103 of 103 pass, typecheck clean.
- Two small P3 items are still open and do not block merge: the where-used index still lists the old quiz attributes, and a room missing from the /rooms page would leave an empty result with no message.
- No regressions in the fix commit.
Detail: docs/builds/633/review.md
