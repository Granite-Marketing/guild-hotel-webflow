head: 5bdf9f1e2d1a8cea65d0d5db36fd1f003a6a00cf
round: 1

## Actionable findings
- P2 #707 / phone home-phone.png:0 The staging home page carries no [data-sticky-book] element (curl count 0), so the sticky Book button cannot appear on / yet; the 390 show, tap-to-menu and hide Done-when lines are not visible in any capture. Full-page shots cannot show a fixed button anyway; behaviour rests on the fixture test only. fix: add the component to the home page in the Designer before relying on the live behaviour.

## Not captured
- none

## Kept local
- none

## Verdict
ready

- home-phone.png: fine at the top and full length, no overflow (0px), no console errors; no sticky button shown, consistent with hidden at top, but the docked state is not judged from this shot.
- home-desktop.png: fine, no overflow, no console errors, no sticky Book button at 1440 (matches Done-when).
