## Visual review

Visual capture: 3 of 3 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/rooms` | 390 | P2 | `rooms-phone.png` (local) |
| `/rooms` | 1440 | P2 | `rooms-desktop.png` (local) |
| `/` | 390 | ok | `home-phone.png` (local) |
| `/` | 1440 | ok | `home-desktop.png` (local) |
| `/dining` | 390 | ok | `dining-phone.png` (local) |
| `/dining` | 1440 | ok | `dining-desktop.png` (local) |

**Findings:** P2 #841 /rooms phone rooms-phone-focus-1.png focused quiz option "Just me" shows no visible label (cream fill, light text) fix: give the focused state a readable text colour; the same option reads fine on desktop and this styling is not in the diff, so file it as a residual

**Not captured:** /rooms quiz result step (5+ guests, Two Bedroom Loft Suite with only "back to the quiz" and "see all rooms"): the capture stays on step 1, so back/restart were not reachable by keyboard; not judged here (covered by the rooms-quiz test); /rooms #843 anchor arrival timing and nav clearance: not observable in a static capture; covered by the anchor-arrival test

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-3` of this build.
