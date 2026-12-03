head: 873a8c87c033c76927333c492adefc6b218d0ee5
round: 2

## Actionable findings
- P2 #535 /meetings desktop meetings-desktop.png D5 corner shape cannot be judged: the capture is a full page at 1440 wide with no zoomed shot of any hexagon button, so clean even corners are not confirmed on /meetings, /, /dining, /history or /packages. fix: add zoomed focus or crop shots of each button variant to the next capture.
- P2 #535 /meetings phone+desktop meetings-phone.png capture could not reach input[type=submit] with the keyboard (outcome "not reachable by keyboard" at both widths). fix: confirm the Submit your request input is in tab order (or that the selector matched a hidden Webflow submit) and give it a visible focus ring.
- P3 #536 /history phone+desktop history-desktop-frames-1-800ms.png headless frames show a flat grey screen from 0 to about 5s while the hero text is already visible; the video stays at opacity 0, then at 8s the video element is gone and the still photo shows at opacity 1 (headless Chromium likely cannot play the video). The still photo never showed before the video, but the video zoom and dissolve was not observed playing. fix: re-check in a real browser with a playable video.
- P3 #533 /history desktop history-desktop-frames-2-0ms.png newsletter scroll_to did not move the page (input at y 22152, opacity 0 in every frame), so D9 at 1440 on /history is not shown; the 390 requirement is met.

## Not captured
- none

## Kept local
- none

## References
- D1 d1-live-guild-double.webp vs rooms-guild-double-desktop-frames-1-0ms.png, rooms-guild-double-desktop-frames-1-400ms.png, rooms-guild-double-desktop-frames-1-1000ms.png, rooms-guild-double-desktop-frames-1-2000ms.png: match (list items go 0.12, 0.81, 1, 1 in opacity; the rows and dividers are visible at 1000ms)
- D1 d1-amenities-list.png vs rooms-guild-double-desktop.png, rooms-guild-double-phone.png, rooms-guild-double-phone-frames-1-0ms.png, rooms-guild-double-phone-frames-1-400ms.png, rooms-guild-double-phone-frames-1-1000ms.png, rooms-guild-double-phone-frames-1-2000ms.png: match (same numbered rows and dividers; phone fades 0.08, 0.79, 1, 1). Only /rooms/guild-double was captured; the other two room pages in the Done-when were not.
- D5 d5-bug-meetings-discover-more-zoom.webp vs meetings-desktop.png, meetings-phone.png: differs (finding P2 #535, not judgeable at zoom)
- D5 d5-good-submit-your-request-zoom.webp vs meetings-desktop.png, meetings-phone.png: differs (finding P2 #535, not judgeable at zoom)
- D6 d6-live-history-video.webp vs history-desktop.png, history-phone.png, history-desktop-frames-1-0ms.png, history-desktop-frames-1-300ms.png, history-desktop-frames-1-800ms.png, history-desktop-frames-1-1500ms.png, history-desktop-frames-1-2500ms.png, history-desktop-frames-1-5000ms.png, history-desktop-frames-1-8000ms.png, history-phone-frames-1-0ms.png, history-phone-frames-1-300ms.png, history-phone-frames-1-800ms.png, history-phone-frames-1-1500ms.png, history-phone-frames-1-2500ms.png, history-phone-frames-1-5000ms.png, history-phone-frames-1-8000ms.png: match in part (media scale runs 1.107 down to 1 over about 2s, and the still is at opacity 0 the whole time; the dissolve-in of a playing video is not observable headless, finding P3 #536)
- D8 d8-home-offers-slider.webp vs home-desktop.png, home-phone.png, home-desktop-frames-2-0ms.png, home-desktop-frames-2-3500ms.png, home-desktop-frames-2-7000ms.png, home-desktop-frames-2-10500ms.png, home-phone-frames-2-0ms.png, home-phone-frames-2-3500ms.png, home-phone-frames-2-7000ms.png, home-phone-frames-2-10500ms.png: match (the active slide moves by one width every 3s at both sizes; the counter reads 04 / 05 at 10.5s)
- D9 d9-newsletter-mobile.webp vs home-phone-frames-1-0ms.png, home-phone-frames-1-400ms.png, home-phone-frames-1-1000ms.png, home-phone-frames-1-2000ms.png, history-phone-frames-2-0ms.png, history-phone-frames-2-400ms.png, history-phone-frames-2-1000ms.png, history-phone-frames-2-2000ms.png, dining-dining-lobbybar-phone-frames-1-0ms.png, dining-dining-lobbybar-phone-frames-1-400ms.png, dining-dining-lobbybar-phone-frames-1-1000ms.png, dining-dining-lobbybar-phone-frames-1-2000ms.png: match (steady monotonic fade 0.02, 0.79, 1, 1 with x and y fixed, no jump)

## Verdict
ready
- home-desktop.png: fine
- home-phone.png: fine
- home-desktop-focus-1.png: fine (newsletter input focused)
- home-phone-focus-1.png: fine
- home-desktop-frames-1-0ms.png, home-desktop-frames-1-400ms.png, home-desktop-frames-1-1000ms.png, home-desktop-frames-1-2000ms.png: fine (newsletter fade, no offset)
- history-desktop-frames-2-0ms.png, history-desktop-frames-2-400ms.png, history-desktop-frames-2-1000ms.png, history-desktop-frames-2-2000ms.png: not judged (page not scrolled, see P3)
- dining-phone.png: fine
- dining-desktop.png: fine
- dining-dining-lobbybar-desktop.png: fine
- dining-dining-lobbybar-desktop-frames-1-0ms.png, dining-dining-lobbybar-desktop-frames-1-400ms.png, dining-dining-lobbybar-desktop-frames-1-1000ms.png, dining-dining-lobbybar-desktop-frames-1-2000ms.png: fine
- packages-phone.png: fine
- packages-desktop.png: fine
- arts-phone.png: fine
- arts-desktop.png: fine
- arts-phone-focus-1.png: fine (filter bar shows a focus ring)
- gallery-phone.png: fine
- gallery-desktop.png: fine
- rooms-phone.png: fine
- rooms-desktop.png: fine
- meetings-phone.png: fine
- No console errors, overflow_px 0 on every page. Round 2 changed only the Offers wrap-around (slideNext); the 10.5s frames show continued advance with no error. The capture ran against the staging site, so it shows what staging serves.
- dining-dining-lobbybar-phone.png: fine (full page at 390, no overflow or cut-off text)
