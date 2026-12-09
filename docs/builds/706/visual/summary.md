## Visual review

Visual capture: 1 of 1 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | P2 | `home-phone.png` (local) |
| `/` | 1440 | ok | `home-desktop.png` (local) |

**Findings:** P2 #707 / phone home-phone.png:0 The staging home page carries no [data-sticky-book] element (curl count 0), so the sticky Book button cannot appear on / yet; the 390 show, tap-to-menu and hide Done-when lines are not visible in any capture. Full-page shots cannot show a fixed button anyway; behaviour rests on the fixture test only. fix: add the component to the home page in the Designer before relying on the live behaviour.

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-1` of this build.
