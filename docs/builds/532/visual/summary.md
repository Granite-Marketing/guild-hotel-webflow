## Visual review

Visual capture: 10 of 10 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | ok | `home-phone.png` (local) |
| `/` | 1440 | ok | `home-desktop.png` (local) |
| `/rooms/guild-double` | 390 | ok | `rooms-guild-double-phone.png` (local) |
| `/rooms/guild-double` | 1440 | ok | `rooms-guild-double-desktop.png` (local) |
| `/dining` | 390 | ok | `dining-phone.png` (local) |
| `/dining` | 1440 | ok | `dining-desktop.png` (local) |
| `/dining/dining-lobbybar` | 390 | ok | `dining-dining-lobbybar-phone.png` (local) |
| `/dining/dining-lobbybar` | 1440 | ok | `dining-dining-lobbybar-desktop.png` (local) |
| `/history` | 390 | P3 | `history-phone.png` (local) |
| `/history` | 1440 | P2, P3, P3 | `history-desktop.png` (local) |
| `/meetings` | 390 | P2 | `meetings-phone.png` (local) |
| `/meetings` | 1440 | P2, P2 | `meetings-desktop.png` (local) |
| `/packages` | 390 | ok | `packages-phone.png` (local) |
| `/packages` | 1440 | ok | `packages-desktop.png` (local) |
| `/arts` | 390 | ok | `arts-phone.png` (local) |
| `/arts` | 1440 | ok | `arts-desktop.png` (local) |
| `/gallery` | 390 | ok | `gallery-phone.png` (local) |
| `/gallery` | 1440 | ok | `gallery-desktop.png` (local) |
| `/rooms` | 390 | ok | `rooms-phone.png` (local) |
| `/rooms` | 1440 | ok | `rooms-desktop.png` (local) |

**Findings:** P2 #535 /meetings desktop meetings-desktop.png D5 corner shape cannot be judged: the capture is a full page at 1440 wide with no zoomed shot of any hexagon button, so clean even corners are not confirmed on /meetings, /, /dining, /history or /packages. fix: add zoomed focus or crop shots of each button variant to the next capture.; P2 #535 /meetings phone+desktop meetings-phone.png capture could not reach input[type=submit] with the keyboard (outcome "not reachable by keyboard" at both widths). fix: confirm the Submit your request input is in tab order (or that the selector matched a hidden Webflow submit) and give it a visible focus ring.; P3 #536 /history phone+desktop history-desktop-frames-1-800ms.png headless frames show a flat grey screen from 0 to about 5s while the hero text is already visible; the video stays at opacity 0, then at 8s the video element is gone and the still photo shows at opacity 1 (headless Chromium likely cannot play the video). The still photo never showed before the video, but the video zoom and dissolve was not observed playing. fix: re-check in a real browser with a playable video.; P3 #533 /history desktop history-desktop-frames-2-0ms.png newsletter scroll_to did not move the page (input at y 22152, opacity 0 in every frame), so D9 at 1440 on /history is not shown; the 390 requirement is met.

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-5` of this build.
