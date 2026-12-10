head: 381264d915194a738b53643289335124b5a5b66a
round: 2

## Actionable findings
- P2 #749 /blog/holiday-parties-garden-terrace desktop blog-holiday-parties-garden-terrace-desktop-frames-2-1500ms.png the capture never puts the split photo under the bar, so "cream only across the photo width" is not shown; the header is dark over the cream gap and cream areas in every frame, which is the part the fix changes. fix: none for the build; rely on the fixture test or add a scroll offset to capture.
- P2 #750 /contact desktop contact-dark-desktop.png the dark scheme setting did not turn night mode on (page shows day colours; the site uses its own Day/Night toggle), so the line colour in night mode is not judged. fix: capture night by clicking the toggle.
- P2 #752 /rooms/guild-corner-loft-suite phone rooms-guild-corner-loft-suite-phone-frames-1-500ms.png measure selector [data-sticky-book], [data-sticky-cta] found nothing (found: false in every frame), so no numbers; visually the "Book your stay" button is docked at 500ms in Chromium. WebKit is not captured. fix: none; rely on the WebKit test.
- P3 #751 /packages/fly-in-unwind desktop packages-fly-in-unwind-desktop-focus-1.png the focused Book now link shows no distinct focus ring beyond the button itself (the burgundy button is visible at the bottom edge). fix: check the focus style on the Marriott link.
- P3 #750 /contact desktop contact-desktop-frames-1-0ms.png Instagram and Facebook underlines show at 0ms while the address block is not yet revealed; they belong to links whose text is visible, so no underline without text. fix: none.

## Not captured
- none (WebKit and night mode are not covered by this capture, see findings)

## Kept local
- contact-desktop.png: shows the real contact address, phone and email
- contact-phone.png: shows the real contact address, phone and email
- contact-dark-desktop.png: shows the real contact address, phone and email
- contact-desktop-frames-1-2000ms.png: shows the real contact address, phone and email

## References
- NV1 nv1-blog-split-nav-cream-on-cream.webp vs blog-holiday-parties-garden-terrace-desktop-frames-1-1500ms.png, blog-holiday-parties-garden-terrace-desktop-frames-2-1500ms.png: match (header dark on cream, no cream-on-cream; photo-under-header case not reached, finding P2 #749)
- NV1 nv1-expected-split-at-photo.png vs blog-holiday-parties-garden-terrace-desktop.png, blog-holiday-parties-garden-terrace-desktop-frames-1-1500ms.png, blog-holiday-parties-garden-terrace-desktop-frames-2-1500ms.png: match for the cream half (dark header); cream-over-photo not reproduced (finding P2 #749)
- NV1 nv1-safari-strip.webp vs blog-holiday-parties-garden-terrace-desktop-frames-2-1500ms.png: match (logo whole and dark, no vanishing strip)
- NV1 nv1-devtools-section-above-gap.webp vs blog-holiday-parties-garden-terrace-desktop.png: match (context only)
- NV1 nv1-devtools-section-below-gap.webp vs blog-holiday-parties-garden-terrace-desktop.png: match (context only)
- LA1 la1-contact-lines-visible-on-load.webp vs contact-desktop-frames-1-0ms.png, contact-desktop-frames-1-400ms.png, contact-desktop-frames-1-1000ms.png, contact-desktop-frames-1-2000ms.png, contact-phone-frames-1-0ms.png, contact-phone-frames-1-400ms.png, contact-phone-frames-1-1000ms.png, contact-phone-frames-1-2000ms.png: match (no underline without text under the address, phone and email lines; social links show text and line together)
- RM1 rm1-room-enlarge-section-chrome-393.webp vs rooms-guild-corner-loft-suite-phone-frames-1-500ms.png, rooms-guild-corner-loft-suite-phone-frames-1-0ms.png, rooms-guild-corner-loft-suite-phone-frames-1-1000ms.png: match in Chromium (button docked); WebKit not captured (finding P2 #752)
- PK1 pk1-package-book-now.webp vs packages-fly-in-unwind-desktop-focus-1.png, packages-fly-in-unwind-desktop.png: match (burgundy Book now present and focusable; new-tab target is covered by the fixture test)

## Verdict
ready
- blog-holiday-parties-garden-terrace-phone.png: fine
- blog-holiday-parties-garden-terrace-phone-frames-1-1500ms.png: fine (nav dark over cream, whole)
- blog-holiday-parties-garden-terrace-phone-frames-2-1500ms.png: fine (390 nav unchanged, dark)
- blog-holiday-parties-garden-terrace-desktop.png: fine
- blog-holiday-parties-garden-terrace-desktop-frames-1-1500ms.png: fine
- blog-holiday-parties-garden-terrace-desktop-frames-2-1500ms.png: fine
- blog-phone.png: fine
- blog-desktop.png: fine
- happenings-phone.png: fine
- happenings-desktop.png: fine
- wellness-events-phone.png: fine
- wellness-events-desktop.png: fine
- press-phone.png: fine
- press-phone-frames-1-0ms.png: fine
- press-phone-frames-1-400ms.png: fine
- press-phone-frames-1-1000ms.png: fine
- press-phone-frames-1-2000ms.png: fine
- press-desktop.png: fine
- press-desktop-frames-1-0ms.png: fine (hero photo, no stray underline)
- press-desktop-frames-1-400ms.png: fine
- press-desktop-frames-1-1000ms.png: fine
- press-desktop-frames-1-2000ms.png: fine
- history-phone.png: fine
- history-desktop.png: fine (long blank band after the landmark section, unchanged by this work; no before image to compare)
- contact-phone.png: fine
- contact-phone-frames-1-0ms.png: fine
- contact-phone-frames-1-400ms.png: fine
- contact-phone-frames-1-1000ms.png: fine
- contact-phone-frames-1-2000ms.png: fine
- contact-desktop.png: fine
- contact-desktop-frames-1-0ms.png: fine
- contact-desktop-frames-1-400ms.png: fine
- contact-desktop-frames-1-1000ms.png: fine
- contact-desktop-frames-1-2000ms.png: fine
- contact-dark-phone.png: not judged (night mode not on)
- contact-dark-desktop.png: not judged (night mode not on)
- guidelines-phone.png: fine
- guidelines-desktop.png: fine
- legal-corporate-corporate-phone.png: fine
- legal-corporate-corporate-desktop.png: fine
- legal-corporate-legal-phone.png: fine
- legal-corporate-legal-desktop.png: fine
- packages-fly-in-unwind-phone.png: fine
- packages-fly-in-unwind-phone-focus-1.png: fine
- packages-fly-in-unwind-desktop.png: fine
- packages-fly-in-unwind-desktop-focus-1.png: see P3
- packages-stay-for-breakfast-phone.png: fine
- packages-stay-for-breakfast-phone-focus-1.png: fine
- packages-stay-for-breakfast-desktop.png: fine
- packages-stay-for-breakfast-desktop-focus-1.png: fine
- packages-valet-stay-phone.png: fine
- packages-valet-stay-phone-focus-1.png: fine
- packages-valet-stay-desktop.png: fine
- packages-valet-stay-desktop-focus-1.png: fine
- rooms-guild-corner-loft-suite-phone.png: fine
- rooms-guild-corner-loft-suite-phone-frames-1-0ms.png: fine
- rooms-guild-corner-loft-suite-phone-frames-1-500ms.png: fine (button docked)
- rooms-guild-corner-loft-suite-phone-frames-1-1000ms.png: fine
- rooms-guild-corner-loft-suite-desktop.png: fine
- rooms-guild-corner-loft-suite-desktop-frames-1-0ms.png: fine
- rooms-guild-corner-loft-suite-desktop-frames-1-500ms.png: fine
- rooms-guild-corner-loft-suite-desktop-frames-1-1000ms.png: fine
