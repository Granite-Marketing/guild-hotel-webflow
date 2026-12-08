head: 5d08ece9aa67ca52059f93852ccce57560eb3a84
round: 1

## Actionable findings
- P1 #1 /dining/garden-terrace desktop dining-garden-terrace-desktop-frames-1-0ms.png the capture cannot prove C4: the reservation embed measures height 0 and `iframe` is found:false in all eight frames, so no widget was under the pointer and no timed frame shows a scroll passing over it (the page is the deployed staging site, which does not carry this branch's code either) fix: judge C4 from a run where the OpenTable iframe loads (the factory's own `scripts/iframe-scroll.mjs` against a build with the change), not from this capture.
- P2 #2 /dining/garden-terrace phone dining-garden-terrace-phone-frames-1-0ms.png the Done-when names /dining/dining-gardenterrace but the captured path is /dining/garden-terrace; the reference image URL uses the longer slug fix: confirm the slug and capture the named one.
- P3 #3 /dining/garden-terrace desktop dining-garden-terrace-desktop-frames-1-400ms.png page text passes under the fixed header logo while scrolling (frames 400 to 2000ms); pre-existing, not part of the diff fix: none for this build.

Frame notes from the numbers: the embed sits at y 421 (phone) and 449 (desktop) in every frame with height 0, `outsideViewportPx` 0; `html` y -2130 / -2043 never changes. Page scroll itself advances across frames (phone 0ms shows the top, 400ms to 2000ms shows content moving up then settling), with no overlap or jump visible between 1000ms and 2000ms. That is not evidence about the widget.

## Not captured
- none

## Kept local
- dining-garden-terrace-desktop.png: shows a photo of people; kept local to be safe
- dining-garden-terrace-phone.png: same photo of people; kept local to be safe

## References
- C4 c4-dining-reservation-widget.webp vs dining-garden-terrace-desktop.png, dining-garden-terrace-desktop-frames-1-0ms.png, dining-garden-terrace-desktop-frames-1-400ms.png, dining-garden-terrace-desktop-frames-1-1000ms.png, dining-garden-terrace-desktop-frames-1-2000ms.png (phone: dining-garden-terrace-phone.png, dining-garden-terrace-phone-frames-1-0ms.png, dining-garden-terrace-phone-frames-1-400ms.png, dining-garden-terrace-phone-frames-1-1000ms.png, dining-garden-terrace-phone-frames-1-2000ms.png): differs (finding #1), the widget never rendered so the bug's absence is unproven

## Verdict
- dining-garden-terrace-desktop.png: fine apart from the missing widget (finding #1)
- dining-garden-terrace-phone.png: fine apart from the missing widget (finding #1)
- dining-garden-terrace-phone-frames-1-0ms.png: page top, no widget; not judged for C4
- dining-garden-terrace-phone-frames-1-400ms.png: fine, mid-scroll, no widget
- dining-garden-terrace-phone-frames-1-1000ms.png: fine, no widget
- dining-garden-terrace-phone-frames-1-2000ms.png: fine, no widget
- dining-garden-terrace-desktop-frames-1-0ms.png: page top, no widget
- dining-garden-terrace-desktop-frames-1-400ms.png: mid-scroll, text under header (finding #3)
- dining-garden-terrace-desktop-frames-1-1000ms.png: fine, no widget
- dining-garden-terrace-desktop-frames-1-2000ms.png: fine, no widget

fix-first
