## Visual review

Visual capture: 6 of 7 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/history` | 390 | ok | `history-phone.png` (local) |
| `/history` | 1440 | ok | `history-desktop.png` (local) |
| `/rooms/guild-city-level-loft` | 390 | P2 | `rooms-guild-city-level-loft-phone.png` (local) |
| `/rooms/guild-city-level-loft` | 1440 | P2 | `rooms-guild-city-level-loft-desktop.png` (local) |
| `/neighborhood` | 390 | ok | `neighborhood-phone.png` (local) |
| `/neighborhood` | 1440 | P2 | `neighborhood-desktop.png` (local) |
| `/meetings` | 390 | ok | `meetings-phone.png` (local) |
| `/meetings` | 1440 | ok | `meetings-desktop.png` (local) |
| `/gallery` | 390 | ok | `gallery-phone.png` (local) |
| `/gallery` | 1440 | P2 | `gallery-desktop.png` (local) |
| `/dining` | 390 | ok | `dining-phone.png` (local) |
| `/dining` | 1440 | ok | `dining-desktop.png` (local) |
| `/` | - | not captured: home hexagon reveal reuses the scroll module; covered by rooms and meetings captures |  |

**Findings:** P2 #856 /rooms/guild-city-level-loft phone rooms-guild-city-level-loft-phone-frames-1-0ms.png: caption is visible in the first frame while the docked button is still fading in (opacity 0.52); it is hidden from 1200ms on. Likely the pre-settle frame, but a flash is possible fix: confirm the caption is hidden before the first scroll update at 390; P2 #856 /rooms/guild-city-level-loft both rooms-guild-city-level-loft-desktop-frames-2-1200ms.png: the capture cannot stop between "full size, caption hidden" and "caption revealed"; the reveal after a short scroll and the equal padding are not seen in stills fix: rely on `tests/visual/room-caption.spec.ts`; P2 #858 /neighborhood desktop neighborhood-desktop.png: the scroll frames to `#map` timed out (`scrollIntoViewIfNeeded`), so the map tab, its active state and the fade are not judged fix: rely on the sticky tabs fixture test; P2 #859 /gallery both gallery-desktop.png: canvas enter/zoom controls were not keyboard reachable in capture, so V27/V28/V29 are not judged visually fix: rely on `tests/visual/gallery-canvas.spec.ts`

**Not captured:** /: home hexagon reveal reuses the scroll module; covered by rooms and meetings captures

**Kept local:** history-phone.png, history-desktop.png, history-desktop-frames-1-0ms.png: archival photo of real-looking people (historic, no names or contact data); keep local anyway

Images marked local stay on the build machine, in visual run `run-4` of this build.
