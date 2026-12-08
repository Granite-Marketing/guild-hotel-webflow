## Summary

Closes #597
Closes #598

**What was built.** Scrolling past the Make a Reservation widget no longer stalls. While the page scrolls, every iframe (including ones the OpenTable loader adds late) stops taking pointer events, and gets them back when scrolling stops. It lives in the shared scroll module, so new embeds need nothing extra. A solutions note explains the cause, and a script measures it against staging.

## Go through with Stephen before merge

1. The C4 check ran on /dining/garden-terrace, because the ticket path /dining/dining-gardenterrace returns 404 on staging. Is /dining/garden-terrace the page Omar meant?
2. A Lenis "native" scroll with zero speed is not treated as scrolling, so the widget is never left unclickable. Any objection?
3. Unverifiable by the validator: smooth wheel-scroll at 1440 and 390 needs the live OpenTable widget plus this branch's bundle. The committed evidence run shows 0 jumps (largest step 15px/14px) and all 92 of 92 wheels reaching the page, against 5 to 6 jumps before.

## Known residuals

All P3, none block a Done-when line; tracked in https://github.com/Granite-Marketing/guild-hotel-webflow/issues/617.
- scripts/iframe-scroll.mjs:70 bundle swap never proven to fire.
- scripts/iframe-scroll.mjs:41 probes the first iframe, not necessarily the widget.
- src/utils/lenisRootClass.ts:44 two helpers exported without outside users.
- src/utils/lenisRootClass.ts:91 pause re-checked only on class update.
- docs/reference/runtime-modules.md:111 contract lacks the iframe pause.

## Follow-ups filed

- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/605 (rebuild dist and release)
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/617 (review residuals)

## Visual review

Visual capture: 1 of 1 pages captured, visual round 1 of 2. Verdict: fix-first.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/dining/garden-terrace` | 390 | P2 | `dining-garden-terrace-phone.png` (local) |
| `/dining/garden-terrace` | 1440 | P1, P3 | `dining-garden-terrace-desktop.png` (local) |

**Findings:** P1 #1 /dining/garden-terrace desktop dining-garden-terrace-desktop-frames-1-0ms.png the capture cannot prove C4: the reservation embed measures height 0 and `iframe` is found:false in all eight frames, so no widget was under the pointer and no timed frame shows a scroll passing over it (the page is the deployed staging site, which does not carry this branch's code either) fix: judge C4 from a run where the OpenTable iframe loads (the factory's own `scripts/iframe-scroll.mjs` against a build with the change), not from this capture.; P2 #2 /dining/garden-terrace phone dining-garden-terrace-phone-frames-1-0ms.png the Done-when names /dining/dining-gardenterrace but the captured path is /dining/garden-terrace; the reference image URL uses the longer slug fix: confirm the slug and capture the named one.; P3 #3 /dining/garden-terrace desktop dining-garden-terrace-desktop-frames-1-400ms.png page text passes under the fixed header logo while scrolling (frames 400 to 2000ms); pre-existing, not part of the diff fix: none for this build.

**Not captured:** none

**Kept local:** dining-garden-terrace-desktop.png: shows a photo of people; kept local to be safe; dining-garden-terrace-phone.png: same photo of people; kept local to be safe

Images marked local stay on the build machine, in visual run `run-3` of this build.

## How it was validated

Typecheck, factory tests (209 pass, 0 fail) and build check green. Held-out criteria: 4 pass, 1 unverifiable (above). The new iframe tests fail on the base commit (4 of 4) and pass on the branch.

## Post-deploy monitoring

After release (#605), watch the Garden Terrace booking widget for scroll stalls and that it stays clickable after scrolling stops.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
