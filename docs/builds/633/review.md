head: ac90923ba4d87ff66f304998af2c2d0d1216c463
round: 2

## Actionable findings
- P3 #2 docs/reference/where-used.md:126 where-used index is stale: it still lists `data-rooms-quiz-tag`, `-closest`, `-empty` and `-loading` as read by roomsQuiz, and lacks `data-rooms-quiz-group` and `data-rooms-quiz-count` (autofix: manual) fix: run `pnpm where-used` and commit the regenerated where-used.md and where-used.json.
- P3 #3 src/utils/roomsQuiz.ts:178 a table room with no matching card on the page is dropped silently, so a slug mismatch or a drafted room could leave an empty results grid with no message (autofix: advisory) fix: when `shown` is empty, log a console warning naming the missing slugs and unhide `[data-rooms-quiz-empty]`.

## Previous round
- #1 resolved: tests/visual/rooms-quiz-table.spec.ts:35-42 parses every alternate shape in the client JSON (all 20 distinct values, including "Two Bedroom Loft Suite" which correctly does not match the "Two Xs" rule) and :62-63 asserts the full picks list, room and box, equals main plus alternate; 103/103 pass locally and `pnpm run check` is clean.
- #2 unresolved: the delta does not touch docs/reference/where-used.md; lines 126-133 still list the removed attributes.
- #3 unresolved: the delta does not touch src/utils/roomsQuiz.ts; showPicks at :178 still drops unmatched rooms silently (advisory only).

## Spec
none. The delta only tightens the #634 "100 combinations" unit check; no Done-when line is broken or left partial by it.

## Standards
none. No em dashes, full identifiers, tests read real rows from the client JSON.

## Verdict
ready: the P2 test gap is closed and verified green; the two remaining findings are P3 (a stale docs index and an advisory guard) and do not block merge.
