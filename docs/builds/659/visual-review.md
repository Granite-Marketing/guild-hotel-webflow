head: 47fde2bacdde6642b25aef3471bb38a864646759
round: 1

## Actionable findings
- none

## Not captured
- none (but note: capture ran against the staging site, which serves the already released script bundle, not this diff. The board shots show the pre-change or released behaviour and cannot prove the Done-when; the new visual tests are the evidence for it. Widths 800 and the filter cases are not covered by capture, which shoots only 390 and 1440.)

## Kept local
- none

## Verdict
ready

- arts-desktop.png: fine. Board last row holds five photos, no lone photo, no overflow.
- arts-phone.png: fine. Board rows hold two or more photos at 390, overflow 0; the board is still short enough that the last row visible holds a pair, with the filter bar overlaying it.
- gallery-desktop.png: fine. Last row holds four photos (partly under the filter bar), rows look flush, overflow 0.
- gallery-phone.png: fine. Last visible row holds two photos, overflow 0, no console errors.
