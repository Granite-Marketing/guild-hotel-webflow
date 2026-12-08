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
