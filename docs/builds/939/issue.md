# Spec: Guild final feedback round, 26 Dec (15 sheet rows, NEW-01 to SW-14)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/939
Snapshot: 2026-12-26 16:30

### Intent

One spec, two lanes. Three code tickets go through the build. Four Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 1440, 991, 800, 650 and 390. The last one releases the code and publishes staging once. Every item has its own acceptance line starting with its id; read that item's own notes, never the document as a whole.

Refs: docs/feedback/images/2026-12-26/refs.json

Live check: webflow

### Done-when

- #940: NEW-02: on a page with a hero photo, the nav fade starts 0.1s and the hero text 0.3s after the bundle runs, in the order photo, nav, text, at 390 and 1440 on /. The existing hero load order test passes unedited, and a new test fails on today's timings.
- #940: NEW-02: heroes with a video still wait for the video, or its time limit, before the nav and text.
- #940: SW-01: over a light section the logo, menu icon, day and night labels and "book now" are `#29310c`, at 390 and 1440 on /meetings; over photos and dark sections they stay cream. Contact, whose bar already uses the green, is unchanged.
- #940: SW-04: map places are filled `#906E58` with the army green ring, at 390 and 1440 on /neighborhood; the hotel's own pin and the selected place keep their colours.
- #940: Comments and reference docs that state the old values are updated.
- #941: SW-05: while the site footer is on screen neither round button is visible or clickable, at 390 and 1440 on /; scrolling back above the footer brings both back.
- #941: SW-05: the first-visit privacy banner is never hidden by this, and a settings window opened from a footer link stays visible.
- #941: SW-05: it works when either service loads late, or never loads, with no console error, no polling and no change to either service's own files.
- #941: A hidden button cannot take keyboard focus.
- #941: A browser test with stand-ins for both services fails on today's code.
- #942: NEW-05: an element marked `data-gallery-canvas-hint` inside the gallery fades out, and stays out for the visit to that page, after the first drag, photo click, zoom, or arrow key move.
- #942: NEW-05: the hint never blocks a drag or click beneath it, and with reduced motion it disappears without a fade.
- #942: NEW-05: on touch devices, where "tap to enter gallery" already shows, the hint does not show.
- #942: A gallery without the hint behaves exactly as today.
- #942: The marker is added to the module's DOM contract and the runtime modules reference. A browser test fails on today's code.

### Constraints

- HOME-03, DINE-01 and DINE-04 replace the 23 Dec decision (V55, #833) that these buttons open OpenTable in a new tab. Zuma, and Pool Lounge once its link arrives, still open a new tab.
- Links stay native, as in BK1: Webflow links and conditional visibility on "Settings - Show OpenTable Widget", no runtime link rewriting.
- NEW-02: the nav starts 0.1s and the text 0.3s after the bundle runs, down from 0.7s and 1.1s. The load order (photo, nav, text) and the video hero's own wait are unchanged.
- NEW-02: only The Guild's own bundle and the libraries it needs may be exempted from the consent blocker, using the method in Usercentrics' own documentation. Maps, OpenTable, analytics and every other outside service stay under consent. If no documented method exists, that part is not done and is reported.
- SW-01: navTheme's dark colour becomes the accent variable. The primitive variable itself is not changed; it is also a background colour.
- SW-05: reuse the footer selector the other floating buttons use. The privacy button lives in Usercentrics' shadow DOM and shares its host with the consent banner, so the host is hidden only when the round button is what it shows.
- NEW-05: the hint is a Webflow element so the Designer shows it; the gallery module only hides it.
- NEW-04: reuse the Legal and Corporate form component on /meetings rather than rebuild it.
- ST-01, ST-02: Stephen's own items, 26 Dec. Webflow's own visibility conditions replace the custom CSS from MM1 (23 Dec). The old plain text layouts field is deleted after its values are archived and copied.

- Test what a visitor sees, on the existing browser fixtures and factory tests, starting with a test that fails on today's code. Prior art: the hero load order, nav theme, gallery canvas and sticky button tests.
- The current hero load order test allows the new timings and is not edited.
- Known red on main, 26 Dec: 3 of 317 factory tests, all file-size limits on notes (root CLAUDE.md, area and service notes, webflow.md). No ticket is judged on them.
- OpenTable refuses automated browsers, so NEW-01 is checked in Stephen's Chrome.

### Entry points

_No response_

### Non-goals

- The Dine menu photo from Omar's Loom: Stephen watches it first.
- The site-wide image compress: after everything else.
- Pool Lounge booking: waiting on Omar's ResortPass link.
- Corporate copy (CL-07) and the tag manager IDs: waiting on the client.
- Any change to the feedback sheet: Stephen checks each fix first.

### Tickets

- #940 Hero text and menu bar sooner, army green menu bar, copper map places (NEW-02, SW-01, SW-04) (open)
- #941 Accessibility and privacy buttons leave at the footer (SW-05) (open)
- #942 Gallery drag hint goes after the first interaction (NEW-05) (open)

### Spec (as filed)

## Problem Statement

Omar's final feedback round on the Guild staging site leaves 15 sheet rows open: body text on The Lobby Bar and Garden Terrace turns into OpenTable's font, their booking buttons leave the site instead of going to the booking box, the menu bar and hero text appear too late, and ten smaller layout, colour and hint faults remain. He also asks whether every booking button and form is tagged for tracking. Every item, in his words with its live check and reading, is in `docs/feedback/round-2026-12-26.md`; images in `docs/feedback/images/2026-12-26/`.

## Solution

One spec, two lanes. Three code tickets go through the build. Four Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 1440, 991, 800, 650 and 390. The last one releases the code and publishes staging once. Every item has its own acceptance line starting with its id; read that item's own notes, never the document as a whole.

Refs: docs/feedback/images/2026-12-26/refs.json

Live check: webflow

## User Stories

1. As a visitor on The Lobby Bar or Garden Terrace, I want all page text in Gatch, so that the page looks like the rest of the site (NEW-01).
2. As a diner on the homepage or /dining, I want "book now" for The Lobby Bar and Garden Terrace to open that venue's page at the booking box (HOME-03).
3. As a diner on a venue page, I want "book now" to take me to the booking box on that page, and Zuma to open its own booking site in a new tab (DINE-01, DINE-04).
4. As a visitor, I want the menu bar and hero text soon after the photo (NEW-02).
5. As a visitor, I want the menu links centred between the logo and the bottom items (NEW-03).
6. As an event planner on /meetings, I want the same proposal section as Legal and Corporate (NEW-04).
7. As a visitor to the gallery, I want a hint that I can drag it, which goes once I have (NEW-05).
8. As a visitor, I want the logo and menu bar in army green over light sections (SW-01).
9. As a visitor, I want map places in copper (SW-04).
10. As a visitor, I want every footer link reachable, with no floating button over it (SW-05).
11. As a visitor, I want the "reserve a table" arrow as bright as its words (SW-06).
12. As a visitor on /history, I want the highlighted area clear of its orange circle (SW-13).
13. As a phone visitor, I want the Retail and hero paragraphs at one comfortable width (HOME-05).
14. As a reader on /guidelines, I want the step numbers slightly lower (GUIDE-01).
15. As Omar, I want to know every booking button and form carries its tracking label (SW-14).
16. As the hotel's editor, I want a venue's layout options as a simple list in the CMS (ST-01), and its terms note in its own field that shows only when filled (ST-02).
17. As the hotel's editor, I want "more around town" visible in the Designer whenever there are other items, and hidden only when there are none (ST-03).

## Implementation Decisions

- HOME-03, DINE-01 and DINE-04 replace the 23 Dec decision (V55, #833) that these buttons open OpenTable in a new tab. Zuma, and Pool Lounge once its link arrives, still open a new tab.
- Links stay native, as in BK1: Webflow links and conditional visibility on "Settings - Show OpenTable Widget", no runtime link rewriting.
- NEW-02: the nav starts 0.1s and the text 0.3s after the bundle runs, down from 0.7s and 1.1s. The load order (photo, nav, text) and the video hero's own wait are unchanged.
- NEW-02: only The Guild's own bundle and the libraries it needs may be exempted from the consent blocker, using the method in Usercentrics' own documentation. Maps, OpenTable, analytics and every other outside service stay under consent. If no documented method exists, that part is not done and is reported.
- SW-01: navTheme's dark colour becomes the accent variable. The primitive variable itself is not changed; it is also a background colour.
- SW-05: reuse the footer selector the other floating buttons use. The privacy button lives in Usercentrics' shadow DOM and shares its host with the consent banner, so the host is hidden only when the round button is what it shows.
- NEW-05: the hint is a Webflow element so the Designer shows it; the gallery module only hides it.
- NEW-04: reuse the Legal and Corporate form component on /meetings rather than rebuild it.
- ST-01, ST-02: Stephen's own items, 26 Dec. Webflow's own visibility conditions replace the custom CSS from MM1 (23 Dec). The old plain text layouts field is deleted after its values are archived and copied.

## Testing Decisions

- Test what a visitor sees, on the existing browser fixtures and factory tests, starting with a test that fails on today's code. Prior art: the hero load order, nav theme, gallery canvas and sticky button tests.
- The current hero load order test allows the new timings and is not edited.
- Known red on main, 26 Dec: 3 of 317 factory tests, all file-size limits on notes (root CLAUDE.md, area and service notes, webflow.md). No ticket is judged on them.
- OpenTable refuses automated browsers, so NEW-01 is checked in Stephen's Chrome.

## Out of Scope

- The Dine menu photo from Omar's Loom: Stephen watches it first.
- The site-wide image compress: after everything else.
- Pool Lounge booking: waiting on Omar's ResortPass link.
- Corporate copy (CL-07) and the tag manager IDs: waiting on the client.
- Any change to the feedback sheet: Stephen checks each fix first.

## Further Notes

At the end Stephen gets one list: page, what to look at, screenshot.

#### Ticket #940: Hero text and menu bar sooner, army green menu bar, copper map places (NEW-02, SW-01, SW-04)

## Parent

#939

## What to build

The menu bar and hero text appear sooner, the logo and menu bar are army green over light sections, and map places are copper. Read NEW-02, SW-01 and SW-04 in `docs/feedback/round-2026-12-26.md` first.

## Acceptance criteria

- [ ] NEW-02: on a page with a hero photo, the nav fade starts 0.1s and the hero text 0.3s after the bundle runs, in the order photo, nav, text, at 390 and 1440 on /. The existing hero load order test passes unedited, and a new test fails on today's timings.
- [ ] NEW-02: heroes with a video still wait for the video, or its time limit, before the nav and text.
- [ ] SW-01: over a light section the logo, menu icon, day and night labels and "book now" are `#29310c`, at 390 and 1440 on /meetings; over photos and dark sections they stay cream. Contact, whose bar already uses the green, is unchanged.
- [ ] SW-04: map places are filled `#906E58` with the army green ring, at 390 and 1440 on /neighborhood; the hotel's own pin and the selected place keep their colours.
- [ ] Comments and reference docs that state the old values are updated.

## Blocked by

None (can start immediately)

#### Ticket #941: Accessibility and privacy buttons leave at the footer (SW-05)

## Parent

#939

## What to build

The accessibility button and the round privacy button leave the screen when the footer arrives, so no footer link is covered, and return above it. Read SW-05 in `docs/feedback/round-2026-12-26.md` first.

## Acceptance criteria

- [ ] SW-05: while the site footer is on screen neither round button is visible or clickable, at 390 and 1440 on /; scrolling back above the footer brings both back.
- [ ] SW-05: the first-visit privacy banner is never hidden by this, and a settings window opened from a footer link stays visible.
- [ ] SW-05: it works when either service loads late, or never loads, with no console error, no polling and no change to either service's own files.
- [ ] A hidden button cannot take keyboard focus.
- [ ] A browser test with stand-ins for both services fails on today's code.

## Blocked by

None (can start immediately)

#### Ticket #942: Gallery drag hint goes after the first interaction (NEW-05)

## Parent

#939

## What to build

The gallery hides its "click / drag" hint after the visitor's first interaction. The hint itself is a Webflow element added in the release ticket. Read NEW-05 in `docs/feedback/round-2026-12-26.md` first.

## Acceptance criteria

- [ ] NEW-05: an element marked `data-gallery-canvas-hint` inside the gallery fades out, and stays out for the visit to that page, after the first drag, photo click, zoom, or arrow key move.
- [ ] NEW-05: the hint never blocks a drag or click beneath it, and with reduced motion it disappears without a fade.
- [ ] NEW-05: on touch devices, where "tap to enter gallery" already shows, the hint does not show.
- [ ] A gallery without the hint behaves exactly as today.
- [ ] The marker is added to the module's DOM contract and the runtime modules reference. A browser test fails on today's code.

## Blocked by

None (can start immediately)

