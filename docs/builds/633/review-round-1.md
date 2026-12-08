head: 6a38a7bdad5c91ef794df5b4175eb58c9f5183dd
round: 1

## Actionable findings
- P2 #1 tests/visual/rooms-quiz-table.spec.ts:41 100-row unit check never compares alternates or their boxes to the client JSON (autofix: gated_auto) fix: in the same loop derive the expected picks from `result.alternate` (name to id via the JSON's rooms; "X with a high-floor request" is X with box "High floor"; "Two X" is X with "2x Rooms"; "X plus Y" is both; "Room block", "Two or more rooms" or empty is none) and assert the full `picks` list (room and box) equals it.
- P3 #2 docs/reference/where-used.md:126 where-used index is stale: it still lists `data-rooms-quiz-tag`, `-closest`, `-empty` and `-loading` as read by roomsQuiz, and lacks `data-rooms-quiz-group` and `data-rooms-quiz-count` (autofix: manual) fix: run `pnpm where-used` and commit the regenerated where-used.md and where-used.json.
- P3 #3 src/utils/roomsQuiz.ts:178 a table room with no matching card on the page is dropped silently, so a slug mismatch or a drafted room could leave an empty results grid with no message (autofix: advisory) fix: when `shown` is empty, log a console warning naming the missing slugs and unhide `[data-rooms-quiz-empty]`, so the dead end is visible.

## Spec
- Every Done-when line for #634 is met in code and asserted in tests/visual/rooms-quiz.spec.ts, including at 390 and 1440 for the Q1 sample, and in rooms-quiz-table.spec.ts. A script check by two reviewers found all 100 RESULTS rows match docs/specs/rooms-quiz-lookup/lookup-data.json: main room, count, alternate and the text-only alternate rules. No reviewer ran the Playwright suite or `pnpm run check` in this round.
- "every one of the client table's 100 combinations resolves to at least one known room (unit check)": met, but the guard covers only the main room (finding #1).
- Behaviour not asked for: the `elevator-proximity` to `best-value` alias (src/utils/roomsQuizResults.ts:19). It is a harmless bridge until the Q3 CMS rename; remove it once the rename is live.
- Q8 sticky booking (src/index.ts:94, 211-213) is in the spec but not in #634's Done-when. Unverified: that the first `.section_hero-fullbleed-centered .button` on the Rooms template is the booking button, and that one of the end selectors exists on that template so the button releases before the footer. Check both on the live room page.
- Unverified live: each /rooms card's first `a[href*="/rooms/"]` is the real collection-page link (webflow-ids.md:259 once noted it as `#`, and :260 says it has since been set to Current Room).

## Standards
- CLAUDE.md "Shared changes reach every page (pnpm where-used)": the attribute changes and the stickyCta scope change were not reflected in docs/reference/where-used.md (finding #2).
- Judgement calls, not violations: the DOM reorder (`card.parentElement?.append(card)`, roomsQuiz.ts:184) is the only way to put the main room first whatever the CMS sort. The results table lives in code, which the spec approves (Stephen, 8 Dec).
- Clean: no em dashes in changed code or tests; the module pattern, is-hidden toggles and inline `ScrollTrigger.refresh(true)` comply; tests use real slugs from the client JSON.

## Build vs buy lens
none (no approved libraries declared; the change hand-rolls no parsing, validation or HTTP that a library would cover).

## Verdict
fix-first: no Done-when line is unmet, but the P2 test gap (#1) is auto-fixable on lines the diff already touches and should close in the next round.
