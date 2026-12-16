# Two-axis review, round 1 (head 2c77bb8)

## Standards
No hard violations. Judgement calls reported by the reviewer:
1. `guild:anchor-scroll` fires only from the Lenis engine (lenisGsap.ts:45, scrollEnlargeSnap.ts:309), not the opt-in ScrollSmoother one. Lead: no effect, scrollEnlargeSnap already works on Lenis only.
2. carouselVideo.ts:63-160 uses its own timer instead of Swiper autoplay. Lead: needed, Swiper has no "wait for the video to end"; carousels with no file video keep Swiper's autoplay.
3. `SwiperInstance` type is a hand-kept subset. Lead: existing pattern.
4. rooms-quiz-crossfade.css:10 sets layout in bundled CSS ("The Designer must show what ships"). Lead: it styles a state only the script creates (`is-wide`), next to the file's other states, and ships through src/site.css.
5. Count box code stays until #799. Required by the spec.
6. Could not confirm `pnpm where-used` was run for the shared anchor and dialog change.

## Spec
(a) Missing or partial: nothing found.
(b) Not literally asked for: the scroll-lock release event, the hash rewrite after leaving a dialog, the skip of the initial hash scroll while a dialog is open, the nav menu exception, the press and hidden-tab pauses. Lead: each serves a Done-when line (the link reaches its section; drag and dots keep working).
(c) Claimed: looping carousels clone slides, so a cloned video slide would wait only 3 seconds. Lead: REFUTED. Swiper 12.2.0 moves the real slides, and the 4-slide looping tests pass.

Summary: Standards 0 hard violations, Spec 0 confirmed findings.
