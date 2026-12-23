head: 2e83e0bf5119bae57d71e52a0eee87fbff991ffe
round: 1

## Actionable findings
- P0 #830 all docs/builds/830/issue.md Reference images broken: the issue's Refs line names docs/feedback/images/2026-12-23/refs.json, but no Done-when line starts with a refs.json item id (N1, N2, MM1 and so on), so no reference image could be compared. fix: start each Done-when criterion that has a reference image with its id (for example `N1:`), or drop the Refs line if none of the three code tickets use an image.
- P2 #841 /rooms phone rooms-phone-focus-1.png focused first quiz option shows a cream box with no visible label ("Just me" is missing while the other three options read fine). Desktop focus shows the label. Not in this diff's code, likely cream-on-cream focus colours at 390. fix: check the focus text colour of the quiz option at 390.

## Not captured
- /rooms quiz result state (5+ guests, Two Bedroom Loft Suite with only "back to the quiz" and "see all rooms"): the capture only shows step 1 on live staging; the back and restart controls are hidden until a result shows, so the keyboard cannot reach them (capture.json "not reachable by keyboard"). Not judged here; the fixture test covers it.
- Anchor arrival (#843) timing at 390 and 1440: not visible in a static screenshot, covered by tests/visual/anchor-arrival.spec.ts.
- BK1 booking buttons on dining item pages: not captured; staging still has the old Designer setup, so unlinked-booking CSS removal cannot be judged until the Designer ticket is live.

## Kept local
- none

## Verdict
fix-first

- rooms-phone.png: fine, quiz step 1 shown, no overflow, no console errors
- rooms-desktop.png: fine, no overflow, no console errors
- rooms-desktop-focus-1.png: fine, visible blue focus ring on "Just me"
- rooms-phone-focus-1.png: see P2 finding, ring visible
- home-phone.png: fine
- home-desktop.png: fine
- home-phone-focus-1.png: fine, ring on the menu button
- home-desktop-focus-1.png: fine, ring on the menu button
- dining-phone.png: fine, no overflow (blank cream band under the Zuma card is a scroll reveal in a full-page shot)
- dining-desktop.png: fine, same blank band, no overflow
