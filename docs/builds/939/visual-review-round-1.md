head: ba4e4d5030c86eb8b73fb57ac22121a4f64b484b
round: 1

## Actionable findings
- P2 #1 / phone,desktop src/utils/footerFloatingButtons.ts SW-05 not judged: the accessibility and privacy services are blocked in capture, so neither button exists (`found: false`); their absence is not proof they leave at the footer fix: after release, check staging at 390 and 1440 with both services loaded (footer, scroll back up, first-visit banner, settings window)
- P2 #2 /neighborhood phone,desktop src/utils/map.ts:47 SW-04 not judged: Google Maps is blocked, so only the static stand-in map shows (copper dots, no ring); the changed live pins never drew fix: after release, check the live map at 390 and 1440 for copper fill, army green ring, and unchanged hotel and selected pins
- P2 #3 /gallery phone,desktop src/utils/galleryCanvas.ts:200 NEW-05 behaviour not judged: staging has no `data-gallery-canvas-hint` element yet, so no hint fades or stays away fix: after the release ticket adds the element, check drag, click, zoom, arrow keys and reduced motion on staging, and that touch shows no hint

## Not captured
- none

## Kept local
- none

## References
- SW-01 sw01-nav-on-cream-1440.webp vs meetings-desktop-frames-1-1500ms.png, meetings-desktop-frames-1-2500ms.png: match (logo, menu icon, day/night, "book now" are army green over cream; the live form is blocked, so the frame is a different cream section)
- SW-01 sw01-nav-on-cream-390.webp vs meetings-phone-frames-1-1500ms.png, meetings-phone-frames-1-2500ms.png: match (logo, menu icon, "book now" are army green over cream)
- SW-04 sw04-map-pins-1440.webp vs neighborhood-desktop-frames-1-2000ms.png, neighborhood-desktop-frames-1-4000ms.png: differs (finding #2; not comparable, the live map did not load)
- SW-05 sw05-footer-widgets-1440.webp vs home-desktop-frames-2-1500ms.png, home-desktop-frames-2-3500ms.png: differs (finding #1; no buttons on screen only because their services are blocked, so not a pass)
- SW-05 sw05-footer-widgets-390.webp vs home-phone-frames-2-1500ms.png, home-phone-frames-2-3500ms.png: differs (finding #1; same reason)
- NEW-05 new05-gallery-1440.webp vs gallery-desktop-frames-1-2000ms.png: judged by newer words: the hint is a Webflow element added in the release ticket, this build only hides it (still no hint today, finding #3)

## Verdict
ready: no P0 or P1 seen; SW-01 and the NEW-02 load order show correctly, while SW-04, SW-05 and NEW-05 could not be judged from screenshots and need a staging check after release.

NEW-02 is judged from the pixels: the photo is there first, then the nav, then the hero text, at both widths. The measured wrappers report the same opacity in every frame because the animation is on other elements, and stills cannot confirm the exact 0.1s and 0.3s. No video hero was captured. No console errors, no horizontal overflow.

Not caused by this diff, seen in capture: blank areas in full-page shots (scroll reveals not triggered), blocked map and form embeds, and the see-through nav crossing body text mid-scroll on phones.

- home-desktop.png: fine
- home-phone.png: fine
- home-desktop-frames-1-0ms.png: fine (photo first, nav barely starting)
- home-desktop-frames-1-400ms.png: fine (nav in, headline starting)
- home-desktop-frames-1-1000ms.png: fine
- home-desktop-frames-1-2000ms.png: fine
- home-phone-frames-1-0ms.png: fine (photo only)
- home-phone-frames-1-400ms.png: fine (nav fading in, no text yet)
- home-phone-frames-1-1000ms.png: fine (text revealing)
- home-phone-frames-1-2000ms.png: fine
- home-desktop-frames-2-1500ms.png: finding #1
- home-desktop-frames-2-3500ms.png: finding #1
- home-phone-frames-2-1500ms.png: finding #1
- home-phone-frames-2-3500ms.png: finding #1
- meetings-desktop.png: fine
- meetings-phone.png: fine
- meetings-desktop-frames-1-1500ms.png: fine (logo splits green and cream at the photo edge)
- meetings-desktop-frames-1-2500ms.png: fine
- meetings-desktop-frames-2-1500ms.png: fine (cream nav over the photo, as it should be)
- meetings-desktop-frames-2-2500ms.png: fine
- meetings-phone-frames-1-1500ms.png: fine (green over cream)
- meetings-phone-frames-1-2500ms.png: fine
- meetings-phone-frames-2-1500ms.png: fine (cream nav over the photo)
- meetings-phone-frames-2-2500ms.png: fine
- neighborhood-desktop.png: finding #2
- neighborhood-phone.png: finding #2
- neighborhood-desktop-frames-1-2000ms.png: finding #2
- neighborhood-desktop-frames-1-4000ms.png: finding #2
- neighborhood-phone-frames-1-2000ms.png: finding #2
- neighborhood-phone-frames-1-4000ms.png: finding #2
- gallery-desktop.png: fine
- gallery-phone.png: fine
- gallery-desktop-frames-1-2000ms.png: finding #3 (gallery otherwise as today)
- gallery-phone-frames-1-2000ms.png: fine
- contact-desktop.png: fine (green nav unchanged)
- contact-phone.png: fine (green nav unchanged)
