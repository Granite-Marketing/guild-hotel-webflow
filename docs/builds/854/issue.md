# Spec: Guild feedback round 2, 23 Dec, general items (V1 to V29)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/854
Snapshot: 2026-12-23 21:50

### Intent

One spec, two lanes. Six code tickets go through the build. Seven Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 (plus 991, 800 and 650 where desktop layout changes). Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole. Priority: tier 1 first, then 2, 3, 4.

Order rule (Stephen, 23 Dec): this spec's Designer tickets start only after spec #830's Designer work (#831 to #840) is finished and live. The code tickets build now.

Refs: docs/feedback/images/2026-12-23b/refs.json

Live check: webflow

### Done-when

- #855: V9: on a hero page fixture at 390 and 1440, the hero photo's opacity is 1 at the first paint (before the bundle runs) and stays 1; it starts at scale 1.12 and settles to 1 over the same 1.8s and curve as today.
- #855: V9: the nav still fades in after the photo starts and the hero heading still reveals after it, with today's delays.
- #855: V9: video heroes with a poster are unchanged (poster from the first paint, photo hidden); the failsafe still brings the photo to scale 1 if the bundle never runs.
- #855: Approved pinned test changes: `tests/visual/hero-image-scale.spec.ts` (the photo dissolves in test), `tests/visual/hero-on-load.spec.ts` (opacity 0 before the bundle), `tests/factory/hero-load-order.test.mjs` (hero photo opacity and failsafe opacity assertions) now assert opacity 1 throughout; the nav and video hero assertions stay.
- #855: The runtime notes' on-load hero order line says the photo no longer fades (V9 overrides N33 for the photo).
- #855: `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).
- #856: V6: the floating bar clearance source no longer adds the 3.25rem lift while a floating button is docked; the phone toolbar allowance and the /history rule stay as they are.
- #856: V6: on a room page fixture at 390 and 1440, the caption is not visible when the photo first opens full size and reveals (line mask, as today) after a short further scroll, matching the target image's motion; once shown it is not covered by the docked floating button.
- #856: V6: the caption's top, bottom, left and right padding are equal to the section's normal padding at 390 and 1440 with a floating button docked.
- #856: V6: hexagon venue sections that use the same scroll module (/, /dining, /meetings) keep today's copy reveal.
- #856: The source file header records that V6 (23 Dec) replaced the 16 Dec lift.
- #856: `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).
- #857: V16: on a fixture with 7 venue tabs whose row is wider than 800px, the bar shows the compact selector at 1440 and 991, and choosing a venue works as it does on phones.
- #857: V16: a bar whose row is 800px or narrower (fixtures sized like /dining 795px, /gallery 710px, /wellness 691px, /press 481px) keeps its full row at 1440 and 991.
- #857: V16: resizing the window across the threshold switches the bar without a reload; below 768px every bar behaves as today.
- #857: V16: the gallery canvas tag bar's open and close behaviour is unchanged (`tests/factory/tab-dropdown-canvas-open.test.mjs` stays green).
- #857: `tests/visual/tab-dropdown.spec.ts` gains the wide-bar cases; its existing phone cases stay green.
- #857: `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).
- #858: V15: on a /neighborhood-shaped fixture with tabs arts, landmarks, services, dining, map (map links `#map`, the map section after dining), "map" turns active while the map is under the bar and the bar fades after the map at 390 and 1440.
- #858: V15: clicking "map" lands the map under the nav.
- #858: V15: on fixtures shaped like /happenings, /blog and /press (last tab targets the last card section) the pin, active tab and fade happen at the same scroll positions as today.
- #858: A test covering the above is added (no sticky tabs test exists today).
- #858: `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).
- #859: V27: two loads of the gallery fixture give different photo orders; no category run is longer than three at 1440; the lightbox's next arrow follows the on-screen order; category tabs still filter the shuffled set; 390 too.
- #859: V28: dragged to the very top and the very bottom at 1440, 991 and 390, at every zoom step, the first row sits fully below the nav and the last row fully above the zoom and category bars (space read from those elements, so it holds at every width).
- #859: V29: zoom has four steps (about 0.33, then 0.5 overview, 1 normal, 1.6 close up); minus and plus walk through all four and dim at the ends; the zoom label names each level; normal view's layout is unchanged.
- #859: Approved pinned test change: the zoom steps test in `tests/visual/gallery-canvas.spec.ts` moves from three steps to four; every other gallery canvas test stays green.
- #859: `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).
- #860: V21: on a fixture shaped like the live section, hovering each item at 1440 shows that item's own photo; changing an item's photo changes what its hover shows; no `data-hover-image-src` is read.
- #860: V21: at 390 the item's photo shows under the item as today and nothing follows the pointer.
- #860: V22: with no shared hover figure in the markup, the module creates the floating frame and the hover still works; if an old shared figure is present it is not shown.
- #860: V21: reduced motion and touch devices behave as today (no floating photo).
- #860: The module's header and the runtime notes describe the new contract.
- #860: `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

### Constraints

- Stephen's newest words win over older rules: V6 replaces the 16 Dec floating-bar lift (the caption lift while a floating button is docked, in the floating bar clearance embed); V9 overrides N33 for the hero photo only (the nav fade and heading reveal keep their order and timing). Offer to remove both old rules from their docs once live.
- V6 scope corrected while cutting tickets: the docked-button lift only applies to the expanding photos on the room pages and /arts. The /history caption has no lift and /history has no floating book button, so /history is unchanged by V6. /arts shows its panel only when one Individual Page Media item has the Arts Page Panel switch on (none today), so V6 is checked on room pages, and on /arts once an item is switched on.
- V6 and the floating bar clearance CSS live in a Global Styles HTML embed, not the bundle: the code ticket edits the readable source and the module; the Designer ticket pastes the minified CSS after the release.
- V9 and V28 CSS that sits in the site stylesheet reaches staging through the normal release (tag, jsDelivr, both footer and head URLs bumped).
- V16: width decides, not tab count. A bar whose full row is wider than 800px uses the existing compact selector at every width, re-measured on resize (Stephen, 23 Dec). Today only meetings, legal and corporate qualify.
- V15: the sticky tab pin ends at the section the last tab links to, not at the last staggered card section.
- V21 and V22: the hover module takes each item's own photo (the item's photo element) and creates the floating frame itself; typed per-item photo addresses go. It must work on today's markup (each row already has its phone photo) and on the V20 component, so the code can ship before the Designer change.
- V27 (spec default, Stephen has not answered): shuffle the gallery photos on every visit in code, before the canvas lays them out and the lightbox reads them. The alternative is a one-time mixed Sort Order in the CMS.
- V29: a new zoom step of about 0.33 before today's overview (0.5); rows stay packed for the 0.5 overview (#661), so normal view is unchanged.
- V10 and V11 reuse the Map Places pattern: a multi-reference to the Legal Corporates items, filtered on "Current Legal Corporate" in the template; the old "Legal & Corporate" Show on choice is migrated, then removed.
- V18 uses Finsweet CMS Nest v1 fetch mode as /rooms does; the Meeting Venues template page is published with noindex and kept out of the sitemap.
- V20 is a component with a slot (Stephen: "just keep it simple"), not a CMS list; the rows stay shared by Legal and Corporate.
- Open PR #850 (spec #830 code) touches the module index and runtime notes; no other file overlap with these tickets.
- Known red on the base commit: `pnpm run test:factory` has 10 failures on origin/main (copy-check CLI fixtures, area-notes size, page error check suite; same as #830). A ticket is not judged on those.

- Test what a visitor sees through the page DOM on the existing browser fixtures, never internals. Each code change starts with a test that fails on today's code.
- V9 approved pinned test changes: `tests/visual/hero-image-scale.spec.ts` (the "photo dissolves in" test), `tests/visual/hero-on-load.spec.ts` (opacity 0 before the bundle), `tests/factory/hero-load-order.test.mjs` (the hero photo opacity rule and the failsafe opacity). The video hero rules in `tests/factory/hero-video-load.test.mjs` stay.
- V29 approved pinned test change: the zoom steps test in `tests/visual/gallery-canvas.spec.ts` (three steps, overview at 0.5) moves to four steps.
- V16 extends `tests/visual/tab-dropdown.spec.ts`; its phone behaviour stays green.
- V21 and V22 add a hover test on a fixture shaped like the live section (prior art: `tests/visual/fixtures/scroll-reveals-268.html`).
- Webflow tickets are checked live on staging against each item's notes and images.

### Entry points

_No response_

### Non-goals

- V5: covered by #830 DO4 (#833).
- V12 map colours: waits on Omar's colours (Google Doc for Omar).
- V14 Google Maps key swap: waits on the client's key.
- V23 dining three-image animation: waits on Omar's choice.
- V26 how-to for Omar: in the Google Doc; only the Designer clean-up is in this spec.
- V30 and V31: done 23 Dec.
- GA1 (GA4, GTM, Perfect Venue tracking): moves to the page-by-page spec.

### Tickets

- #855 Hero photo visible from the first paint, zoom only (V9) (open)
- #856 Room and Arts photo captions keep even padding and reveal after a little scroll (V6) (open)
- #857 Tab bars wider than 800px use the compact selector at every width (V16) (open)
- #858 Sticky tab bar pins until the section its last tab links to (V15) (open)
- #859 Gallery board: mixed order, clear of the nav and bars, one more zoom out (V27, V28, V29) (open)
- #860 Hover photo comes from each item's own photo, frame made at runtime (V21, V22) (open)

### Spec (as filed)

## Problem Statement

The second 23 Dec client feedback video (one hour, Omar, mostly cosmetic) leaves a run of site-wide and template faults on the Guild staging site: dark text and nav in the wrong colour, a hero that flashes grey on load, venue headings too loose, a booking panel taller than its links, captions lifted off-centre on the room photos, a history year badge sitting over the text, tab bars too wide on meetings and legal pages, venue pop-ups that drop their sixth feature, a "why teams choose" section the client cannot edit, galleries on Legal, Corporate and Meetings that are not in the CMS, menu photos nobody can find, and a gallery board whose photos clump by category and hide under the nav. Every item, in Omar's and Stephen's words, is in `docs/feedback/round-2026-12-23b.md`; images in `docs/feedback/images/2026-12-23b/`. Page-by-page items from the same video follow in a second spec.

## Solution

One spec, two lanes. Six code tickets go through the build. Seven Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 (plus 991, 800 and 650 where desktop layout changes). Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole. Priority: tier 1 first, then 2, 3, 4.

Order rule (Stephen, 23 Dec): this spec's Designer tickets start only after spec #830's Designer work (#831 to #840) is finished and live. The code tickets build now.

Refs: docs/feedback/images/2026-12-23b/refs.json

Live check: webflow

## User Stories

1. As a visitor, I want text and the nav on light backgrounds in the brand's army green, so that the site reads as one palette (V1).
2. As Studio Circa, I want the footer credit to link to our site in a new tab (V2).
3. As a visitor, I want the big venue names set tight and a little smaller, so that they look like the approved type (V3).
4. As a visitor opening the booking panel on desktop, I want it only as tall as its links, so that it does not feel empty (V4).
5. As a visitor on a room page or the Arts page, I want the photo caption to keep even padding and appear once I scroll a little, so that it never sits under the floating button and never looks pushed up (V6).
6. As a visitor, I want the hero heading and its text closer together (V7).
7. As a reader on /history, I want the year badge smaller and at the bottom of the screen, so that it does not cover the text (V8).
8. As a visitor, I want the hero photo visible from the first moment and only zooming, so that the screen never flashes grey (V9).
9. As the client, I want to choose Legal and Corporate separately for each meeting venue, so that the two pages can show different spaces (V10).
10. As the client, I want the page fields on Map Places and Meeting Venues named and explained plainly, so that I tick the right pages (V11).
11. As the client, I want the "Rooms" page choice to say it covers every room page (V13).
12. As a visitor on /neighborhood, I want a "map" tab that takes me to the map and lights up there (V15).
13. As a visitor on /meetings, /legal-corporate/legal and /legal-corporate/corporate, I want a compact tab selector instead of a bar wider than 800px (V16).
14. As a visitor, I want the text on hexagon venue photos easier to read over a darker overlay (V17).
15. As an event planner, I want every feature of a venue in its pop-up, not just five (V18).
16. As the client, I want the Key Features images and heading separate for Legal and Corporate (V19).
17. As the client, I want to click a "why teams choose" item and edit its text and photo in one place (V20).
18. As the client, I want the photo that shows when hovering an item to be that item's own photo (V21).
19. As the client, I want no stray photo in that section in the Designer (V22).
20. As the client, I want galleries on Legal, Corporate and Meetings fed from the CMS and hidden when empty (V24).
21. As the client, I want the map panel intro text to disappear cleanly when I leave it empty (V25).
22. As the client, I want the menu photos in one place, only for the six menu links (V26).
23. As a visitor on /gallery, I want the photos in a mixed order on every visit, so that the board feels loose and artistic (V27).
24. As a visitor on /gallery, I want the top and bottom rows to clear the nav and the bars when I drag to the edges (V28).
25. As a visitor on /gallery, I want one more zoom-out step to see more of the board at once (V29).

## Implementation Decisions

- Stephen's newest words win over older rules: V6 replaces the 16 Dec floating-bar lift (the caption lift while a floating button is docked, in the floating bar clearance embed); V9 overrides N33 for the hero photo only (the nav fade and heading reveal keep their order and timing). Offer to remove both old rules from their docs once live.
- V6 scope corrected while cutting tickets: the docked-button lift only applies to the expanding photos on the room pages and /arts. The /history caption has no lift and /history has no floating book button, so /history is unchanged by V6. /arts shows its panel only when one Individual Page Media item has the Arts Page Panel switch on (none today), so V6 is checked on room pages, and on /arts once an item is switched on.
- V6 and the floating bar clearance CSS live in a Global Styles HTML embed, not the bundle: the code ticket edits the readable source and the module; the Designer ticket pastes the minified CSS after the release.
- V9 and V28 CSS that sits in the site stylesheet reaches staging through the normal release (tag, jsDelivr, both footer and head URLs bumped).
- V16: width decides, not tab count. A bar whose full row is wider than 800px uses the existing compact selector at every width, re-measured on resize (Stephen, 23 Dec). Today only meetings, legal and corporate qualify.
- V15: the sticky tab pin ends at the section the last tab links to, not at the last staggered card section.
- V21 and V22: the hover module takes each item's own photo (the item's photo element) and creates the floating frame itself; typed per-item photo addresses go. It must work on today's markup (each row already has its phone photo) and on the V20 component, so the code can ship before the Designer change.
- V27 (spec default, Stephen has not answered): shuffle the gallery photos on every visit in code, before the canvas lays them out and the lightbox reads them. The alternative is a one-time mixed Sort Order in the CMS.
- V29: a new zoom step of about 0.33 before today's overview (0.5); rows stay packed for the 0.5 overview (#661), so normal view is unchanged.
- V10 and V11 reuse the Map Places pattern: a multi-reference to the Legal Corporates items, filtered on "Current Legal Corporate" in the template; the old "Legal & Corporate" Show on choice is migrated, then removed.
- V18 uses Finsweet CMS Nest v1 fetch mode as /rooms does; the Meeting Venues template page is published with noindex and kept out of the sitemap.
- V20 is a component with a slot (Stephen: "just keep it simple"), not a CMS list; the rows stay shared by Legal and Corporate.
- Open PR #850 (spec #830 code) touches the module index and runtime notes; no other file overlap with these tickets.
- Known red on the base commit: `pnpm run test:factory` has 10 failures on origin/main (copy-check CLI fixtures, area-notes size, page error check suite; same as #830). A ticket is not judged on those.

## Testing Decisions

- Test what a visitor sees through the page DOM on the existing browser fixtures, never internals. Each code change starts with a test that fails on today's code.
- V9 approved pinned test changes: `tests/visual/hero-image-scale.spec.ts` (the "photo dissolves in" test), `tests/visual/hero-on-load.spec.ts` (opacity 0 before the bundle), `tests/factory/hero-load-order.test.mjs` (the hero photo opacity rule and the failsafe opacity). The video hero rules in `tests/factory/hero-video-load.test.mjs` stay.
- V29 approved pinned test change: the zoom steps test in `tests/visual/gallery-canvas.spec.ts` (three steps, overview at 0.5) moves to four steps.
- V16 extends `tests/visual/tab-dropdown.spec.ts`; its phone behaviour stays green.
- V21 and V22 add a hover test on a fixture shaped like the live section (prior art: `tests/visual/fixtures/scroll-reveals-268.html`).
- Webflow tickets are checked live on staging against each item's notes and images.

## Out of Scope

- V5: covered by #830 DO4 (#833).
- V12 map colours: waits on Omar's colours (Google Doc for Omar).
- V14 Google Maps key swap: waits on the client's key.
- V23 dining three-image animation: waits on Omar's choice.
- V26 how-to for Omar: in the Google Doc; only the Designer clean-up is in this spec.
- V30 and V31: done 23 Dec.
- GA1 (GA4, GTM, Perfect Venue tracking): moves to the page-by-page spec.

## Further Notes

- Lesson for the area notes (V19): when a template section is split per item, bind every element in it, images included.

#### Ticket #855: Hero photo visible from the first paint, zoom only (V9)

## Parent

#854

## What to build

Read V9 in `docs/feedback/round-2026-12-23b.md` first (each item's quote, live check and reading). Every full-bleed hero photo shows from the first paint at its zoomed-in size and settles to normal size, with no fade from blank, so the screen never shows the grey overlay alone. Overrides N33 for the photo only: the nav fade and the heading reveal keep their order and timing.

## Acceptance criteria

- [ ] V9: on a hero page fixture at 390 and 1440, the hero photo's opacity is 1 at the first paint (before the bundle runs) and stays 1; it starts at scale 1.12 and settles to 1 over the same 1.8s and curve as today.
- [ ] V9: the nav still fades in after the photo starts and the hero heading still reveals after it, with today's delays.
- [ ] V9: video heroes with a poster are unchanged (poster from the first paint, photo hidden); the failsafe still brings the photo to scale 1 if the bundle never runs.
- [ ] Approved pinned test changes: `tests/visual/hero-image-scale.spec.ts` (the photo dissolves in test), `tests/visual/hero-on-load.spec.ts` (opacity 0 before the bundle), `tests/factory/hero-load-order.test.mjs` (hero photo opacity and failsafe opacity assertions) now assert opacity 1 throughout; the nav and video hero assertions stay.
- [ ] The runtime notes' on-load hero order line says the photo no longer fades (V9 overrides N33 for the photo).
- [ ] `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

## Blocked by

None (can start immediately)

#### Ticket #856: Room and Arts photo captions keep even padding and reveal after a little scroll (V6)

## Parent

#854

## What to build

Read V6 in `docs/feedback/round-2026-12-23b.md` first (each item's quote, live check and reading). Stephen's 23 Dec words replace the 16 Dec rule: the caption on the expanding photo (room pages, /arts) is no longer lifted while a floating button is docked; it keeps the section's normal padding on every side and only reveals once the visitor has scrolled a little, so it is never shown under the docked button. /history is out (corrected in the spec: no lift and no floating button there). The CSS lives in the floating bar clearance Global Styles embed: change the readable source; the Designer ticket pastes it.

## Acceptance criteria

- [ ] V6: the floating bar clearance source no longer adds the 3.25rem lift while a floating button is docked; the phone toolbar allowance and the /history rule stay as they are.
- [ ] V6: on a room page fixture at 390 and 1440, the caption is not visible when the photo first opens full size and reveals (line mask, as today) after a short further scroll, matching the target image's motion; once shown it is not covered by the docked floating button.
- [ ] V6: the caption's top, bottom, left and right padding are equal to the section's normal padding at 390 and 1440 with a floating button docked.
- [ ] V6: hexagon venue sections that use the same scroll module (/, /dining, /meetings) keep today's copy reveal.
- [ ] The source file header records that V6 (23 Dec) replaced the 16 Dec lift.
- [ ] `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

## Blocked by

None (can start immediately)

#### Ticket #857: Tab bars wider than 800px use the compact selector at every width (V16)

## Parent

#854

## What to build

Read V16 in `docs/feedback/round-2026-12-23b.md` first (each item's quote, live check and reading). A tab pill bar whose full row would be wider than 800px collapses into the existing compact selector at every width, not only below 768px, and re-measures on resize. Today that is the venue bar on /meetings, /legal-corporate/legal and /legal-corporate/corporate (7 tabs, 1340px at 1440).

## Acceptance criteria

- [ ] V16: on a fixture with 7 venue tabs whose row is wider than 800px, the bar shows the compact selector at 1440 and 991, and choosing a venue works as it does on phones.
- [ ] V16: a bar whose row is 800px or narrower (fixtures sized like /dining 795px, /gallery 710px, /wellness 691px, /press 481px) keeps its full row at 1440 and 991.
- [ ] V16: resizing the window across the threshold switches the bar without a reload; below 768px every bar behaves as today.
- [ ] V16: the gallery canvas tag bar's open and close behaviour is unchanged (`tests/factory/tab-dropdown-canvas-open.test.mjs` stays green).
- [ ] `tests/visual/tab-dropdown.spec.ts` gains the wide-bar cases; its existing phone cases stay green.
- [ ] `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

## Blocked by

None (can start immediately)

#### Ticket #858: Sticky tab bar pins until the section its last tab links to (V15)

## Parent

#854

## What to build

Read V15 in `docs/feedback/round-2026-12-23b.md` first (each item's quote, live check and reading). The sticky tab bar ends its pin at the section the last tab links to, instead of the last staggered card section, so a "map" tab after dining on /neighborhood lights up and the bar fades after the map. The Designer ticket adds the tab and the section id.

## Acceptance criteria

- [ ] V15: on a /neighborhood-shaped fixture with tabs arts, landmarks, services, dining, map (map links `#map`, the map section after dining), "map" turns active while the map is under the bar and the bar fades after the map at 390 and 1440.
- [ ] V15: clicking "map" lands the map under the nav.
- [ ] V15: on fixtures shaped like /happenings, /blog and /press (last tab targets the last card section) the pin, active tab and fade happen at the same scroll positions as today.
- [ ] A test covering the above is added (no sticky tabs test exists today).
- [ ] `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

## Blocked by

None (can start immediately)

#### Ticket #859: Gallery board: mixed order, clear of the nav and bars, one more zoom out (V27, V28, V29)

## Parent

#854

## What to build

Read V27, V28 and V29 in `docs/feedback/round-2026-12-23b.md` first (each item's quote, live check and reading). On the gallery canvas (/gallery and /arts boards): photos are shuffled on every visit (spec default for V27), the board keeps room above and below so its first and last rows clear the nav and the zoom and category bars, and there is a fourth zoom step further out.

## Acceptance criteria

- [ ] V27: two loads of the gallery fixture give different photo orders; no category run is longer than three at 1440; the lightbox's next arrow follows the on-screen order; category tabs still filter the shuffled set; 390 too.
- [ ] V28: dragged to the very top and the very bottom at 1440, 991 and 390, at every zoom step, the first row sits fully below the nav and the last row fully above the zoom and category bars (space read from those elements, so it holds at every width).
- [ ] V29: zoom has four steps (about 0.33, then 0.5 overview, 1 normal, 1.6 close up); minus and plus walk through all four and dim at the ends; the zoom label names each level; normal view's layout is unchanged.
- [ ] Approved pinned test change: the zoom steps test in `tests/visual/gallery-canvas.spec.ts` moves from three steps to four; every other gallery canvas test stays green.
- [ ] `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

## Blocked by

None (can start immediately)

#### Ticket #860: Hover photo comes from each item's own photo, frame made at runtime (V21, V22)

## Parent

#854

## What to build

Read V21 and V22 in `docs/feedback/round-2026-12-23b.md` first (each item's quote, live check and reading). On "why teams choose the Guild" (Legal Corporates template), hovering an item on desktop shows that item's own photo following the pointer; the typed per-item photo addresses are no longer read, and the module creates the floating frame itself, so no shared photo needs to sit in the Designer. Must work on today's markup (each item already holds its phone photo) and on the V20 component.

## Acceptance criteria

- [ ] V21: on a fixture shaped like the live section, hovering each item at 1440 shows that item's own photo; changing an item's photo changes what its hover shows; no `data-hover-image-src` is read.
- [ ] V21: at 390 the item's photo shows under the item as today and nothing follows the pointer.
- [ ] V22: with no shared hover figure in the markup, the module creates the floating frame and the hover still works; if an old shared figure is present it is not shown.
- [ ] V21: reduced motion and touch devices behave as today (no floating photo).
- [ ] The module's header and the runtime notes describe the new contract.
- [ ] `pnpm run check` and `pnpm run build` pass; no new failures in `pnpm run test:factory` beyond the 10 known red on main (see the spec).

## Blocked by

None (can start immediately)

