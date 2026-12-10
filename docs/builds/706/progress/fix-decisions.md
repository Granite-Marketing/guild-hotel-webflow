## Round 1
- #2 rerun publish: treat an approved row whose live paragraph equals its sentence as staged and allow publish; alternatives: a separate --publish-only flag; why: no new flag, rerun of the same command finishes the job; landed: applySheet
- #7 test sheets: add the outlet to existing apply-test rows; alternatives: compare only when outlet is non-empty (would weaken the guard); why: real sheets always carry the outlet; landed: tests/scripts/press-excerpts.test.mjs
- #9 flag guard: export parseCliArgs and also refuse a flag followed by another flag; alternatives: test main via subprocess; why: pure, no env needed; landed: press-excerpts.mjs parseCliArgs
