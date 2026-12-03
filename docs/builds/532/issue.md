# Spec: 2 Dec feedback round, D1 to D17 (forms deferred)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/532
Snapshot: 2026-12-02 20:41

### Intent

One round, two lanes. Code tickets are built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session on Stephen's Mac, approved by the same yes, each checked live with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

For each item: check the live result first; fix only what fails; never rebuild what already passes. Each item closes as proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked.

Every change applies at every width unless the item says otherwise. Shared changes reach every page that uses them (`pnpm where-used`).

Refs: docs/feedback/images/2026-12-02/refs.json

### Done-when

- #533: D1: on every room page the numbered amenities rows and their dividers fade in on scroll, one after the other, the same way the form fields do, at 390 and 1440 on /rooms/guild-double and two other room pages.
- #533: D9: the newsletter email field and Join us button fade in with no jump or flicker at 390 on /, /dining/dining-lobbybar and /history (timed frames).
- #534: D2: on /arts at 390, opening the filter menu and closing it without picking a category shows no text flicker or flash (timed frames), matching the Gallery filter menu's open and close; picking a category still closes it cleanly.
- #535: D5: every hexagon button variant on the site (filled and outline, cream and dark, every size, anchors and submit inputs) draws its corners from Omar's shapes with clean, even angled edges matching the target; checked zoomed in at 1440 and 390 on /meetings (hero Discover more and Submit your request), /, /dining, /history and /packages. The report lists each variant and the pages checked.
- #536: D6: on /history (Video Link set), on reload the still photo never shows on the live site; the video zooms from the start scale and dissolves in once it can play, then the nav and text follow in the usual order, at 1440 and 390 (timed frames). Photo heroes (/, /dining) are unchanged. In the Designer the photo still shows (no conditional visibility).
- #537: D8: the Offers & Packages split slider advances every 3s at 1440 and 390 on / and every page that uses it, pausing on touch or arrow click; the Meetings & Events venues on / and Image Trio Text on / and /dining/* also auto-advance every 3s at 1440 (they already do on phones), pausing while the pointer is over them; reduced motion still stops all of them. Pinned tests that assume phones-only auto-advance are updated.
- #538: D7: on /arts, an art item with `data-video-src` plays its video, muted and looped, in place of the photo on the canvas and in its pop-up, at 1440 and 390.
- #538: D7: on /gallery, a photo with `data-video-src` opens its video in the lightbox and it plays; if the Webflow lightbox cannot play it, the item says so in the report with what was tried, never a broken lightbox.

### Constraints

- Code lane: `src/utils/` modules and `docs/reference/site-head/*.css`. Reuse existing modules: scrollReveal (D1, D9), filterPanels and galleryFilter (D2), buttonHover, button-system CSS and chamferPoints (D5), heroImageScale (D6), galleryLightbox and the art pop-up modules (D7), autoAdvance, offersSliderSplit, mediaTabs, imageStackCollapse (D8).
- Designer lane: Webflow classes and combo classes per CLAUDE.md; no Custom properties Webflow can set natively (D16 rule); custom CSS only in a Designer-visible embed; CMS writes through the Data API.
- D6 (approved by Stephen): no conditional visibility. Zoom the whole hero frame; with a video set, the photo is hidden on the live site only and the video dissolves in once it can play. The Designer still shows the photo.
- D8 (Stephen): auto-advance every 3s at every width, overriding the 28 Nov phones-only scope; pause on touch, on arrow click, and on desktop while the pointer is over venue tabs.
- D12: a venue with an external booking link in the CMS opens it in a new tab; one without anchors to its OpenTable embed (The Guild, rid 1088866, from the blog doc). The embed section's title uses the "Hours of operation" heading size.
- D13: the category heading is removed (Stephen); Featured and Daily lists use Webflow's draggable sort. Research first whether a hand-sorted list picks up new items; report the answer.
- D10: all five posts go in Blog (Stephen). "Sources" lists and `[EDIT]` notes are never published.

Every item is checked on staging at 390 and 1440 (plus 991, 800 and 650 where desktop changes), against its notes and images. Motion items are judged from timed frames; alignment and sizes from computed positions and by eye (the eye wins). Each check also confirms no new console errors. Existing tests and the typecheck must stay green.

### Entry points

_No response_

### Non-goals

- D14 (PerfectVenue form replaces Request for Proposal) and D15 (form routing rules on every Webflow form): Stephen, 2 Dec, not to action yet; waiting on Omar's email details and the PerfectVenue embed code.
- D3 (day/night guide): a shareable page made outside the build.
- N4 (main menu design): waiting on Omar's design.
- Whether any blog post also appears in Happenings (asked of Omar).
- The OpenTable widget inside blog posts and the six future post ideas (blog doc Parts 2 and 3).

### Tickets

- #533 Room amenities fade and newsletter steady (D1, D9) (open)
- #534 Arts filter menu open and close without flicker (D2) (open)
- #535 One hexagon button shape everywhere (D5) (open)
- #536 Video heroes load like photo heroes (D6) (open)
- #537 Carousels auto-play at every width (D8) (open)
- #538 Play Dropbox videos in art and gallery items (D7 code) (open)

### Spec (as filed)

## Problem Statement

Stephen reviewed staging on 2 December against Omar's In Progress cards, his Loom on dining embeds, forms and email routing, and his own findings. Every item, quoted in Stephen's and Omar's words, is in `docs/feedback/round-2026-12-02.md` (D1 to D17), with images in `docs/feedback/images/2026-12-02/` and the source files (blog posts doc, press logos zip) in `docs/feedback/source/2026-12-02/`.

## Solution

One round, two lanes. Code tickets are built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session on Stephen's Mac, approved by the same yes, each checked live with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

For each item: check the live result first; fix only what fails; never rebuild what already passes. Each item closes as proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked.

Every change applies at every width unless the item says otherwise. Shared changes reach every page that uses them (`pnpm where-used`).

Refs: docs/feedback/images/2026-12-02/refs.json

## User Stories

1. As a guest on a room page, I want the amenities list to fade in, so that it matches the rest of the page's motion.
2. As an art lover on a phone, I want the Arts filter menu to open and close smoothly, so that it feels like the Gallery's.
3. As a guest, I want "Back" in the Book menu to line up with the venue photos on any screen, so that the menu looks finished.
4. As a visitor, I want every hexagon button to have clean, even corners, so that the site looks crafted.
5. As a visitor, I want video heroes to load without a photo flash and with the same zoom and fade as photo heroes, so that the first impression is calm.
6. As the client, I want art and gallery items to hold a Dropbox video, so that videos show where photos do today.
7. As a visitor, I want the offers slider and the venue and image carousels to move on their own at every width, so that I see everything without clicking.
8. As a visitor, I want the newsletter fields to appear smoothly on every page.
9. As the client, I want the five launch blog posts live and the new press logos in place.
10. As a diner, I want to book from a venue's page or be sent to its own booking site, and to see "Discover more" and "Book now" side by side.
11. As a visitor, I want Happenings split into Featured and Daily in the order the client sets.
12. As the client, I want styles editable in Webflow's normal controls, not in Custom properties.
13. As a guest reading a package, blog post or happening, I want the sticky booking button there too.

## Implementation Decisions

- Code lane: `src/utils/` modules and `docs/reference/site-head/*.css`. Reuse existing modules: scrollReveal (D1, D9), filterPanels and galleryFilter (D2), buttonHover, button-system CSS and chamferPoints (D5), heroImageScale (D6), galleryLightbox and the art pop-up modules (D7), autoAdvance, offersSliderSplit, mediaTabs, imageStackCollapse (D8).
- Designer lane: Webflow classes and combo classes per CLAUDE.md; no Custom properties Webflow can set natively (D16 rule); custom CSS only in a Designer-visible embed; CMS writes through the Data API.
- D6 (approved by Stephen): no conditional visibility. Zoom the whole hero frame; with a video set, the photo is hidden on the live site only and the video dissolves in once it can play. The Designer still shows the photo.
- D8 (Stephen): auto-advance every 3s at every width, overriding the 28 Nov phones-only scope; pause on touch, on arrow click, and on desktop while the pointer is over venue tabs.
- D12: a venue with an external booking link in the CMS opens it in a new tab; one without anchors to its OpenTable embed (The Guild, rid 1088866, from the blog doc). The embed section's title uses the "Hours of operation" heading size.
- D13: the category heading is removed (Stephen); Featured and Daily lists use Webflow's draggable sort. Research first whether a hand-sorted list picks up new items; report the answer.
- D10: all five posts go in Blog (Stephen). "Sources" lists and `[EDIT]` notes are never published.

## Testing Decisions

Every item is checked on staging at 390 and 1440 (plus 991, 800 and 650 where desktop changes), against its notes and images. Motion items are judged from timed frames; alignment and sizes from computed positions and by eye (the eye wins). Each check also confirms no new console errors. Existing tests and the typecheck must stay green.

## Out of Scope

- D14 (PerfectVenue form replaces Request for Proposal) and D15 (form routing rules on every Webflow form): Stephen, 2 Dec, not to action yet; waiting on Omar's email details and the PerfectVenue embed code.
- D3 (day/night guide): a shareable page made outside the build.
- N4 (main menu design): waiting on Omar's design.
- Whether any blog post also appears in Happenings (asked of Omar).
- The OpenTable widget inside blog posts and the six future post ideas (blog doc Parts 2 and 3).

## Further Notes

Taste items Stephen will judge by eye: D2 (filter motion), D6 (video load), D8 (slide pace).
Follow-ups needed are listed in the round doc under "Follow-ups needed".

#### Ticket #533: Room amenities fade and newsletter steady (D1, D9)

## Parent

#532


## Acceptance criteria
- [ ] D1: on every room page the numbered amenities rows and their dividers fade in on scroll, one after the other, the same way the form fields do, at 390 and 1440 on /rooms/guild-double and two other room pages.
- [ ] D9: the newsletter email field and Join us button fade in with no jump or flicker at 390 on /, /dining/dining-lobbybar and /history (timed frames).

## Blocked by
None (can start immediately)

#### Ticket #534: Arts filter menu open and close without flicker (D2)

## Parent

#532


## Acceptance criteria
- [ ] D2: on /arts at 390, opening the filter menu and closing it without picking a category shows no text flicker or flash (timed frames), matching the Gallery filter menu's open and close; picking a category still closes it cleanly.

## Blocked by
None (can start immediately)

#### Ticket #535: One hexagon button shape everywhere (D5)

## Parent

#532


## Acceptance criteria
- [ ] D5: every hexagon button variant on the site (filled and outline, cream and dark, every size, anchors and submit inputs) draws its corners from Omar's shapes with clean, even angled edges matching the target; checked zoomed in at 1440 and 390 on /meetings (hero Discover more and Submit your request), /, /dining, /history and /packages. The report lists each variant and the pages checked.

## Blocked by
None (can start immediately)

#### Ticket #536: Video heroes load like photo heroes (D6)

## Parent

#532


## Acceptance criteria
- [ ] D6: on /history (Video Link set), on reload the still photo never shows on the live site; the video zooms from the start scale and dissolves in once it can play, then the nav and text follow in the usual order, at 1440 and 390 (timed frames). Photo heroes (/, /dining) are unchanged. In the Designer the photo still shows (no conditional visibility).

## Blocked by
None (can start immediately)

#### Ticket #537: Carousels auto-play at every width (D8)

## Parent

#532


## Acceptance criteria
- [ ] D8: the Offers & Packages split slider advances every 3s at 1440 and 390 on / and every page that uses it, pausing on touch or arrow click; the Meetings & Events venues on / and Image Trio Text on / and /dining/* also auto-advance every 3s at 1440 (they already do on phones), pausing while the pointer is over them; reduced motion still stops all of them. Pinned tests that assume phones-only auto-advance are updated.

## Blocked by
None (can start immediately)

#### Ticket #538: Play Dropbox videos in art and gallery items (D7 code)

## Parent

#532

DOM contract set by the D7 Designer ticket: an art or gallery item whose video field is set carries `data-video-src="<Dropbox URL>"` on its image wrapper. Dropbox share links are turned into direct file links (`dl=1` or `raw=1`).

## Acceptance criteria
- [ ] D7: on /arts, an art item with `data-video-src` plays its video, muted and looped, in place of the photo on the canvas and in its pop-up, at 1440 and 390.
- [ ] D7: on /gallery, a photo with `data-video-src` opens its video in the lightbox and it plays; if the Webflow lightbox cannot play it, the item says so in the report with what was tried, never a broken lightbox.

## Blocked by
None (can start immediately)

### Clarifications

Answered escalations; each amends the criteria above.

- 2026-12-02: On desktop, the three-photo strip on the home and dining pages is not a carousel: it slides into a single stack as you scroll, so there is nothing to auto-play every 3 seconds. Everything else in this Answer: Leave it as the scroll stack on desktop; it already auto-plays on phones (recommended)
