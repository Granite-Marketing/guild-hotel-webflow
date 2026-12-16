head: 72cec5ec8ce265812de29033c26b5d7eb063b2b9
round: 2

## Actionable findings
- none

## Not captured
- The changed code (carouselVideo.ts pointer handling) is not visible in a still: the captures are the staging site, which does not run this branch's bundle, and no video slide exists on /history yet (the Designer adds it later). Pointer and right-click behaviour is covered by tests/visual/carousel-video.spec.ts, not by these shots.

## Kept local
- none

## References
- HC1 hc1-designer-slides-slot.webp vs history-desktop.png: judged by newer words: it is a Designer navigator (before-state showing where the video option goes); nothing to match by eye. The page shows image-only slides with no overflow, as the "before" implies.

## Verdict
- history-desktop.png: fine (no overflow, no console errors; page reveal states look as scrolled-in, tall full-page shot)
- history-phone.png: fine (overflow 0, no console errors)
- rooms-desktop.png: fine
- rooms-phone.png: fine (some FAQ rows render faint in the full-page shot, a scroll-reveal capture artefact, not part of this diff)
- dining-desktop.png: fine (large empty band under the Zuma block is a pinned or scroll-driven section in a full-page shot)
- dining-phone.png: fine

ready
