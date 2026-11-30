---
title: "Smooth-scroll jitter: :has() rules and the Lenis root class restyle the whole page mid-scroll"
date: "2026-11-30"
category: "integration-issues"
module: "src/utils/lenisGsap.ts, src/utils/lenisRootClass.ts, src/utils/underlineHover.ts, src/utils/lineMaskReveal.ts, docs/reference/site-head/underline-hover.css, docs/reference/site-head/mobile-variant-overrides.css"
component: "Lenis, SplitText, CSS :has()"
problem_type: "performance_issue"
tags: [lenis, has-selector, style-invalidation, splittext, jitter, n37]
severity: "medium"
status: "resolved-pending-staging-check"
related: "docs/solutions/integration-issues/lenis-main-thread-jitter-2026-11-27.md"
---

# Smooth-scroll jitter from whole-page style recalcs (N37, 2026-11-30)

Omar, 28 Nov: "the smooth scroll its a bit jittery at the moment". The 27 Nov fix (v1.3.31, v1.3.32) had cut the nav mask loop; the jitter stayed.

## What changed between 25 and 28 Nov

Bundle bisect on today's staging pages (`node scripts/perf-scroll.mjs --bundle <tag dist> --throttle 4`, plus a 50-step wheel trace): frames over 33ms on / at 1440 were about 10 with v1.3.23 to v1.3.28, about 25 with v1.3.29 and v1.3.30, and about 40 with v1.3.31 and v1.3.32. On phones the 25 Nov P-B8 rule (`.pin-spacer:is(...:not(:has(.is-strip))...)`) joined older `:not(:has(.is-strip))` rules in the same family.

## Cause

Chrome traces (`devtools.timeline.invalidationTracking`) showed 20 to 45 style recalcs of 1,400 or more elements during one scroll down /:

1. `[data-btn] [data-btn-label]:has([data-underline]) > :first-child` (underline-hover.css): a `:has()` before a combinator. Every DOM insertion (a SplitText split, a reveal starting) invalidated the whole `<body>`.
2. `.venue-card-fullbleed_stage.is-media-center:not(:has(.is-strip))` (mobile-variant-overrides.css, phones only): `:has()` inside `:not()` invalidated the whole `<html>` on every DOM change.
3. Lenis rewrites the `<html>` class at every scroll start and stop (`lenis-scrolling`, `lenis-smooth`). The button system's `[class*=...]` selectors with descendant parts make that a whole-page restyle too.

Each split that lands during scroll (the observer fallback, or an idle split just before the first scroll event) then cost two full-page recalcs: 175 to 300ms at 4x CPU throttle, a visible hitch.

## Fix

- Underline: `underlineHover` marks the label `[data-underline-label]`; the CSS keys off the marker. No `:has()`.
- Phone venue stages: the base rules apply to every centred stage; Home's strip opts out with positive, subject-position `:has(.is-strip)` overrides. Computed margin and pointer events are unchanged on /, /dining, /arts and /meetings at 390.
- Lenis: `quietLenisRootClass` keeps only `lenis` and `lenis-stopped` on `<html>`; the class changes only on stop and start.
- Idle splits treat `wheel`, `touchstart`, `touchmove` and `keydown` as scroll activity, so no split lands a frame before the first scroll event.

Result, 4x throttle, 50-step wheel scroll, bundle and site CSS swapped in: / at 1440 style recalc 2,400ms to 380ms and p95 frame 67 to 83ms down to 33ms; / at 390 full-page recalcs 44 (build branch) and 4 (staging) down to 2, p95 16.8ms; /history unchanged or better.

## Rules

- No `:has()` inside `:not()`, and no `:has()` before a combinator, in CSS that is live while the page scrolls. Use a marker set by the module that builds the markup, or a positive subject-position `:has()` override.
- Nothing may style `lenis-scrolling` or `lenis-smooth`: the root never carries them.
- Measure with `node scripts/perf-scroll.mjs --bundle <dist>/index.js --css <dist>/site.css --pages /,/history --throttle 4`.
