## Visual review

Visual capture: 5 of 5 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | P2 | `home-phone.png` (local) |
| `/` | 1440 | P2 | `home-desktop.png` (local) |
| `/meetings` | 390 | ok | `meetings-phone.png` (local) |
| `/meetings` | 1440 | ok | `meetings-desktop.png` (local) |
| `/neighborhood` | 390 | P2 | `neighborhood-phone.png` (local) |
| `/neighborhood` | 1440 | P2 | `neighborhood-desktop.png` (local) |
| `/gallery` | 390 | P2 | `gallery-phone.png` (local) |
| `/gallery` | 1440 | P2 | `gallery-desktop.png` (local) |
| `/contact` | 390 | ok | `contact-phone.png` (local) |
| `/contact` | 1440 | ok | `contact-desktop.png` (local) |

**Findings:** P2 #1 / phone,desktop src/utils/footerFloatingButtons.ts SW-05 not judged: the accessibility and privacy services are blocked in capture, so neither button exists (`found: false`); their absence is not proof they leave at the footer fix: after release, check staging at 390 and 1440 with both services loaded (footer, scroll back up, first-visit banner, settings window); P2 #2 /neighborhood phone,desktop src/utils/map.ts:47 SW-04 not judged: Google Maps is blocked, so only the static stand-in map shows (copper dots, no ring); the changed live pins never drew fix: after release, check the live map at 390 and 1440 for copper fill, army green ring, and unchanged hotel and selected pins; P2 #3 /gallery phone,desktop src/utils/galleryCanvas.ts:200 NEW-05 behaviour not judged: staging has no `data-gallery-canvas-hint` element yet, so no hint fades or stays away fix: after the release ticket adds the element, check drag, click, zoom, arrow keys and reduced motion on staging, and that touch shows no hint

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-2` of this build.
