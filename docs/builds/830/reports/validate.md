Validation passed: 13 rows, 12 passed, 1 unverifiable, 0 failed.
- #841 rooms quiz: group line code and fixture line gone; 5+ guests shows the Two Bedroom Loft Suite with only the two links; all 17 quiz tests green.
- #842 booking links: module, entry call, CSS and both pinned tests removed; no stray references (one historical note in the IDs doc).
- #843 anchors: old code ends 1500px short at 390 and 1440 (fault reproduced); new code arrives in about 0.8s and sits within 4px of the nav. My own fixture with two late growths agrees.
- Section-link, dialog and menu tests: 37 of 37 green. Check and build pass.
- Known red before this build, not counted: factory test "area notes and service notes are at most 4,000 bytes" (still the only factory failure, 291 pass).
- Unverifiable: the #842 PR body line "release only after the Designer BK1 ticket is live on staging", since no PR body exists yet. Make sure it is written at PR time.
- Anchor timing tests need network (GSAP and Lenis load from jsDelivr).
