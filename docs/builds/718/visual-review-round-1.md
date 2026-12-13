head: 04fbd3bd380f53f39fcc18360216215a093f286d
round: 1

## Actionable findings
- none

## Not captured
- /tests/visual/fixtures/sticky-cta.html: test fixture, not served by the staging site the capture runs against (HTTP 404). The diff is test-only plus a constant extraction (RESERVE_PHONE_SHOW_AFTER = 120, same value as before), so the live pages are visually unchanged.

## Kept local
- none

## Verdict
ready
- home-phone.png: fine (full page, no overflow, 0 console errors; the sticky button is not judged here as the hero button there is the Book button and the page is a full-page shot)
- home-desktop.png: fine (full page, no overflow)
- home-phone-focus-1.png: fine (hero Book button reached by keyboard, visible outline, not clipped)
- home-desktop-focus-1.png: fine (hero Book Your Stay button reached by keyboard, visible outline)
