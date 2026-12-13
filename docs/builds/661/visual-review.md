head: f7bd0e6d7a1aaae4cda2f9a7bc4ca5e5a4ccbe11
round: 2

## Actionable findings
- P2 #661 /gallery desktop gallery-desktop-focus-2.png: the zoom plus button shows no visible focus ring when focused (the reset button in gallery-desktop-focus-1.png does); phone shows the same in gallery-phone-focus-2.png. Not touched by this diff (only packRows changed) fix: give the zoom buttons the same focus outline as the label button.
- P3 #661 /gallery desktop gallery-desktop.png: the intro script heading reads "through a curator's ey" (last letter clipped). Outside this diff, live staging copy/clip fix: widen the heading box or add padding.

## Not captured
- none

## Kept local
- none

## Verdict
ready

- gallery-desktop.png: fine, board overview fits the width, no stranded wide row, no overflow (see P3 for heading)
- gallery-phone.png: fine, no overflow, board stacked, zoom and filter bar visible
- arts-desktop.png: fine, arts board fits, filter bar and zoom visible
- arts-phone.png: fine, no overflow
- gallery-desktop-focus-1.png: fine, focus ring visible on the zoom label
- gallery-desktop-focus-2.png: see P2 (no ring); board zoomed in as expected
- gallery-phone-focus-1.png: fine, ring visible
- gallery-phone-focus-2.png: see P2
- Console errors: none on any shot. Caveat: capture runs against staging, so it shows the module only if staging serves this build's bundle; the packRows change is covered by the node test.
