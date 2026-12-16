verdict: ship

What this change does: Three things on the Guild Hotel site. (1) The rooms quiz now shows one room per answer set, from the client's 100-row table. The old alternate room and count box code is gone. (2) The default hero carousel waits for a file or Dropbox video to play once to its end, then moves on. It has a stall limit and keeps 3 seconds for images, YouTube and Vimeo. (3) A full-address link to a section on the same page (for example /meetings#request-for-proposal) closes open dialogs and scrolls there, or scrolls calmly when no dialog is open.

Load assumed: a marketing site, one visitor per browser, a handful of carousels per page. No server code, no data writes, no new dependency.

Must fix: none.

Should fix:
1. **Video on a looping carousel may not replay after the wrap-around** (`src/utils/carouselVideo.ts`, `layCarouselVideos` and `showSlide`)
   - What this is: Videos are laid on the slides before Swiper starts, and the map is keyed by the slide element.
   - Problem: With 3 or more slides Swiper loops by cloning slides. A clone is not in the map, so it counts as an image slide. When the carousel wraps from the last slide to the first, the first slide's video may not start until the next wrap. I read this from the code and did not run it. The tests cover a video in the middle of a 4-slide loop and on the first slide at page load, but not the wrap-around back to a video on slide 1.
   - Fix: Add one test: a 4-slide loop with a video on slide 1, wait for the wrap, and assert the video plays. Fix only if it fails.
   - If we skip it: The first slide could show its still image for 3 seconds instead of the video on every second lap.

Nice to have:
2. `roomsQuiz.ts` empties and hides `[data-rooms-quiz-count]` on every clear. The comment already says to delete this once #799 removes the box in the Designer. Remove it in that ticket.
3. `roomsQuizResults.ts` is a 100-line literal table. This is right for a client-supplied lookup. The test checks every key against the JSON, so a typo in a slug is caught.

Checked: src diffs for all 12 changed source files, the EV1 link rules (modifier keys, new tab, other page, missing section, dialog triggers), the HC1 pause, stall and press handling, the RQ1 table and show/clear logic, and test names in tests/visual. The tests are Playwright and visual; the factory tests are not affected by this change.

Verdict: Ship. Item 1 is worth one extra test.
Lean: -6 lines possible (item 2, after #799).
Not checked: I did not run the browser tests. The wrap-around behaviour in item 1 is read from the code, not observed.
