# Review response, fix round (round 2 findings)

All three listed findings were applied. One deviation in how:

- P2 #3 (four-side padding): applied, but not as the literal `topGap == paddingTop` / `rightGap == paddingRight`. The caption sits in the bottom-left corner of a full-bleed content box, so its distance to the top and right edges is the free space (714px at 390, 784px at 1440), never the padding. The test now checks that all four computed paddings while the button is docked equal the section's own padding before the clearance source is added (the "normal padding"), keeps the bottom and left gap checks, and checks the caption stays inside the top and right padding.
- P2 #2 (reduced motion): dropping `!reduce` alone has no visible effect, because the line mask does nothing under reduced motion and the caption is always shown. The fix also hides and shows the single caption at once (autoAlpha) under reduced motion. New reduced-motion test passes at 390 and 1440.
