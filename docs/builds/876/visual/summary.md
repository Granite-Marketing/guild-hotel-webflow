## Visual review

Visual capture: 3 of 3 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/rooms` | 390 | ok | `rooms-phone.png` (local) |
| `/rooms` | 1440 | P3 | `rooms-desktop.png` (local) |
| `/offers` | 390 | ok | `offers-phone.png` (local) |
| `/offers` | 1440 | P3 | `offers-desktop.png` (local) |
| `/dining/zuma` | 390 | ok | `dining-zuma-phone.png` (local) |
| `/dining/zuma` | 1440 | P3 | `dining-zuma-desktop.png` (local) |

**Findings:** P3 #877 /rooms /offers /dining/zuma desktop capture.json The capture ran against the live staging site, not this branch's bundle (the module is not released), so it shows live behaviour, not the diff. fix: after release, re-check the four pages at 1440 and 390 (the Done-when live line); the Garden Terrace page was not in the reference list and was not captured.

**Not captured:** none (Garden Terrace page (V61) is outside the reference list and was not in the spec)

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-1` of this build.
