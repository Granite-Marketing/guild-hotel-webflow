# Review decisions
- ce-code-review depth lite; alternatives: focused (cross-model peer); why: layout-only change, fails visibly, no auth/money/contract boundary, size_band small; landed: docs/builds/659/review/ce-code-review.json
- ran new tests against base code in a scratch copy (9 of 10 fail there, all pass at head) and fuzzed packRows (6000 boards); why: verify Done-when 5 and the 15%/width claims independently; landed: review.md Spec
- the 3 failing existing tests are pre-existing (fail identically on base); reported P2 manual, not P1, since the diff does not cause them; landed: review.md
- verdict fix-first; board width change is P2 manual for Stephen rather than P1; alternatives: P1, ready; why: Done-when lines all met and the width fallback serves the 15% Done-when, but it crosses a stated Non-goal; landed: docs/builds/659/review.md
