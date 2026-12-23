head: 2e83e0bf5119bae57d71e52a0eee87fbff991ffe
round: 1

## Actionable findings
- P3 #841 /rooms phone rooms-phone-focus-1.png focused "Just me" option fills cream and its label disappears (cream on cream); staging style, not in this diff. fix: give the focus state a visible label colour in the Designer.

## Not captured
- Capture ran against the live staging site (https://the-guild-hotel-c34e71.webflow.io), which does not carry this branch's code. The rooms quiz result state (5+ guests, Two Bedroom Loft Suite, no room block line), the anchor arrival at 390 and 1440, and the removed unlinked-booking CSS cannot be judged from these shots. Those Done-when lines rest on the headless tests in tests/visual (rooms-quiz, anchor-arrival), not on this review.
- /rooms `[data-rooms-quiz-back]` and `[data-rooms-quiz-restart]`: not reachable by keyboard on the initial page; they only exist in the result state, which was not shown. Not judged.

## Kept local
- none

## Verdict
ready

- rooms-phone.png: fine (quiz step 1 shows four options, no overflow)
- rooms-desktop.png: fine
- rooms-phone-focus-1.png: see P3 above
- rooms-desktop-focus-1.png: fine, visible focus ring, label visible
- home-phone.png: fine
- home-desktop.png: fine
- home-phone-focus-1.png: fine, ring on menu button
- home-desktop-focus-1.png: fine, ring on menu button
- dining-phone.png: fine (large empty gap below the Zuma image is staging layout, unrelated to this diff)
- dining-desktop.png: fine (same gap)
- All six pages: overflow_px 0, no console errors.
