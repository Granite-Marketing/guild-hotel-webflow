## Summary
Closes #532
Closes #533
Closes #534
Closes #535
Closes #536
Closes #537
Closes #538

Fixes the 2 Dec client feedback round: room amenity rows and the newsletter fade in cleanly (D1, D9), the /arts filter menu no longer flickers (D2), hexagon buttons draw even corners at any zoom (D5), the /history video hero no longer flashes the photo (D6), the offers, venues and image sliders auto-advance every 3s with pause rules (D8), and /arts and /gallery items can play a video (D7). On desktop the three-photo strip stays a scroll stack, per your answer.

## Go through with Stephen before merge
1. Room amenity rows fade through a code selector on the list class (Designer cannot tag rich-text children). Fine?
2. The Cloudflare check box in the newsletter form no longer takes up space, so a challenge shows just under the form. Fine, or keep space for it?
3. Button outlines round to whole screen pixels (about 1px at any zoom). Right?
4. On a video hero the nav waits for the video fade (max 1.5s); the hero text does not. Should the text wait too?
5. If the hero video has not played after 6s the photo comes back. Is 6s right?
6. On /gallery a video item also plays in its grid tile. Or photo in the tile, video only in the lightbox?

## Known residuals
- P2 autoAdvance.ts:108: mouse press released outside a slider leaves auto-play paused.
- P2 mediaVideo.ts:57: refused autoplay can leave the video hero empty up to 6s.
- P2 runtime-modules.md:1300: module notes out of date.
- P2: no zoomed hexagon-button shots; Submit input not reached by keyboard in capture.
- Nine P3 items, all staged in https://github.com/Granite-Marketing/guild-hotel-webflow/issues/558 for Stephen to decide on.

## Follow-ups filed
https://github.com/Granite-Marketing/guild-hotel-webflow/issues/558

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

## How it was validated
178 of 178 factory tests pass, build check passes, all 13 held-out checks pass; new tests fail on the base commit.

## Post-deploy monitoring
After merge, check the /history video hero and the /gallery lightbox video on staging, and watch the console for errors on pages with sliders.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
