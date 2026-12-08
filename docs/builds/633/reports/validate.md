Validated 12 Done-when lines plus the fail-before check: all pass, verdict pass.
Held-out check compares all 100 table keys to the client's JSON (room order, 2x/3x/High floor boxes, no accessible rooms): pass.
Typecheck clean. Quiz Playwright specs: 125 pass, 1 fail (focus on step 2), which also fails on the base commit.
New tests fail on old code (16 fail); the 7 that pass there are navigation guards that were already true.
Q6 and DOM lines rest on the builder's Playwright specs, not a held-out DOM check.
Not checked: live staging, Designer elements (count box, 5+ line, sticky button), CMS writes (Q3, Q4, Q8 are outside this diff).
