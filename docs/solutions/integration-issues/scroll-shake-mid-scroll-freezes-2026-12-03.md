---
title: "Whole-page scroll shake on 60Hz monitors: Lenis fed GSAP's millisecond clock, plus mid-scroll layout freezes"
date: "2026-12-03"
category: "integration-issues"
module: "src/utils/lenisGsap.ts, src/utils/lineMaskReveal.ts, src/utils/scrollTriggerRefresh.ts"
component: "Lenis, GSAP ticker, SplitText, ScrollTrigger"
problem_type: "performance_issue"
tags: [lenis, gsap-ticker, frame-pacing, 60hz, judder, splittext, layout-thrash, scrolltrigger-refresh, autorefreshevents]
severity: "high"
status: "resolved-pending-staging-check"
related: "docs/solutions/integration-issues/lenis-main-thread-jitter-2026-11-27.md, docs/solutions/integration-issues/smooth-scroll-jitter-has-invalidation-2026-11-30.md"
---

# Whole-page scroll shake (2026-12-03)

Stephen, 3 Dec: the whole page shakes while scrolling, site-wide and long-standing, most on
`/rooms/guild-corner-loft-suite` as the amenity rows come in. Only on his external monitor; the MacBook's
own 120Hz screen is much smoother.

## Cause 1 (the shake): Lenis was timed by GSAP's clock

`lenisGsap` drove Lenis from `gsap.ticker` with `instance.raf(time * 1000)`. Lenis eases each frame by the
time since the last one (`1 - exp(-lambda * dt)`). GSAP's ticker time is `Date.now()` read whenever its
callback runs: whole milliseconds, plus whatever ran before it in the frame. At 60Hz Lenis was told the
frames were 11 to 18ms apart while the display refreshed every 16.7ms, so each frame's scroll step was off
by up to a third and the whole page juddered. At 120Hz the same error is half the size on screen, which is
why the laptop looked smooth. The line dates from the initial commit, so every release had it.

Fix: pass Lenis `document.timeline.currentTime`, the frame time every animation and `requestAnimationFrame`
callback in the frame shares. It is exactly one refresh apart, so steps are even. Fallback to GSAP's time
where the timeline is missing.

Measured with `node scripts/scroll-pacing.mjs <bundle> 1 <path>` (60Hz, 1x pixels, 100px wheel notches):
Lenis eases a notch out geometrically, so the ratio between consecutive frame steps should be constant.
Its spread fell from 0.05 to 0.08 to about 0.005 on all eight main pages (10 to 15 times steadier), and
the frame times Lenis receives went from 11 to 18ms to 16.6 to 16.8ms.

Rule: never feed Lenis (or any time-based easing) GSAP's ticker `time`. Use the frame timestamp.

## Cause 2 (jumps): main-thread freezes mid-scroll

Under Lenis a frame the main thread misses jumps the whole page. Three sources, found with a headless
wheel scroll at 4x CPU throttle on a 10 Mbit/s connection (`node scripts/scroll-shake.mjs`):

1. Line mask rebuild measured each word inside its tween's start (`extraDrop` read after the previous
   word's write): one forced page layout per word, about 90 per scroll of the room page. Now every word is
   measured first, then the tweens are built.
2. Text that came near during a scroll was split by the observer fallback all at once: a row of mosaic
   captions split in one callback, 100 to 150ms at 4x. Now near text splits one block per frame (the
   observer fires a viewport ahead, so there is time).
3. ScrollTrigger's built-in `load` auto-refresh re-measured the whole page the moment the last image
   landed, usually while the visitor was already scrolling. `autoRefreshEvents` now leaves out `load`;
   our own load layer (`refresh(true)`) waits for the scroll to settle.

Old and new releases (v1.3.53 and the PR #559 test bundle) had the same freezes, so none of this was new.

## Not changed

- `navTheme`'s mask loop is the largest steady reader of layout during scroll (about 1ms a frame at 4x),
  spread evenly, so it does not cause jumps; PR #559 rewrites it.
- Webflow's own jQuery (`webflow.js`) reads offsets on scroll; not ours.
- At 1x pixels Chrome rounds scroll offsets to whole pixels, so steps still alternate by a pixel (13, 13,
  11, 11). Native scrolling does the same.
