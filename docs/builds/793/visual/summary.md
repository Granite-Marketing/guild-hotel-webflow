## Visual review

Visual capture: 3 of 3 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/history` | 390 | ok | `history-phone.png` (local) |
| `/history` | 1440 | ok | `history-desktop.png` (local) |
| `/rooms` | 390 | ok | `rooms-phone.png` (local) |
| `/rooms` | 1440 | ok | `rooms-desktop.png` (local) |
| `/dining` | 390 | ok | `dining-phone.png` (local) |
| `/dining` | 1440 | ok | `dining-desktop.png` (local) |

**Findings:** none

**Not captured:** The changed code (carouselVideo.ts pointer handling) is not visible in a still: the captures are the staging site, which does not run this branch's bundle, and no video slide exists on /history yet (the Designer adds it later). Pointer and right-click behaviour is covered by tests/visual/carousel-video.spec.ts, not by these shots.

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-3` of this build.
