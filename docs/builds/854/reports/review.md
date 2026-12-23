Review round 2 (delta 423096f..0412d1a): ready.
- The three must-fix items from round 1 are fixed: the hero nav timing test is back to what main pinned, reduced-motion visitors no longer get the room caption under the booking button, and the caption padding is now checked on all four sides.
- I ran the room caption browser tests (8 of 8 pass), the hero order test (pass) and the typecheck (pass).
- No new problems in the fix commit.
- Five small leftovers from round 1 remain (P3: stale comments and reference docs, a changeset covering only one of the changes, and gallery items tagged with several categories not counting toward the "no more than three in a row" rule). None blocks the merge; the gallery one only matters once staging items carry several categories.
