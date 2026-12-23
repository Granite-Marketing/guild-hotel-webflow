Validation passed on the final head (after the review fix commit): all 36 Done-when lines checked, 35 pass, 1 unverifiable.
Held-out checks: 8 static markers ok, 3 browser checks ok (hero photo stays opaque at 390 and 1440, each hover item shows its own photo, no floating photo at 390).
Type check and build check pass. Factory tests: 295 pass, 1 fail, the known area-notes size test already red on main.
Builder's browser specs for all five tickets: 92 pass; 2 scroll-enlarge-snap cases failed once under load, passed on rerun, and the same spec is flaky on the base commit.
New tests fail on the old code (room-caption 4 of 4 fail, hero-load-order fails); passing-on-old ones are regression guards.
Unverifiable: reduced motion and touch behaviour of the hover photo, checked by reading the diff only.
Nothing Stephen must act on at merge.
