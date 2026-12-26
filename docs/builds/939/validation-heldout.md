head: ba4e4d5030c86eb8b73fb57ac22121a4f64b484b
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| #940 NEW-02: nav 0.1s and text 0.3s after the bundle, order photo, nav, text, 390 and 1440 on /; existing hero test unedited; new test fails on today's timings | 1-hero on staging with this bundle (nav seen 0.19s, text 0.44 to 0.51s); base hero specs 9 of 9 pass on new code; new timing tests fail on old | pass | |
| #940 NEW-02: video heroes still wait for the video or its time limit | 1-hero with a video-marked hero: limit (nav 1.63s) and early signal (nav 0.82s), both widths | pass | |
| #940 SW-01: green over light on /meetings, cream over photo and dark, Contact unchanged | 3-nav pixel counts and computed colours at 390 and 1440; Contact counts equal to old bundle | pass | |
| #940 SW-04: places #906E58 with green ring; hotel and selected pins unchanged | 4-map on /neighborhood at 390 and 1440, compared with old bundle | pass | |
| #940: comments and reference docs updated | 2-docs: 9 of 9 markers, 0 old map colour mentions | pass | |
| #941 SW-05: buttons gone and unclickable at the footer, back above it, 390 and 1440 on / | 5-footer with the real services | pass | |
| #941 SW-05: first-visit banner never hidden; settings window from the footer stays visible | 5-footer with the real services; settings opened at the footer through the service's own call (the footer link itself goes to a page) | pass | |
| #941 SW-05: late or never loading, no console error, no polling, no change to service files | 5-footer: services blocked and late stand-ins, 0 errors, 0 timers in the module | pass | |
| #941: hidden button cannot take keyboard focus | 5-footer focus probe on both buttons | pass | |
| #941: browser test with stand-ins fails on today's code | footer-floating-buttons spec run on base: fails at both widths | pass | |
| #942 NEW-05: hint fades and stays out after drag, photo click, zoom, arrow key | 6-gallery on /gallery with an injected hint, 4 of 4 | pass | |
| #942 NEW-05: never blocks drag or click; reduced motion no fade | 6-gallery: drag and click pass through; 0 in-between frames reduced, 17 normal | pass | |
| #942 NEW-05: not shown on touch where tap to enter shows | 6-gallery at 390 touch | pass | |
| #942: gallery without the hint behaves as today | 6-gallery: same zoom states and board positions as old bundle, 0 page errors | pass | |
| #942: marker in DOM contract and runtime reference; browser test fails on today's code | 2-docs; hint tests run on base fail | pass | |
| new tests fail before the change | new and changed tests run on base: 29 fail, 45 pass; passing ones are regression guards (existing behaviour, and "hovering and scrolling leave the hint showing", already true) | pass | |
