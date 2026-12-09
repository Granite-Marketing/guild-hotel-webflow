# Review response, round 2 fix

All nine listed findings (#5, #7, #1, #2, #10, #4, #6, #11, #9) were applied in `scripts/api/webflow/press-excerpts.mjs` with tests in `tests/scripts/press-excerpts.test.mjs`. None pushed back.

Notes on how they landed:
- #7: the existing apply tests' sheets had an empty `outlet` while the live items held "Forbes"/"Vogue". A real sheet always records the outlet (reviewRowFor copies it), so those test sheets now carry the outlet the item had. No assertion was loosened; without that the new guard correctly skips them.
- #2: "publish on rerun when earlier rows are staged": an approved row whose live paragraph already equals its proposed sentence counts as staged (no write) and lets `--publish` go ahead. Adversarial shape: Omar's own paragraph identical to the proposal is also "staged", which only triggers a harmless staging publish; tested that staged rows never publish without the flag.
- #5: `[Tt]he Guild` with a capital G; adversarial tests cover lowercase "guild", "A Guild of chefs", plain "artist" and "residency programme". The artist branch also accepts curly apostrophes and fixes the old `programme?` pattern, which never matched "program".
- #4: month abbreviations plus approx/etc/est (either case); a test covers the untaken branch (a real sentence end still splits). Proposals under 4 words are dropped.
- #11: named-entity lookup is now case-exact first (so `&Eacute;` gives É, not é), then lower-case.
- #9: `runReview` and `parseCliArgs` are exported; `--apply --publish` (path missing) is now refused instead of reading "--publish" as the path.
- #10: header written first, each row appended as produced; summary line in `finally`.
