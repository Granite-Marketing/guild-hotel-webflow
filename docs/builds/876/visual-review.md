head: 7be039d8413675720c94a8462a6de077f3248dd7
round: 1

## Actionable findings
- P3 #877 /rooms /offers /dining/zuma desktop capture.json The capture ran against the live staging site, not this branch's bundle (the module is not released), so it shows live behaviour, not the diff. fix: after release, re-check the four pages at 1440 and 390 (the Done-when live line); the Garden Terrace page was not in the reference list and was not captured.

## Not captured
- none (Garden Terrace page (V61) is outside the reference list and was not in the spec)

## Kept local
- none

## References
- V37 v37-rooms-intro-orphan.webp vs rooms-desktop.png, rooms-phone.png: match (intro ends "and luxe details.", no single-word last line; judged from a downscaled full-page shot)
- V37 v54-offers-hero-orphan.webp vs offers-desktop.png, offers-phone.png: match (hero intro ends "in one booking.", no lone word; phone hero text is cropped by the page's own hero, not by this change)
- V37 v56-zuma-group-dining-orphan.webp vs dining-zuma-desktop.png, dining-zuma-phone.png: match (group dining text ends "up to 200 guests.")

## Verdict
- rooms-desktop.png: fine
- rooms-phone.png: fine
- offers-desktop.png: fine
- offers-phone.png: fine
- dining-zuma-desktop.png: fine
- dining-zuma-phone.png: fine
All overflow_px 0, no console errors.

ready
