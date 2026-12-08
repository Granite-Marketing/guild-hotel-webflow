# C4 evidence: wheel-scrolling past the OpenTable widget (fix round, 2026-12-08)

Answers visual finding P1 #1: the visual capture ran against plain staging, where the OpenTable iframe never loads headless (its bot wall) and the branch bundle is not deployed. This run uses the factory check that solves both.

Command, per bundle: `node scripts/iframe-scroll.mjs --bundle <bundle>` (staging page /dining/garden-terrace, widths 1440 and 390, 4 trackpad-style flicks of 23 wheels each with the pointer over the widget's column, opentable.com proxied through Node so the iframe loads, timed frames recorded every animation frame). The new bundle was built from this branch with `NODE_ENV=production GUILD_BUILD_DIR=/tmp/b597-new node bin/build.js`; the old one is `main:dist/index.js`. Nothing was published.

The ticket's path /dining/dining-gardenterrace returns 404 on staging; /dining/garden-terrace returns 200 (ASSUMPTIONS row 1).

| | 1440 old | 1440 new | 390 old | 390 new |
|---|---|---|---|---|
| wheels the page received, of 92 | 78 | 92 | 78 | 92 |
| stalled frames with the pointer over the iframe | 12 of 40 | 4 of 50 | 13 of 39 | 5 of 60 |
| stalled frames elsewhere (headless baseline) | 19 of 282 | 18 of 291 | 15 of 250 | 14 of 264 |
| jumps (step over twice the median moving step) | 6 | 0 | 5 | 0 |
| largest frame step | 60px | 15px | 60px | 14px |
| widget clickable once scrolling stops (elementFromPoint hits it, pointer-events auto, no inline value left) | yes | yes | yes | yes |

Reading: with the fix every wheel reaches the page, there are no jumps, and stalls over the widget (8 percent) match the headless baseline elsewhere (5 to 6 percent). The old bundle shows the bug: 14 wheels swallowed by the iframe and 5 to 6 jumps of 60px.

Raw output (new):

```
{"width":1440,"path":"/dining/garden-terrace","bundle":"/tmp/b597-new/index.js","wheelsSent":92,"wheelsOverIframe":15,"wheelsReachedPage":92,"framesOverIframe":50,"stallsOverIframe":4,"framesElsewhere":291,"stallsElsewhere":18,"jumps":0,"maxStepPx":15,"scrolledPx":1831,"elementFromPointIsIframe":true,"pointerEvents":"auto","inlinePointerEvents":""}
{"width":390,"path":"/dining/garden-terrace","bundle":"/tmp/b597-new/index.js","wheelsSent":92,"wheelsOverIframe":16,"wheelsReachedPage":92,"framesOverIframe":60,"stallsOverIframe":5,"framesElsewhere":264,"stallsElsewhere":14,"jumps":0,"maxStepPx":14,"scrolledPx":1831,"elementFromPointIsIframe":true,"pointerEvents":"auto","inlinePointerEvents":""}
```

Raw output (old):

```
{"width":1440,"path":"/dining/garden-terrace","bundle":"/tmp/b597-old.js","wheelsSent":92,"wheelsOverIframe":14,"wheelsReachedPage":78,"framesOverIframe":40,"stallsOverIframe":12,"framesElsewhere":282,"stallsElsewhere":19,"jumps":6,"maxStepPx":60,"scrolledPx":1818,"elementFromPointIsIframe":true,"pointerEvents":"auto","inlinePointerEvents":""}
{"width":390,"path":"/dining/garden-terrace","bundle":"/tmp/b597-old.js","wheelsSent":92,"wheelsOverIframe":14,"wheelsReachedPage":78,"framesOverIframe":39,"stallsOverIframe":13,"framesElsewhere":250,"stallsElsewhere":15,"jumps":5,"maxStepPx":60,"scrolledPx":1809,"elementFromPointIsIframe":true,"pointerEvents":"auto","inlinePointerEvents":""}
```
