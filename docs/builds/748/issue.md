# Spec: Guild feedback round, 10 Dec (FB1, NV1, LA1, CK1, CB1, MN1, RM1 to RM3, PK1)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/748
Snapshot: 2026-12-10 11:29

### Intent

One round, two lanes. Four code tickets (NV1, LA1, PK1, RM1) go through the build. Four Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole.

Refs: docs/feedback/images/2026-12-10/refs.json

Live check: webflow

### Done-when

- #749: NV1: at 1440 on /blog/holiday-parties-garden-terrace, scrolling slowly from the article into the split section, the nav is dark over the 54px gap and over the cream half, and cream only across the photo, matching the target image.
- #749: NV1: at 1440 on /blog, /happenings, /wellness-events and /press, the nav stays dark over the gap between the last sections.
- #749: NV1: at 1440 on /history, the nav over the landmark section is the same before and after the change.
- #749: NV1: at 390 on /blog/holiday-parties-garden-terrace, the nav is the same before and after the change.
- #749: A new fixture test with a margin between two light sections fails on today's code and passes after; one with a dark page background keeps the cream nav in the gap.
- #749: Existing nav theme tests stay green; no console errors on the pages above.
- #750: LA1: at 390 and 1440 on /contact, timed frames from first paint show no underline without its text.
- #750: LA1: at 390 and 1440 on /guidelines, /press, /legal-corporate/corporate and /legal-corporate/legal, the same holds when the text reveals on scroll.
- #750: LA1: after the reveal, hovering an underlined link still wipes the line out and draws it back; after a resize the line is full width; with reduced motion the line and text are both shown at once.
- #750: LA1: on /contact in night mode the line takes the text's colour.
- #750: A new fixture test with a masked paragraph holding an underlined link fails on today's code: line width 0 before the reveal, full width after.
- #750: Existing line mask and underline tests stay green; no console errors on the five pages.
- #751: PK1: at 390 and 1440 on /packages/fly-in-unwind, /packages/stay-for-breakfast and /packages/valet-stay, the burgundy Book now link has a new-tab target and opens that package's Marriott offer.
- #751: PK1: the header Book now on the same pages still opens the booking menu in the page.
- #751: A new fixture test covers a Marriott offer link (new tab) and an ordinary link (unchanged), and fails on today's code.
- #751: Existing directions link tests stay green.
- #752: RM1: in WebKit at 393 on /rooms/guild-corner-loft-suite, before and after captures through the enlarge section are saved; before shows the button gone, after shows it docked at every step, as in the target image.
- #752: RM1: in Chromium at 393 and 1440 the button behaves as today, and still hides at the booking CTA and footer.
- #752: RM1: the ticket lists which other pages pair the docked button with an enlarging section, each checked in WebKit.
- #752: A test that runs in WebKit fails on today's code and passes after. If the test setup needs a WebKit project, the default test run does not change for anyone without WebKit installed.
- #752: Existing sticky button tests stay green.

### Constraints

- NV1: the nav theme module counts the page background wherever no section covers the bar, so a light page in a gap gives the dark nav. One shared fix; the spacing stays as it is; no per-page work.
- LA1: the line mask reveal module draws each split line's underline span in from zero width, starting 0.2s after that line's words. The underline hover module is unchanged. A scratch build proved this on all five affected pages.
- PK1: the existing "open in a new tab" helper also covers links to Marriott offers. The Button component stays linked (Stephen offered unlinking or a data attribute; neither is needed).
- RM1: cause unknown. It is reproduced in Playwright's WebKit, headless, before any fix. The iOS Simulator is not used (Stephen: "I don't have enough RAM to run this iOS simulator"). If WebKit does not show the fault, the ticket reports what was tried instead of shipping a guess.
- FB1: a new Button variant "Burgundy Small Wide": burgundy fill, cream label, no outline at rest, today's label size and 12.125rem minimum width. No border is the client's settled decision, also over burgundy sections. The existing burgundy variant keeps its border.
- CK1: the checkbox stays a checkbox input with the same name, drawn as a square-cornered switch in its own full-width row under the two dates. Look approved by Stephen 10 Dec (mockups in the references). The client asked for this question in their 9 Dec forms email.
- CB1: one shared change on the consent group: a left-aligned column, 12px apart, at every width.
- MN1: the open menu fills exactly one screen. Text and gaps scale with the small viewport height; under 500px tall the links go to three columns of four. This replaces the 18 Nov decision that the phone menu scrolls; scrolling stays only as a fallback for enlarged text. The footer keeps address, Instagram and email; phone, Facebook, TikTok and the divider go (Stephen: "Yes, drop them"). The email stays outreach@oramhotels.com (Stephen, 9 Dec), not the design's info@.
- RM2, RM3: new CMS fields on Rooms, in three groups named after their sections. Field display names may change; existing slugs do not. Today's photos are carried into the new fields, so the site looks the same until the client changes one.

- Test what a visitor sees through the page's DOM on the existing browser fixtures, never internals. Each code fix starts with a test that fails on today's code.
- NV1 extends the nav theme spec; LA1 the line mask spec; PK1 the directions link spec; RM1 the sticky button spec, run in WebKit.
- Webflow tickets are checked live on staging at 390 and 1440 (and 991, 800, 650 where desktop layout changes) against the item's notes and images.

### Entry points

_No response_

### Non-goals

- The press card lines: all 22 are live on staging since 10 Dec.
- The rooms quiz: checked 10 Dec, all 100 answer sets match the client's table. The old room tags stay unused.
- Questions for the client: whether the three rooms' night photos (Guild Double, Guild Loft Suite, Two Bedroom Loft Suite) belong in the new day slot; whether their separate accessibility paragraph should replace the repeated lower text on room pages; per-room photos for both split sections.
- Fixed text noticed on the room template: the placeholder text under "discover other rooms", its headings, back link, map, hero button and FAQ heading.
- A night version of the smaller second photo in the split section: the component has none.

### Tickets

- #749 Header stays readable in the gaps between sections (NV1) (open)
- #750 Underlines arrive with their text, everywhere (LA1) (open)
- #751 Package Book now opens in a new tab (PK1) (open)
- #752 Book your stay stays visible over the enlarging photo in Safari (RM1) (open)

### Spec (as filed)

## Problem Statement

Stephen's review of the last round and the client's final feedback leave ten open asks on the Guild site: a cream floating Book button, a header that vanishes in gaps between sections, underlines that show before their text, a checkbox jammed against the date line, consent checkboxes nearly touching, an open menu that gets cut off on small screens, a docked room button that disappears in Safari, room photos the client cannot edit, and package buttons that leave the site. Every item, in Stephen's and the client's words, is in `docs/feedback/round-2026-12-10.md`, with images in `docs/feedback/images/2026-12-10/`.

## Solution

One round, two lanes. Four code tickets (NV1, LA1, PK1, RM1) go through the build. Four Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole.

Refs: docs/feedback/images/2026-12-10/refs.json

Live check: webflow

## User Stories

1. As a phone visitor on the home page, I want a burgundy floating Book button, so that it stands out and matches the brand.
2. As a visitor scrolling a blog post, I want the header to stay readable between sections, so that I can always find the menu and Book now.
3. As a visitor opening Contact Us, I want each underline to arrive with its text, so that the page does not look broken while it loads.
4. As a visitor scrolling a form or Legal & Corporate page, I want the same, so that reveals look deliberate everywhere.
5. As someone planning a photoshoot, I want "Dates are flexible" as its own row with a switch, so that I can see and answer it easily.
6. As the hotel, I want that answer to keep arriving in the form email, so that nothing is lost.
7. As someone filling in a contact form, I want the two consent checkboxes one per line, so that I tick the right one at any screen width.
8. As a phone visitor, I want the whole menu on one screen, so that I never have to scroll it or lose the contact details.
9. As a laptop visitor with a short window, I want the same, so that the menu footer is never cut off.
10. As a visitor, I want the menu footer to show only the address, Instagram and email, so that it is calm and every link works.
11. As an iPhone visitor on a room page, I want Book your stay to stay visible while the photo enlarges, so that I can book at any point.
12. As the client, I want a day photo slot for the full-width room photo, so that it can differ from the hero.
13. As the client, I want the photos in both split sections of a room page in the CMS, grouped by section, so that I can change them per room and know where each one shows.
14. As the client, I want night slots for the first split section, so that it can change at night as designed.
15. As a visitor booking a package, I want Marriott to open in a new tab, so that I keep the package page.

## Implementation Decisions

- NV1: the nav theme module counts the page background wherever no section covers the bar, so a light page in a gap gives the dark nav. One shared fix; the spacing stays as it is; no per-page work.
- LA1: the line mask reveal module draws each split line's underline span in from zero width, starting 0.2s after that line's words. The underline hover module is unchanged. A scratch build proved this on all five affected pages.
- PK1: the existing "open in a new tab" helper also covers links to Marriott offers. The Button component stays linked (Stephen offered unlinking or a data attribute; neither is needed).
- RM1: cause unknown. It is reproduced in Playwright's WebKit, headless, before any fix. The iOS Simulator is not used (Stephen: "I don't have enough RAM to run this iOS simulator"). If WebKit does not show the fault, the ticket reports what was tried instead of shipping a guess.
- FB1: a new Button variant "Burgundy Small Wide": burgundy fill, cream label, no outline at rest, today's label size and 12.125rem minimum width. No border is the client's settled decision, also over burgundy sections. The existing burgundy variant keeps its border.
- CK1: the checkbox stays a checkbox input with the same name, drawn as a square-cornered switch in its own full-width row under the two dates. Look approved by Stephen 10 Dec (mockups in the references). The client asked for this question in their 9 Dec forms email.
- CB1: one shared change on the consent group: a left-aligned column, 12px apart, at every width.
- MN1: the open menu fills exactly one screen. Text and gaps scale with the small viewport height; under 500px tall the links go to three columns of four. This replaces the 18 Nov decision that the phone menu scrolls; scrolling stays only as a fallback for enlarged text. The footer keeps address, Instagram and email; phone, Facebook, TikTok and the divider go (Stephen: "Yes, drop them"). The email stays outreach@oramhotels.com (Stephen, 9 Dec), not the design's info@.
- RM2, RM3: new CMS fields on Rooms, in three groups named after their sections. Field display names may change; existing slugs do not. Today's photos are carried into the new fields, so the site looks the same until the client changes one.

## Testing Decisions

- Test what a visitor sees through the page's DOM on the existing browser fixtures, never internals. Each code fix starts with a test that fails on today's code.
- NV1 extends the nav theme spec; LA1 the line mask spec; PK1 the directions link spec; RM1 the sticky button spec, run in WebKit.
- Webflow tickets are checked live on staging at 390 and 1440 (and 991, 800, 650 where desktop layout changes) against the item's notes and images.

## Out of Scope

- The press card lines: all 22 are live on staging since 10 Dec.
- The rooms quiz: checked 10 Dec, all 100 answer sets match the client's table. The old room tags stay unused.
- Questions for the client: whether the three rooms' night photos (Guild Double, Guild Loft Suite, Two Bedroom Loft Suite) belong in the new day slot; whether their separate accessibility paragraph should replace the repeated lower text on room pages; per-room photos for both split sections.
- Fixed text noticed on the room template: the placeholder text under "discover other rooms", its headings, back link, map, hero button and FAQ heading.
- A night version of the smaller second photo in the split section: the component has none.

## Further Notes

- The reference rows for FB1, CK1, CB1, MN1, RM2 and RM3 belong to the Designer lane and the round check; no code ticket needs them.
- The code lane reaches staging through a normal release after merge; the live check runs after that release.

#### Ticket #749: Header stays readable in the gaps between sections (NV1)

## Parent

#748

## What to build

Read NV1 in `docs/feedback/round-2026-12-10.md` first. In a gap between two sections the nav finds no light area and turns cream over the cream page, so it vanishes. Where no section covers the bar, the page background decides. Photos, forced themes, pinned sections and the Dark header variant behave as today.

## Acceptance criteria

- [ ] NV1: at 1440 on /blog/holiday-parties-garden-terrace, scrolling slowly from the article into the split section, the nav is dark over the 54px gap and over the cream half, and cream only across the photo, matching the target image.
- [ ] NV1: at 1440 on /blog, /happenings, /wellness-events and /press, the nav stays dark over the gap between the last sections.
- [ ] NV1: at 1440 on /history, the nav over the landmark section is the same before and after the change.
- [ ] NV1: at 390 on /blog/holiday-parties-garden-terrace, the nav is the same before and after the change.
- [ ] A new fixture test with a margin between two light sections fails on today's code and passes after; one with a dark page background keeps the cream nav in the gap.
- [ ] Existing nav theme tests stay green; no console errors on the pages above.

## Blocked by

None (can start immediately)

#### Ticket #750: Underlines arrive with their text, everywhere (LA1)

## Parent

#748

## What to build

Read LA1 in `docs/feedback/round-2026-12-10.md` first. In text revealed line by line, only the words move; the underline of a link sits on a span that does not, so the line shows first. Each line's underline draws in from zero width, starting 0.2s after its words. This covers every page through the shared module.

## Acceptance criteria

- [ ] LA1: at 390 and 1440 on /contact, timed frames from first paint show no underline without its text.
- [ ] LA1: at 390 and 1440 on /guidelines, /press, /legal-corporate/corporate and /legal-corporate/legal, the same holds when the text reveals on scroll.
- [ ] LA1: after the reveal, hovering an underlined link still wipes the line out and draws it back; after a resize the line is full width; with reduced motion the line and text are both shown at once.
- [ ] LA1: on /contact in night mode the line takes the text's colour.
- [ ] A new fixture test with a masked paragraph holding an underlined link fails on today's code: line width 0 before the reveal, full width after.
- [ ] Existing line mask and underline tests stay green; no console errors on the five pages.

## Blocked by

None (can start immediately)

#### Ticket #751: Package Book now opens in a new tab (PK1)

## Parent

#748

## What to build

Read PK1 in `docs/feedback/round-2026-12-10.md` first. The burgundy Book now button on a package page opens its Marriott offer in a new tab, by extending the helper that already does this for Directions links. The Button component stays linked, and packages added later get it too.

## Acceptance criteria

- [ ] PK1: at 390 and 1440 on /packages/fly-in-unwind, /packages/stay-for-breakfast and /packages/valet-stay, the burgundy Book now link has a new-tab target and opens that package's Marriott offer.
- [ ] PK1: the header Book now on the same pages still opens the booking menu in the page.
- [ ] A new fixture test covers a Marriott offer link (new tab) and an ordinary link (unchanged), and fails on today's code.
- [ ] Existing directions link tests stay green.

## Blocked by

None (can start immediately)

#### Ticket #752: Book your stay stays visible over the enlarging photo in Safari (RM1)

## Parent

#748

## What to build

Read RM1 in `docs/feedback/round-2026-12-10.md` first. On room pages the docked button disappears in Safari while the full-width photo enlarges; Chrome is fine. Cause unknown. Install Playwright's WebKit if it is missing, run headless, reproduce it on the live page, find the cause, then fix it at its shared source. Never start the iOS Simulator. If WebKit does not show the fault, say so with the captures and stop this ticket rather than shipping a guess. A fix that turns out to belong in a Webflow style is written up in the ticket for the Designer lane, not worked around in code.

## Acceptance criteria

- [ ] RM1: in WebKit at 393 on /rooms/guild-corner-loft-suite, before and after captures through the enlarge section are saved; before shows the button gone, after shows it docked at every step, as in the target image.
- [ ] RM1: in Chromium at 393 and 1440 the button behaves as today, and still hides at the booking CTA and footer.
- [ ] RM1: the ticket lists which other pages pair the docked button with an enlarging section, each checked in WebKit.
- [ ] A test that runs in WebKit fails on today's code and passes after. If the test setup needs a WebKit project, the default test run does not change for anyone without WebKit installed.
- [ ] Existing sticky button tests stay green.

## Blocked by

None (can start immediately)

