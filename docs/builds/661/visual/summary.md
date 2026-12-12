## Visual review

Visual capture: 2 of 2 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/gallery` | 390 | P2 | `gallery-phone.png` (local) |
| `/gallery` | 1440 | P2, P3 | `gallery-desktop.png` (local) |
| `/arts` | 390 | ok | `arts-phone.png` (local) |
| `/arts` | 1440 | ok | `arts-desktop.png` (local) |

**Findings:** P2 #661 /gallery desktop gallery-desktop-focus-2.png: the zoom plus button shows no visible focus ring when focused (the reset button in gallery-desktop-focus-1.png does); phone shows the same in gallery-phone-focus-2.png. Not touched by this diff (only packRows changed) fix: give the zoom buttons the same focus outline as the label button.; P3 #661 /gallery desktop gallery-desktop.png: the intro script heading reads "through a curator's ey" (last letter clipped). Outside this diff, live staging copy/clip fix: widen the heading box or add padding.

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-4` of this build.
