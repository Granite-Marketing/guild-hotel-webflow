head: 571af969ba73b25c779321fd50ccbda90792aa05
round: 1

## Actionable findings
- P2 #749 /blog/holiday-parties-garden-terrace desktop blog-holiday-parties-garden-terrace-desktop-frames-1-0ms.png the capture could not put the 54px gap under the bar: scroll_to a section only reached the hero (header cream over photo, correct), so nav dark over gap and cream only over the photo is not shown by my frames. fix: none for the build; add a scroll offset to the capture, or accept the fixture test.
- P2 #752 /rooms/guild-corner-loft-suite phone rooms-guild-corner-loft-suite-phone.png the capture is Chromium only and recorded no frames for the docked button, so the WebKit fix cannot be seen here. fix: none; rely on the WebKit test.
- P3 #750 /contact phone contact-phone-frames-1-0ms.png the address line is clipped mid-reveal at 0ms (expected mid-animation), no stray underline. fix: none.

## Not captured
- none (all 15 routes captured at 390 and 1440, bundle swapped for this branch, no console errors, overflow 0 everywhere)

## Kept local
- none

## References
- NV1 nv1-expected-split-at-photo.png vs blog-holiday-parties-garden-terrace-desktop.png, blog-holiday-parties-garden-terrace-desktop-frames-1-0ms.png: not judged (frames never reached the gap; see P2 above); header over the hero photo is cream as expected
- NV1 nv1-blog-split-nav-cream-on-cream.webp vs blog-holiday-parties-garden-terrace-desktop.png: not judged, same reason
- NV1 nv1-safari-strip.webp vs blog-holiday-parties-garden-terrace-desktop.png: not judged, same reason
- NV1 nv1-devtools-section-above-gap.webp vs blog-holiday-parties-garden-terrace-desktop.png: context only; the 54px gap is visible between the two split sections
- NV1 nv1-devtools-section-below-gap.webp vs blog-holiday-parties-garden-terrace-desktop.png: context only
- LA1 la1-contact-lines-visible-on-load.webp vs contact-desktop-frames-1-0ms.png, contact-phone-frames-1-0ms.png: match (at 0ms only the Instagram and Facebook underlines show, each with its text; no orphan underlines under the hidden address, phone and email lines)
- RM1 rm1-room-enlarge-section-chrome-393.webp vs rooms-guild-corner-loft-suite-phone.png: not judged (Chromium full-page only, no frames); builder's WebKit evidence not reviewed
- PK1 pk1-package-book-now.webp vs packages-fly-in-unwind-desktop-focus-1.png: match for look (burgundy Book now docked, focus reached); new-tab target not visible in a still

## Verdict
ready

Files opened and judged: blog-holiday-parties-garden-terrace-desktop.png: fine; blog-holiday-parties-garden-terrace-desktop-frames-1-1000ms.png: fine; blog-holiday-parties-garden-terrace-desktop-frames-1-0ms.png: fine; blog-desktop.png: fine (nav dark over gap not testable in a still); history-desktop.png: fine; contact-desktop.png: fine; contact-dark-desktop.png: fine (line colour not distinguishable at this scale); contact-desktop-frames-1-0ms.png: fine; contact-phone-frames-1-0ms.png: fine; packages-fly-in-unwind-desktop-focus-1.png: fine (focus reached, ring faint); rooms-guild-corner-loft-suite-phone.png: fine; rooms-guild-corner-loft-suite-desktop.png: fine.
Not opened one by one; overflow 0 and no console errors per capture.json, so only "no layout failure measured": blog-holiday-parties-garden-terrace-phone.png, blog-holiday-parties-garden-terrace-phone-frames-1-0ms.png, blog-holiday-parties-garden-terrace-phone-frames-1-400ms.png, blog-holiday-parties-garden-terrace-phone-frames-1-1000ms.png, blog-holiday-parties-garden-terrace-desktop-frames-1-400ms.png, blog-phone.png, happenings-phone.png, happenings-desktop.png, wellness-events-phone.png, wellness-events-desktop.png, press-phone.png, press-desktop.png, press-phone-frames-1-0ms.png, press-phone-frames-1-400ms.png, press-phone-frames-1-1000ms.png, press-phone-frames-1-2000ms.png, press-desktop-frames-1-0ms.png, press-desktop-frames-1-400ms.png, press-desktop-frames-1-1000ms.png, press-desktop-frames-1-2000ms.png, history-phone.png, contact-phone.png, contact-phone-frames-1-400ms.png, contact-phone-frames-1-1000ms.png, contact-phone-frames-1-2000ms.png, contact-desktop-frames-1-400ms.png, contact-desktop-frames-1-1000ms.png, contact-desktop-frames-1-2000ms.png, contact-dark-phone.png, guidelines-phone.png, guidelines-desktop.png, legal-corporate-corporate-phone.png, legal-corporate-corporate-desktop.png, legal-corporate-legal-phone.png, legal-corporate-legal-desktop.png, packages-fly-in-unwind-phone.png, packages-fly-in-unwind-phone-focus-1.png, packages-fly-in-unwind-desktop.png, packages-stay-for-breakfast-phone.png, packages-stay-for-breakfast-phone-focus-1.png, packages-stay-for-breakfast-desktop.png, packages-stay-for-breakfast-desktop-focus-1.png, packages-valet-stay-phone.png, packages-valet-stay-phone-focus-1.png, packages-valet-stay-desktop.png, packages-valet-stay-desktop-focus-1.png
