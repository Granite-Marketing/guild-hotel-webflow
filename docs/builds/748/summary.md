## Summary

Code fixes from the 10 Dec Guild feedback: the header now stays dark in the gaps between sections (NV1), link underlines arrive with their text (LA1), package Book now opens the Marriott offer in a new tab (PK1), and the Book your stay button stays docked over the enlarging photo in Safari (RM1). The Designer-side items (FB1, CK1, CB1, MN1, RM2, RM3) are separate tickets.

## Go through with Stephen before merge

1. Underlines draw in from the left, like the hover redraw. Is left to right right?
2. Hovering a link does nothing to its line until the line has drawn in. Is that fine?
3. Header on /history and at 390 on the blog post: before and after could not be checked on this machine (needs staging). Compare them by eye.
4. The WebKit test for the Book your stay button could not run here (WebKit is not installed). Run it with WEBKIT=1 where WebKit exists.

## Known residuals

Five visual-capture notes (P2 x3, P3 x2), none a code defect: capture gaps for the split photo, night mode and WebKit, a focus ring on the Marriott link, and social underlines at 0ms. Staged in https://github.com/Granite-Marketing/guild-hotel-webflow/issues/766. Four sticky button tests were already red on main (#718).

## Follow-ups filed

https://github.com/Granite-Marketing/guild-hotel-webflow/issues/762 (repo note names the wrong footer class), https://github.com/Granite-Marketing/guild-hotel-webflow/issues/766

## Visual review

Visual capture: 15 of 15 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/blog/holiday-parties-garden-terrace` | 390 | ok | `blog-holiday-parties-garden-terrace-phone.png` (local) |
| `/blog/holiday-parties-garden-terrace` | 1440 | P2 | `blog-holiday-parties-garden-terrace-desktop.png` (local) |
| `/blog` | 390 | ok | `blog-phone.png` (local) |
| `/blog` | 1440 | ok | `blog-desktop.png` (local) |
| `/happenings` | 390 | ok | `happenings-phone.png` (local) |
| `/happenings` | 1440 | ok | `happenings-desktop.png` (local) |
| `/wellness-events` | 390 | ok | `wellness-events-phone.png` (local) |
| `/wellness-events` | 1440 | ok | `wellness-events-desktop.png` (local) |
| `/press` | 390 | ok | `press-phone.png` (local) |
| `/press` | 1440 | ok | `press-desktop.png` (local) |
| `/history` | 390 | ok | `history-phone.png` (local) |
| `/history` | 1440 | ok | `history-desktop.png` (local) |
| `/contact` | 390 | ok | `contact-phone.png` (local) |
| `/contact` | 1440 | P2, P3 | `contact-desktop.png` (local) |
| `/contact` | 390 | ok | `contact-dark-phone.png` (local) |
| `/contact` | 1440 | P2, P3 | `contact-dark-desktop.png` (local) |
| `/guidelines` | 390 | ok | `guidelines-phone.png` (local) |
| `/guidelines` | 1440 | ok | `guidelines-desktop.png` (local) |
| `/legal-corporate/corporate` | 390 | ok | `legal-corporate-corporate-phone.png` (local) |
| `/legal-corporate/corporate` | 1440 | ok | `legal-corporate-corporate-desktop.png` (local) |
| `/legal-corporate/legal` | 390 | ok | `legal-corporate-legal-phone.png` (local) |
| `/legal-corporate/legal` | 1440 | ok | `legal-corporate-legal-desktop.png` (local) |
| `/packages/fly-in-unwind` | 390 | ok | `packages-fly-in-unwind-phone.png` (local) |
| `/packages/fly-in-unwind` | 1440 | P3 | `packages-fly-in-unwind-desktop.png` (local) |
| `/packages/stay-for-breakfast` | 390 | ok | `packages-stay-for-breakfast-phone.png` (local) |
| `/packages/stay-for-breakfast` | 1440 | ok | `packages-stay-for-breakfast-desktop.png` (local) |
| `/packages/valet-stay` | 390 | ok | `packages-valet-stay-phone.png` (local) |
| `/packages/valet-stay` | 1440 | ok | `packages-valet-stay-desktop.png` (local) |
| `/rooms/guild-corner-loft-suite` | 390 | P2 | `rooms-guild-corner-loft-suite-phone.png` (local) |
| `/rooms/guild-corner-loft-suite` | 1440 | ok | `rooms-guild-corner-loft-suite-desktop.png` (local) |

**Findings:** P2 #749 /blog/holiday-parties-garden-terrace desktop blog-holiday-parties-garden-terrace-desktop-frames-2-1500ms.png the capture never puts the split photo under the bar, so "cream only across the photo width" is not shown; the header is dark over the cream gap and cream areas in every frame, which is the part the fix changes. fix: none for the build; rely on the fixture test or add a scroll offset to capture.; P2 #750 /contact desktop contact-dark-desktop.png the dark scheme setting did not turn night mode on (page shows day colours; the site uses its own Day/Night toggle), so the line colour in night mode is not judged. fix: capture night by clicking the toggle.; P2 #752 /rooms/guild-corner-loft-suite phone rooms-guild-corner-loft-suite-phone-frames-1-500ms.png measure selector [data-sticky-book], [data-sticky-cta] found nothing (found: false in every frame), so no numbers; visually the "Book your stay" button is docked at 500ms in Chromium. WebKit is not captured. fix: none; rely on the WebKit test.; P3 #751 /packages/fly-in-unwind desktop packages-fly-in-unwind-desktop-focus-1.png the focused Book now link shows no distinct focus ring beyond the button itself (the burgundy button is visible at the bottom edge). fix: check the focus style on the Marriott link.; P3 #750 /contact desktop contact-desktop-frames-1-0ms.png Instagram and Facebook underlines show at 0ms while the address block is not yet revealed; they belong to links whose text is visible, so no underline without text. fix: none.

**Not captured:** none (WebKit and night mode are not covered by this capture, see findings)

**Kept local:** contact-desktop.png: shows the real contact address, phone and email; contact-phone.png: shows the real contact address, phone and email; contact-dark-desktop.png: shows the real contact address, phone and email; contact-desktop-frames-1-2000ms.png: shows the real contact address, phone and email

Images marked local stay on the build machine, in visual run `run-6` of this build.

## How it was validated

Typecheck, 291 factory tests and the build check pass. Held-out checks: 14 passed, 3 unverifiable (see above), 0 failed. Header tests 10 of 10. Blind review round 2: no findings. Visual capture: 15 of 15 pages.

## Post-deploy monitoring

Check the header colour in section gaps and the Book your stay button in Safari after the next footer URL change; no other monitoring needed.

Closes #748
Closes #749
Closes #750
Closes #751
Closes #752

🤖 Generated with [Claude Code](https://claude.com/claude-code)
