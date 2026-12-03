head: adcbc67877c412c211c037b11dfadc1a04b1c915
round: 1

## Actionable findings
- P2 #D5 /meetings desktop meetings-desktop.png hex button corners not judged zoomed: the capture is full-page only (about 1:4 scale) and no zoom shot exists, so the clean-angle claim for every variant (hero Discover more, Submit your request, /, /dining, /history, /packages) is unverified here. fix: have the validator or a follow-up zoom-crop the buttons at 1440 and 390.
- P2 #D6 /history phone and desktop history-*-frames-1-*.png in the capture browser the video never plays (hero stays grey, img and video opacity 0 through 5000ms), then at 8000ms the video element is gone and the photo shows at opacity 1. The still photo never flashes early and the zoom runs (scale 1.11 to 1.00 over about 1.5s), but the video dissolve itself was not observed. fix: confirm on staging with a playable video; consider whether the grey hero for 5s+ on a failed video is wanted.
- P2 #D7 /arts and /gallery arts-*.png gallery-*.png no item with data-video-src is on the captured pages, so video-in-place, pop-up and lightbox playback are not judged. fix: validate with a seeded item.
- P2 #D2 /arts phone arts-phone-focus-1.png open and close of the filter menu without picking was not captured as timed frames, so flicker is not judged. fix: add a click-open, click-close frame sequence.
- P2 #D1 /rooms/guild-double only one room page was captured with frames (the Done-when asks for two other room pages too). fix: capture two more room slugs.
- P2 #D8 / desktop venues and Image Trio Text desktop auto-advance (3s, pause on hover) not measured; trio is excluded by the answered escalation, venues were not captured. fix: measure the venues swiper at 1440.

## Not captured
- none (all 10 routes captured at both widths; /rooms/guild-twin dropped from the spec as unverified slug)

## Kept local
- none

## References
- D1 d1-live-guild-double.webp vs rooms-guild-double-desktop-frames-1-0ms.png, rooms-guild-double-desktop-frames-1-400ms.png, rooms-guild-double-desktop-frames-1-1000ms.png: match (rows go from opacity 0.16 to 0.81 to 1, rows and dividers staggered, same at 390)
- D1 d1-amenities-list.png vs rooms-guild-double-desktop-frames-1-2000ms.png: match (three numbered rows with dividers, same look when settled)
- D5 d5-bug-meetings-discover-more-zoom.webp vs meetings-desktop.png, meetings-phone.png: not judged at zoom (finding D5)
- D5 d5-good-submit-your-request-zoom.webp vs meetings-desktop.png: not judged at zoom (finding D5)
- D6 d6-live-history-video.webp vs history-desktop-frames-1-0ms.png, history-desktop-frames-1-2500ms.png, history-desktop-frames-1-8000ms.png, history-phone-frames-1-800ms.png, history-phone-frames-1-8000ms.png: no photo flash and the zoom runs, dissolve not observed (finding D6)
- D8 d8-home-offers-slider.webp vs home-desktop-frames-2-0ms.png, home-desktop-frames-2-3500ms.png, home-phone-frames-2-3500ms.png: match (active slide offset steps -1440, -2880, -4320 at 3.5s, 7s, 10.5s on desktop and -390, -780, -1170 on phone)
- D9 d9-newsletter-mobile.webp vs home-phone-frames-1-400ms.png, home-phone-frames-1-0ms.png: match (label and input opacity rise steadily 0.22, 0.77, 1 with no transform and no position change; same on /dining/dining-lobbybar and /history)

## Other screenshots
- home-phone.png, home-desktop.png, home-phone-focus-1.png, home-desktop-focus-1.png (email field focus visible), home-phone-frames-1-0ms.png, home-phone-frames-1-1000ms.png, home-phone-frames-1-2000ms.png, home-phone-frames-2-0ms.png, home-phone-frames-2-7000ms.png, home-phone-frames-2-10500ms.png, home-desktop-frames-1-0ms.png, home-desktop-frames-1-400ms.png, home-desktop-frames-1-1000ms.png, home-desktop-frames-1-2000ms.png, home-desktop-frames-2-7000ms.png, home-desktop-frames-2-10500ms.png: fine (no overflow, no console errors; slider intro shows a grey strip at its right edge at 0ms, part of the reveal)
- rooms-guild-double-phone.png, rooms-guild-double-desktop.png, rooms-guild-double-phone-frames-1-0ms.png, rooms-guild-double-phone-frames-1-400ms.png, rooms-guild-double-phone-frames-1-1000ms.png, rooms-guild-double-phone-frames-1-2000ms.png, rooms-guild-double-desktop-frames-1-0ms.png: fine
- dining-phone.png, dining-desktop.png, dining-dining-lobbybar-phone.png, dining-dining-lobbybar-desktop.png, dining-dining-lobbybar-phone-frames-1-0ms.png, dining-dining-lobbybar-phone-frames-1-400ms.png, dining-dining-lobbybar-phone-frames-1-1000ms.png, dining-dining-lobbybar-phone-frames-1-2000ms.png, dining-dining-lobbybar-desktop-frames-1-0ms.png, dining-dining-lobbybar-desktop-frames-1-400ms.png, dining-dining-lobbybar-desktop-frames-1-1000ms.png, dining-dining-lobbybar-desktop-frames-1-2000ms.png: fine (newsletter field fades 0.07 to 0.77 to 1, no jump)
- history-phone.png, history-desktop.png, history-phone-frames-1-0ms.png, history-phone-frames-1-300ms.png, history-phone-frames-1-1500ms.png, history-phone-frames-1-2500ms.png, history-phone-frames-1-5000ms.png, history-desktop-frames-1-300ms.png, history-desktop-frames-1-800ms.png, history-desktop-frames-1-1500ms.png, history-desktop-frames-1-5000ms.png, history-phone-frames-2-0ms.png, history-phone-frames-2-400ms.png, history-phone-frames-2-1000ms.png, history-phone-frames-2-2000ms.png, history-desktop-frames-2-0ms.png, history-desktop-frames-2-400ms.png, history-desktop-frames-2-1000ms.png, history-desktop-frames-2-2000ms.png: fine (grey, no photo; see D6 finding)
- meetings-phone.png, meetings-desktop.png: fine at page scale; the submit input is reported not reachable by keyboard in both widths (the form is deferred work, not judged)
- packages-phone.png, packages-desktop.png, rooms-phone.png, rooms-desktop.png, gallery-phone.png, gallery-desktop.png, arts-desktop.png: fine, no overflow or console errors (arts-desktop has large empty canvas gaps, unchanged by this build as far as seen); arts filter toggle correctly hidden on desktop
- arts-phone.png: fine; arts-phone-focus-1.png: fine (visible blue focus ring on the filter bar)

## Verdict
ready
