head: 423096f23aa5820e0b249080151e40b53e33abcf
round: 1

## Actionable findings
- P2 #859 /gallery phone+desktop gallery-phone.png, gallery-desktop.png: capture could not enter the canvas on staging; `[data-gallery-canvas-enter]` and `[data-gallery-canvas-zoom]` were reported not reachable by keyboard, so V27/V28/V29 are not judged visually (the page shows the normal grid with the zoom and tag bars) fix: confirm the canvas attributes exist on staging markup, or rely on the fixture tests in `tests/visual/gallery-canvas.spec.ts`
- P2 #856 /rooms/guild-city-level-loft phone rooms-guild-city-level-loft-phone-frames-1-0ms.png: at the first frame the caption is visible while the photo is nearly full; at 1200ms and later it is gone. Likely mid-load, but a visitor could see a flash of the caption fix: confirm the caption is hidden from first paint at 390
- P2 #858 /neighborhood neighborhood-desktop.png: the tab bar is tiny in the full-page shot and the map tab, its active state and the fade could not be judged from stills fix: rely on `tests/visual/sticky-tabs.spec.ts`, or add scroll frames with the real tab selector

## Not captured
- /: home hexagon reveal reuses the scroll module; covered by rooms and meetings captures

## Kept local
- none

## References
- V6 v6-room-caption-raised.webp vs rooms-guild-city-level-loft-desktop-frames-1-4000ms.png: match (docked button sits clear of the photo, no raised caption at full size)
- V6 v6-room-caption-scrolled.webp vs rooms-guild-city-level-loft-desktop-frames-1-1200ms.png, rooms-guild-city-level-loft-phone-frames-1-4000ms.png: match for "caption hidden when the photo first opens full size"; the reveal after a further scroll and the equal padding are not judged (capture cannot scroll past the pin; see fixture test `tests/visual/room-caption.spec.ts`)
- V9 v9-history-hero-load.webp vs history-desktop-frames-1-0ms.png, history-phone-frames-1-0ms.png: match (photo opacity 1 at 0ms, scale 1.065 at 0ms settling to none by 2000ms, nav opacity 0 then 1 by 2000ms)
- V15 v15-neighborhood-tabs-no-map.webp vs neighborhood-desktop.png: differs only in what stills can show; map tab not judged (finding P2 #858)
- V16 v16-meetings-venue-tabs-too-wide.webp vs meetings-desktop.png, meetings-desktop-focus-1.png: match (compact "Garden Terrace" selector at 1440, focus ring visible)
- V27 v27-gallery-grouped-order.webp vs gallery-desktop.png: not judged (finding P2 #859)
- V28 v28-gallery-top-row-under-nav.webp vs gallery-desktop-frames-1-0ms.png: not judged (finding P2 #859)
- V28 v28-gallery-bottom-row-under-tabs.webp vs gallery-desktop-frames-1-800ms.png: not judged (finding P2 #859)

## Files
- history-phone.png, history-desktop.png, history-desktop-frames-1-0ms.png, history-desktop-frames-1-400ms.png, history-desktop-frames-1-1000ms.png, history-desktop-frames-1-2000ms.png, history-phone-frames-1-0ms.png, history-phone-frames-1-400ms.png, history-phone-frames-1-1000ms.png, history-phone-frames-1-2000ms.png: fine (hero photo visible from 0ms in numbers; overflow 0; no console errors)
- rooms-guild-city-level-loft-phone.png, rooms-guild-city-level-loft-desktop.png, rooms-guild-city-level-loft-desktop-frames-1-0ms.png, rooms-guild-city-level-loft-desktop-frames-1-1200ms.png, rooms-guild-city-level-loft-desktop-frames-1-2500ms.png, rooms-guild-city-level-loft-desktop-frames-1-4000ms.png, rooms-guild-city-level-loft-phone-frames-1-1200ms.png, rooms-guild-city-level-loft-phone-frames-1-2500ms.png, rooms-guild-city-level-loft-phone-frames-1-4000ms.png, rooms-guild-city-level-loft-phone-frames-2-0ms.png, rooms-guild-city-level-loft-phone-frames-2-1200ms.png, rooms-guild-city-level-loft-phone-frames-2-2500ms.png, rooms-guild-city-level-loft-desktop-frames-2-0ms.png, rooms-guild-city-level-loft-desktop-frames-2-1200ms.png, rooms-guild-city-level-loft-desktop-frames-2-2500ms.png: fine (overflow 0; frames-2 show the page scrolled past the pin, not the reveal)
- neighborhood-phone.png: fine (overflow 0)
- meetings-phone.png, meetings-phone-focus-1.png: fine (compact selector, visible focus ring)
- dining-desktop.png: fine (full row kept; toggle correctly absent). dining-phone.png, dining-phone-focus-1.png: fine (compact selector, visible focus ring)
- gallery-phone.png, gallery-desktop.png, gallery-phone-frames-1-0ms.png, gallery-phone-frames-1-800ms.png, gallery-desktop-frames-1-0ms.png: not judged (see P2 #859)

## Verdict
ready
