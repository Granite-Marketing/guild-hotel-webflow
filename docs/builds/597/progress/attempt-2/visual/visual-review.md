head: 5d08ece9aa67ca52059f93852ccce57560eb3a84
round: 1

## Actionable findings
- P1 #1 /dining/garden-terrace desktop dining-garden-terrace-desktop-frames-1-1000ms.png C4 motion check cannot show the bug gone: frames were taken (0, 400, 1000, 2000 ms, phone and desktop), but the OpenTable embed container measures height 0 in every frame and `iframe` is found: false. The loader script never injected the widget in the capture browser, so there is nothing to scroll past and no jitter to compare with the reference. The Done-when lines on smooth wheel scrolling at 1440 and 390 and on clicking the widget after scrolling have no evidence from this capture. fix: confirm on staging in a real browser with the new bundle (the capture also runs against staging, not this branch's build, so it would not carry the change anyway).
- P2 #2 /dining/garden-terrace both the reference route /dining/dining-gardenterrace returns 404 (curl checked); the live page is /dining/garden-terrace. fix: correct the slug in the issue and feedback note.

## Not captured
- /dining/dining-gardenterrace: HTTP 404; captured as /dining/garden-terrace instead

## Kept local
- none

## References
- C4 c4-dining-reservation-widget.webp vs dining-garden-terrace-desktop.png, dining-garden-terrace-desktop-frames-1-0ms.png, dining-garden-terrace-desktop-frames-1-400ms.png, dining-garden-terrace-desktop-frames-1-1000ms.png, dining-garden-terrace-desktop-frames-1-2000ms.png: differs (finding #1), the reference shows the widget, my capture has none

## Verdict
fix-first

Per-file notes (no console errors, overflow_px 0 at both widths):
- dining-garden-terrace-desktop.png: layout fine, widget absent (finding #1), a "No items found" empty block sits above the FAQ
- dining-garden-terrace-phone.png: layout fine, widget absent (finding #1)
- dining-garden-terrace-desktop-frames-1-0ms.png, -400ms, -1000ms, -2000ms: scroll lands on the Reserve a table heading with an empty gap under it; the embed has height 0 in all four (measures)
- dining-garden-terrace-phone-frames-1-0ms.png, -400ms, -1000ms, -2000ms: same, embed height 0 in all four (measures)
