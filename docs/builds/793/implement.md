status: complete

## Tickets
- #794 (RQ1): merge 04d383d. Tests: rooms-quiz-table.spec.ts (exact room for each of the 100 keys), rooms-quiz.spec.ts (all 100 through the page after restart and retake, one full-width card at 390 and 1440, late and nested cards, old count box hidden and empty). Alternates, "2x", "3x" and "High floor" tests removed as the spec approved.
- #795 (HC1): merge 7e86cbe. Tests: new carousel-video.spec.ts (30, real clips, the site's Swiper build).
- #796 (EV1): merge dc277c3. Tests: new section-links.spec.ts; four tests added to scroll-enlarge-snap.spec.ts (the venue slider held the page scroll, so it now lets go for a section link).
- Lead: 379cec5 names the fault for each guard test and adds the missing "video pauses when its slide leaves" assertion.

## Red runs
Each planted fault was run on the merged branch, seen red, then reverted (the spec's MUTATION comments name them):
- sectionLink.ts: modifier keys, target, path, missing section, dialog, dialog trigger and query checks removed one at a time: 2, 2, 1, 1, 2, 1, 1 failed. anchorScroll nav menu check removed: 1 failed.
- scrollEnlargeSnap.ts: not listening for the section scroll: 4 failed.
- carouselVideo.ts: looping video 2, no pause on leaving 2, broken link ignored 2, refused autoplay ignored 1, 60s stall limit 2, reduced motion check removed 1, AbortError as refusal 1, running off screen or in a hidden tab 3, press ignored 1, 5s still time 5 (YouTube, Vimeo, image), no aria-live 1 failed.
- rooms quiz: one room changed 2, room block line always on 3, cards not hidden 5, box not emptied 2 failed.

## Suite
- packages preflight, pnpm check, build:check: pass. test:factory: 294 pass, 1 listed failure (area notes size). tests/scripts: 56 pass.
- Full visual suite: 438 pass. Failures: media-video "video covers the frame" at 390 and 1440 (listed in the spec), day-night.spec.ts:169 (also fails on dcf60fb, filed), scroll-length-toolbar (port busy, passes alone).
- No eslint or prettier config in the repo, so no lint run. No em dash added.
- Staging with this bundle at 390 and 1440 (/, /rooms, /history, /meetings): no overflow, no page errors; one full-width room; "host an event" closes the pop-up and lands under the nav. Headless script, nothing published.

## Assumptions
- ASSUMPTIONS.md rows 1 to 3.
- The count box: nothing can fill it any more; a short block empties and hides one still on the page until #799 removes it.
