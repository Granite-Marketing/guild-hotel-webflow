head: 0412d1a220cba626e36d1580cb3987c96333cdb5
round: 2

## Actionable findings
- P2 #856 /rooms/guild-city-level-loft phone rooms-guild-city-level-loft-phone-frames-1-0ms.png: caption is visible in the first frame while the docked button is still fading in (opacity 0.52); it is hidden from 1200ms on. Likely the pre-settle frame, but a flash is possible fix: confirm the caption is hidden before the first scroll update at 390
- P2 #856 /rooms/guild-city-level-loft both rooms-guild-city-level-loft-desktop-frames-2-1200ms.png: the capture cannot stop between "full size, caption hidden" and "caption revealed"; the reveal after a short scroll and the equal padding are not seen in stills fix: rely on `tests/visual/room-caption.spec.ts`
- P2 #858 /neighborhood desktop neighborhood-desktop.png: the scroll frames to `#map` timed out (`scrollIntoViewIfNeeded`), so the map tab, its active state and the fade are not judged fix: rely on the sticky tabs fixture test
- P2 #859 /gallery both gallery-desktop.png: canvas enter/zoom controls were not keyboard reachable in capture, so V27/V28/V29 are not judged visually fix: rely on `tests/visual/gallery-canvas.spec.ts`

## Not captured
- /: home hexagon reveal reuses the scroll module; covered by rooms and meetings captures

## Kept local
- history-phone.png, history-desktop.png, history-desktop-frames-1-0ms.png: archival photo of real-looking people (historic, no names or contact data); keep local anyway

## References
- V6 v6-room-caption-raised.webp vs rooms-guild-city-level-loft-desktop-frames-1-4000ms.png: match (no raised caption; docked button clear of the photo at bottom)
- V6 v6-room-caption-scrolled.webp vs rooms-guild-city-level-loft-desktop-frames-1-0ms.png, rooms-guild-city-level-loft-desktop-frames-2-1200ms.png, rooms-guild-city-level-loft-phone-frames-1-0ms.png: partial (caption hidden when the photo is full size on desktop; reveal after scroll not seen, finding P2 #856)
- V9 v9-history-hero-load.webp vs history-desktop-frames-1-0ms.png, history-phone-frames-1-0ms.png: match (photo opacity 1 at 0ms, scale 1.07/1.09 settling to none by 2000ms, nav 0 then 1, h1 present)
- V15 v15-neighborhood-tabs-no-map.webp vs neighborhood-desktop.png: not judged (finding P2 #858)
- V16 v16-meetings-venue-tabs-too-wide.webp vs meetings-desktop.png, meetings-desktop-focus-1.png: match (compact "Garden Terrace" selector at 1440, focus ring visible)
- V27 v27-gallery-grouped-order.webp vs gallery-desktop.png: not judged (finding P2 #859)
- V28 v28-gallery-top-row-under-nav.webp vs gallery-desktop-frames-1-0ms.png: not judged (finding P2 #859)
- V28 v28-gallery-bottom-row-under-tabs.webp vs gallery-desktop-frames-1-800ms.png: not judged (finding P2 #859; the frame shows the intro hero, not the canvas)

## Files
- history-phone.png, history-phone-frames-1-0ms.png, history-phone-frames-1-400ms.png, history-phone-frames-1-1000ms.png, history-phone-frames-1-2000ms.png, history-desktop.png, history-desktop-frames-1-400ms.png, history-desktop-frames-1-1000ms.png, history-desktop-frames-1-2000ms.png: fine (overflow 0, no console errors)
- rooms-guild-city-level-loft-phone.png, rooms-guild-city-level-loft-phone-frames-1-1200ms.png, rooms-guild-city-level-loft-phone-frames-1-2500ms.png, rooms-guild-city-level-loft-phone-frames-1-4000ms.png, rooms-guild-city-level-loft-phone-frames-2-0ms.png, rooms-guild-city-level-loft-phone-frames-2-1200ms.png, rooms-guild-city-level-loft-phone-frames-2-2500ms.png, rooms-guild-city-level-loft-desktop.png, rooms-guild-city-level-loft-desktop-frames-1-1200ms.png, rooms-guild-city-level-loft-desktop-frames-1-2500ms.png, rooms-guild-city-level-loft-desktop-frames-2-0ms.png, rooms-guild-city-level-loft-desktop-frames-2-2500ms.png: fine (overflow 0, button docked and not covering the caption)
- neighborhood-phone.png: fine (overflow 0)
- meetings-phone.png, meetings-phone-focus-1.png, meetings-desktop.png: fine (compact selector, focus ring visible)
- dining-phone.png, dining-phone-focus-1.png: fine (compact selector on phone). dining-desktop.png: fine (full row kept; toggle correctly absent)
- gallery-phone.png, gallery-phone-frames-1-0ms.png, gallery-phone-frames-1-800ms.png, gallery-desktop-frames-1-0ms.png: not judged (see P2 #859)

## Verdict
ready
