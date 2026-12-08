---
title: "Scroll stalls past embedded iframes: Lenis' iframe rule went with the lenis-scrolling class"
date: "2026-12-08"
category: "integration-issues"
module: "src/utils/lenisRootClass.ts, src/utils/lenisGsap.ts, scripts/iframe-scroll.mjs"
component: "Lenis, iframe embeds (OpenTable)"
problem_type: "performance_issue"
tags: [lenis, iframe, opentable, pointer-events, jitter, c4]
severity: "medium"
status: "resolved-pending-staging-check"
related: "docs/solutions/integration-issues/smooth-scroll-jitter-has-invalidation-2026-11-30.md"
---

# Scroll stalls past embedded iframes (C4, 2026-12-08)

Stephen, 8 Dec (CMS Trello round, C4): the page jitters while scrolling past the "Make a Reservation" widget on /dining/garden-terrace.

## Cause

The widget is an OpenTable iframe that its loader script injects after page load. While the pointer is over an iframe, the browser sends the wheel to the iframe's document, not to ours, so Lenis never sees it: the smooth scroll stops mid-flick, then the next wheel outside the iframe makes it catch up in a jump.

Lenis' own stylesheet covers this with `.lenis.lenis-scrolling iframe { pointer-events: none }`. N37 (smooth-scroll-jitter-has-invalidation-2026-11-30.md) stopped Lenis writing `lenis-scrolling` on `<html>` because each write restyled the whole page, and that removed the iframe rule with it. The site has no other iframe rule.

## Fix

`quietLenisRootClass` (src/utils/lenisRootClass.ts) already replaces Lenis' `updateClassName`, which Lenis calls on every `isScrolling` change. It now also runs `pauseIframesWhileScrolling`:

- at each scroll start it queries `document.querySelectorAll('iframe')` fresh and sets inline `pointer-events: none` on each, saving each iframe's own inline value;
- at the stop it puts each saved value back;
- it writes only when the state changes, never per frame, and changes nothing on `<html>`.

Lenis 1.3.4 (the CDN version) can set `isScrolling` to `'native'` on a scroll event that does not move the page (velocity 0) and then starts no reset timer, so it stays `'native'` after the page has stopped. Seen on staging about 370ms after a short wheel scroll that followed a jump to the widget. `isReallyScrolling` ignores that state, otherwise the widget stayed unclickable until the next scroll. Stock Lenis' `lenis-scrolling` class sticks the same way.

**New embeds need nothing extra.** Any iframe on any page, including ones injected after load, is covered at the next scroll start. No selector per widget, no head CSS.

## Checked

`node scripts/iframe-scroll.mjs --bundle <bundle>` swaps a bundle into staging, proxies opentable.com through Node (its bot wall refuses headless Chrome's HTTP/2 requests, so the widget never loads otherwise), and wheel-scrolls 4 flicks past the widget with the pointer over its column. Base bundle (old) vs this fix (new), /dining/garden-terrace:

| | 1440 old | 1440 new | 390 old | 390 new |
|---|---|---|---|---|
| wheels the page received, of 92 | 78 | 92 | 78 | 92 |
| stalled frames over the iframe | 12 of 40 | 4 of 50 | 13 of 39 | 5 of 60 |
| stalled frames elsewhere (headless baseline) | 19 of 282 | 18 of 291 | 15 of 250 | 14 of 264 |
| jumps (step over twice the median) | 6 | 0 | 5 | 0 |
| largest frame step | 60px | 15px | 60px | 14px |
| clickable once stopped | yes | yes | yes | yes |

Over the iframe, stalls drop from 30 to 33 percent of frames to 8 percent, against the 5 to 6 percent headless baseline elsewhere. Numbers are from the committed run in docs/builds/597/c4-iframe-scroll-evidence.md. With the velocity check removed, the clickable step reports `pointer-events: none` at both widths, so it guards that case. Iframe and section boxes are the same with either bundle at 1440 and 390.

Tests: tests/factory/iframe-scroll.test.mjs.
