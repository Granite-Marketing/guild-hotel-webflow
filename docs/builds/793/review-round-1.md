head: 2c77bb81b950c2edce1a312b1b535a531e592658
round: 1

## Actionable findings
- P2 #1 src/utils/carouselVideo.ts:141 A right-click or ctrl-click whose release the browser's menu swallows leaves `pressed` true, so a video carousel stays on that slide until the next click anywhere (code path read, the browser trigger not reproduced) (autofix: gated_auto) (effect: user) fix: in the `pointerdown` handler return when `event.button !== 0`, and call `release` on `contextmenu`, with a test that dispatches a press with no release followed by `contextmenu`.
- P3 #2 src/utils/sectionLink.ts:41 The branches for a link with its own different query, a `download` link and a trailing-slash path have no test, so breaking them stays green (autofix: manual) (effect: internal) fix: add three links to tests/visual/fixtures/section-links.html and one test each in section-links.spec.ts.

## Spec
- No Done-when line is missing or partial. #794, #795 and #796 each map to code and to a test that would fail on breakage.
- All 100 answer sets match `room_id` in the client's JSON. No assertion was loosened beyond the alternates, count box and "High floor" tests the ticket approved.
- "existing tests stay green": 194 of 198 passed across the quiz, carousel, section link, scroll section, dialog and media video specs. Two failures are the media video ones the issue lists as already red. The other two (scroll-enlarge-snap.spec.ts:148 and :204) are intermittent and fail the same way on the base commit; one full rerun on this branch passed 16 of 16.
- A third test in that file (:168, tab click) is intermittent in the same way: one failure in four branch runs, one in three base runs.
- Extra behaviour, all in service of a Done-when line: a locked scroll section lets go for a section link, the address is rewritten when it named the closed dialog, and a press or hidden tab pauses the carousel.
- Checked and dismissed: "looping carousels clone slides and lose the video". Swiper 12 moves the real slides, and the looping tests pass.

## Standards
- No violation of CLAUDE.md, src/utils/CLAUDE.md or the canon found.
- Not verifiable from the diff: whether `pnpm where-used` was run for the shared link and dialog change.

## Build vs buy lens
none. No approved libraries are declared. The carousel's own timer covers what Swiper's autoplay cannot do (wait for a video to end), and carousels without a file video keep Swiper's autoplay.

## Verdict
ready, every Done-when line is met and tested; #1 is a small guard worth adding, not a blocker.
