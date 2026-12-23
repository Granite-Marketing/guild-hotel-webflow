head: 2e83e0bf5119bae57d71e52a0eee87fbff991ffe
round: 1

## Actionable findings
- P2 #841 /rooms phone rooms-phone-focus-1.png focused quiz option "Just me" shows no visible label (cream fill, light text) fix: give the focused state a readable text colour; the same option reads fine on desktop and this styling is not in the diff, so file it as a residual

## Not captured
- /rooms quiz result step (5+ guests, Two Bedroom Loft Suite with only "back to the quiz" and "see all rooms"): the capture stays on step 1, so back/restart were not reachable by keyboard; not judged here (covered by the rooms-quiz test)
- /rooms #843 anchor arrival timing and nav clearance: not observable in a static capture; covered by the anchor-arrival test

## Kept local
- none

## Verdict
ready

Screenshots (all overflow 0, no console errors):
- rooms-phone.png: fine (page full-height; quiz start step shown, no room-block line visible)
- rooms-desktop.png: fine
- rooms-phone-focus-1.png: see finding (P2)
- rooms-desktop-focus-1.png: fine, clear blue focus ring
- home-phone.png: fine
- home-desktop.png: fine (page tail repeats the hero, a long-page capture artefact)
- home-phone-focus-1.png: fine, menu button has a visible ring
- home-desktop-focus-1.png: fine
- dining-phone.png: fine apart from blank bands from scroll reveals not firing in a full-page capture, not a code change
- dining-desktop.png: fine, same blank band note
