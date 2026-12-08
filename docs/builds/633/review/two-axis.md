# Two-axis review, round 1 (base 55aef6d, head 6a38a7b)

## Standards (Sonnet sub-agent, lightly cleaned)
- src/index.ts:94, 207-213: the shared stickyCta selector now covers the Rooms template. The CLAUDE.md rule "Shared changes reach every page" says run `pnpm where-used` first. where-used.md has no stickyCta row. The selector is scoped by template page id, so the blast radius is small. The runtime-modules doc is updated.
- src/utils/roomsQuiz.ts:184: `card.parentElement?.append(card)` reorders CMS items in JS. This is a judgement call against "The Designer must show what ships". It is the only way to put the main room first regardless of CMS sort.
- src/utils/roomsQuizResults.ts: the 100-row table lives in code, not the CMS. This is a judgement call, and the spec explicitly approves it (Stephen, 8 Dec).
- src/utils/roomsQuiz.ts:155: cards are identified by their `/rooms/` link, not a data attribute (judgement call).
- Old closest/empty/loading lines are kept hidden but are now dead markup. Cleaning them up is a spec non-goal.
- Clean: no em dashes; the module pattern, the is-hidden visibility toggles and the inline refresh(true) all comply; tests use real slugs from the client JSON.

## Spec (Sonnet sub-agent, lightly cleaned)
- Every Done-when line is met in code and covered by tests in tests/visual/rooms-quiz.spec.ts and rooms-quiz-table.spec.ts. The sub-agent did not run the suite or typecheck.
- Partial (depth only): the 100-row unit check asserts the main room and its box, not alternates (rooms-quiz-table.spec.ts:41-45). The Done-when line asks only for "at least one known room", so it is met. A script check found the table's alternates match the client JSON.
- Q8 (src/index.ts:94, 211-213): the page id matches webflow-ids.md. There is no test, and it relies on the Rooms template hero having `.section_hero-fullbleed-centered .button`. Live check needed.
- Not asked for: the `elevator-proximity` to `best-value` alias (roomsQuizResults.ts:19), a bridge until the Q3 CMS rename. Small, and tested.
- Possible wrong: the client JSON urls use `/room/<slug>`, but the live template path is `/rooms/<slug>` (webflow-ids.md:256), so cardRoom is right for the site. A CMS slug that differs from the table silently drops that card (roomsQuiz.ts:178).
