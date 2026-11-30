# Spec: Omar's In Progress feedback, 39 items (28 Nov)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/476
Snapshot: 2026-11-30 12:20

### Intent

One round, two lanes. Code tickets are built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session on Stephen's Mac, approved by the same yes, each checked live with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

For each item: check the live result first; fix only what fails; never rebuild what already passes. Items marked "investigate" are reproduced first; if they cannot be reproduced, the item closes as "not reproduced" with what was tried, never as fixed.

Desktop must not change when fixing a mobile item (N1 to N29), unless the item is marked "all widths". N30 to N39 apply at every width.

Refs: docs/feedback/images/2026-11-28/refs.json

### Done-when

- #477: N1: below 768px on /, the Meetings & Events venue rows advance every 3s, switching the background image and copy with each row; touching the section pauses it; desktop hover behaviour unchanged at 1440.
- #477: N2 (investigate, taste): on / at 390, the newsletter label, field and submit fade in once, in order, with no flash, jump or second play; timed frames show a single smooth fade. Same footer on every page.
- #477: N3: below 768px, the image carousel on / and on the 5 /dining/* pages advances every 3s and pauses while swiped; at 1440 the stack-collapse animation is unchanged.
- #478: N16 (taste): on /dining/* at 390 and 1440, each gallery caption's superscript number is hidden until its caption reveals and appears just before the caption text; the same holds on every page with the captioned gallery mosaic (/history, /legal-corporate/*, /meetings, /neighborhood, /rooms/*).
- #478: N13 (investigate): the script heading "the neighborhood" (map feature block) shows the full descender of the g during and after its reveal, at 390 and 1440 on / and on every page with the map feature block (/dining, /history, /legal-corporate/*, /meetings, /neighborhood, /rooms, /rooms/*).
- #479: N22: in the /meetings venue pop-ups, the image carousel advances every 3s and pauses while swiped, at 390 and 1440; same in the venue pop-ups on /legal-corporate/* and /neighborhood.
- #479: N25: in /arts artwork and artist pop-ups at 390, the back arrow and label stay pinned at the top while the pop-up content scrolls; the Meetings pop-ups' existing sticky bar is unchanged.
- #479: N28: in /arts pop-ups, the back arrow sits optically centred on the "back" text (glyph centres within 1px), at 390 and 1440.
- #479: N36: in the Book a table pop-up at 1440, the "back" text is optically centred to the close x (glyph centres within 1px).
- #479: N29: on /arts, opening "Oceano" then tapping "by eva struble" keeps one pop-up open and animates the artist text and image in place of the artwork's; back returns to the artwork; focus, ESC and scroll lock still work; at 390 and 1440.
- #480: N24 (investigate): on /arts at 390, the gallery canvas fills the visible screen height with the zoom and filter controls in view, including when the phone browser bar hides; same on /gallery.
- #480: N26 (taste): on /arts, the "Filter by" sub-nav opens and closes with the same motion as on /gallery (timed frames match), at 390 and 1440.
- #480: N31: on /gallery at 1440, hovering a canvas image shows the same hand pointer as /arts, not the zoom cursor.
- #481: N33 (taste): on page load at 390 and 1440 (/, /history, /dining, /rooms), the hero image dissolves in first, then the nav appears, then the heading and text reveal; timed frames show no flash, jump or double play.
- #481: N37 (investigate, taste): scrolling / and /history with smooth scroll at 390 and 1440 shows no jitter; find what changed between 25 and 28 Nov, reproduce it, and fix the cause; frame timings show steady motion.
- #482: N38: filled and outline hexagon buttons and the sub-nav base use Omar's shapes (fixed 7px chamfered corners, matching the targets), with no extra inline steps or uneven edges, at 1440 and 390 on /meetings (Submit your request), / and /dining; the existing hover animation still plays.
- #483: N35: at 1440, hovering each venue in the Book a table pop-up swaps the left image to that venue's photo with a short fade; leaving the list keeps the last one; phones unchanged (the left image is hidden there).

### Constraints

- Code lane: `src/utils/` modules and `docs/reference/site-head/*.css`. Reuse existing modules: mediaTabs (N1), scrollReveal (N2), imageStackCollapse (N3), lineMaskReveal (N16), scriptReveal (N13), modalImageSlider (N22), modalStickyBar and modal-bar-align CSS (N25, N28, N36), modals (N29), gallery canvas CSS and galleryCanvas (N24, N26, N31), heroImageScale and scrollReveal (N33), lenisGsap (N37), buttonHover and button-system CSS with chamferPoints (N38).
- Designer lane: Webflow classes and combo classes per CLAUDE.md; custom CSS only in a Designer-visible embed; copy changes in the Designer or CMS.
- Shared classes: N14, N17, N18, N20 and N27 change a class shared across many pages; the change goes on a page-scoped combo class so other pages stay as they are. Each ticket lists the other pages that use the touched family, and the check covers them.
- Auto-advance (N1, N3, N22): every 3 seconds (Omar's number for N3), pausing while the visitor touches or swipes, and resuming after.
- Each item closes as: proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked (one line for Stephen). Nothing is added that no item asks for.

Every item is checked on staging at 390 and 1440 (plus 991, 800 and 650 where desktop changes), against its notes and images. Motion items are judged from timed frames and measurements; spacing and sizes from computed styles, never by eye. Each check also confirms no new console errors. Existing factory tests and the typecheck must stay green.

### Entry points

_No response_

### Non-goals

- N4 (main menu fits the screen): waiting on Omar's updated menu design. The menu already fills the screen; only its content overflows on short phones.
- N32 (script text and paragraph under the Gallery hero): waiting on client copy; the content docs have no text for it.
- Other In Progress cards not pulled in: Day/Night examples, CMS overview, Marston carousel question, video option for scroll masks, content upload, meta titles, heading structure, Gatch font, footer updates (card #72, which also edits the footer links; N23 adds only the Art link).
- To-Do lists (General, Desktop, Mobile from 10 Nov): a separate round.

### Tickets

- #477 Home motion on phones: venues, newsletter, carousel (N1 to N3) (open)
- #478 Caption numbers and neighborhood script heading (N13, N16) (open)
- #479 Pop-ups: venue carousel, sticky back, back alignment, piece to artist (N22, N25, N28, N29, N36) (open)
- #480 Arts and Gallery canvas: height, filter motion, pointer (N24, N26, N31) (open)
- #481 Hero load order and smooth scroll jitter (N33, N37) (open)
- #482 Hexagon buttons from Omar's shapes (N38) (open)
- #483 Book a table: hover changes the image (N35) (open)

### Spec (as filed)

## Problem Statement

Omar reviewed staging again on 28 November and left checklists and comments on the Trello In Progress cards: 29 mobile items across Home, Global, Rooms, Room detail, Dining detail, History, Meetings, Arts and Corporate, plus 10 items Stephen pulled in from the other In Progress cards (Gallery canvas, hero load order, Book a table menu, smooth scroll, hexagon buttons, Packages). Every item, quoted in Omar's words, is in `docs/feedback/mobile-in-progress-2026-11-28.md` (N1 to N39). His button screenshot and his three hexagon shapes are in `docs/feedback/images/2026-11-28/`.

## Solution

One round, two lanes. Code tickets are built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session on Stephen's Mac, approved by the same yes, each checked live with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

For each item: check the live result first; fix only what fails; never rebuild what already passes. Items marked "investigate" are reproduced first; if they cannot be reproduced, the item closes as "not reproduced" with what was tried, never as fixed.

Desktop must not change when fixing a mobile item (N1 to N29), unless the item is marked "all widths". N30 to N39 apply at every width.

Refs: docs/feedback/images/2026-11-28/refs.json

## User Stories

1. As a visitor on a phone, I want the Home Meetings & Events venues to step through on their own, so that I see every venue without hover.
2. As a visitor, I want the newsletter fields to appear smoothly, so that the footer feels finished.
3. As a visitor on a phone, I want the wellness and dining image carousels to move on their own, so that I see all the images.
4. As a guest, I want the Book button on the Home page to open the Book menu, so that I can reach dining, events and stays in one tap.
5. As a guest, I want "Reserve a table" in the Book menu to use the site's arrow, aligned to its text, so that it looks like the rest of the site.
6. As a guest choosing a room, I want the All Rooms pop-up to show "back to the quiz", tighter spacing and an underlined selected category, so that it is clear where I am.
7. As a guest, I want each room's size shown once and cleanly, so that the room cards do not break.
8. As a visitor, I want "the neighborhood" script heading never cut off, so that it reads properly.
9. As a visitor on a phone, I want headings that wrap where the designer intended, so that they read well.
10. As a visitor on the History page, I want tighter spacing around George Marston and Discover the Property, so that the page flows.
11. As a planner on the Meetings page, I want landscape venue photos that move on their own in the pop-up, so that I see each venue.
12. As an art lover, I want the Arts link in the footer, a full-height canvas, a back control that stays in view, and to move from a piece to its artist in the same pop-up, so that browsing art is smooth.
13. As a visitor, I want the Gallery canvas to look and feel like the Arts canvas, so that the two pages match.
14. As a visitor, I want heroes to load in order (image, then nav, then text) without a glitch, so that the first impression is calm.
15. As a diner, I want the Book a table list in the agreed order with the image changing as I hover each venue, so that I can pick a venue by look.
16. As a visitor, I want smooth scrolling without jitter, so that the site feels premium.
17. As a visitor, I want hexagon buttons with clean, even corners at every width, so that they look crafted.
18. As the client, I want the Packages page without the extra offers block at the bottom, so that it stays focused.

## Implementation Decisions

- Code lane: `src/utils/` modules and `docs/reference/site-head/*.css`. Reuse existing modules: mediaTabs (N1), scrollReveal (N2), imageStackCollapse (N3), lineMaskReveal (N16), scriptReveal (N13), modalImageSlider (N22), modalStickyBar and modal-bar-align CSS (N25, N28, N36), modals (N29), gallery canvas CSS and galleryCanvas (N24, N26, N31), heroImageScale and scrollReveal (N33), lenisGsap (N37), buttonHover and button-system CSS with chamferPoints (N38).
- Designer lane: Webflow classes and combo classes per CLAUDE.md; custom CSS only in a Designer-visible embed; copy changes in the Designer or CMS.
- Shared classes: N14, N17, N18, N20 and N27 change a class shared across many pages; the change goes on a page-scoped combo class so other pages stay as they are. Each ticket lists the other pages that use the touched family, and the check covers them.
- Auto-advance (N1, N3, N22): every 3 seconds (Omar's number for N3), pausing while the visitor touches or swipes, and resuming after.
- Each item closes as: proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked (one line for Stephen). Nothing is added that no item asks for.

## Testing Decisions

Every item is checked on staging at 390 and 1440 (plus 991, 800 and 650 where desktop changes), against its notes and images. Motion items are judged from timed frames and measurements; spacing and sizes from computed styles, never by eye. Each check also confirms no new console errors. Existing factory tests and the typecheck must stay green.

## Out of Scope

- N4 (main menu fits the screen): waiting on Omar's updated menu design. The menu already fills the screen; only its content overflows on short phones.
- N32 (script text and paragraph under the Gallery hero): waiting on client copy; the content docs have no text for it.
- Other In Progress cards not pulled in: Day/Night examples, CMS overview, Marston carousel question, video option for scroll masks, content upload, meta titles, heading structure, Gatch font, footer updates (card #72, which also edits the footer links; N23 adds only the Art link).
- To-Do lists (General, Desktop, Mobile from 10 Nov): a separate round.

## Further Notes

Taste items Stephen will judge by eye: N2 (newsletter fade), N16 (number timing), N26 (filter animation feel), N33 (hero load order), N37 (scroll smoothness).

#### Ticket #477: Home motion on phones: venues, newsletter, carousel (N1 to N3)

## Parent

#476

## What to build
Home page motion on phones: the Meetings & Events venues step through on their own, the newsletter fields fade in cleanly, and the wellness carousel advances on its own. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N1: below 768px on /, the Meetings & Events venue rows advance every 3s, switching the background image and copy with each row; touching the section pauses it; desktop hover behaviour unchanged at 1440.
- [ ] N2 (investigate, taste): on / at 390, the newsletter label, field and submit fade in once, in order, with no flash, jump or second play; timed frames show a single smooth fade. Same footer on every page.
- [ ] N3: below 768px, the image carousel on / and on the 5 /dining/* pages advances every 3s and pauses while swiped; at 1440 the stack-collapse animation is unchanged.

## Blocked by
None (can start immediately)

#### Ticket #478: Caption numbers and neighborhood script heading (N13, N16)

## Parent

#476

## What to build
Caption numbers that reveal with their captions, and the script heading in the neighborhood map block never clipped. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N16 (taste): on /dining/* at 390 and 1440, each gallery caption's superscript number is hidden until its caption reveals and appears just before the caption text; the same holds on every page with the captioned gallery mosaic (/history, /legal-corporate/*, /meetings, /neighborhood, /rooms/*).
- [ ] N13 (investigate): the script heading "the neighborhood" (map feature block) shows the full descender of the g during and after its reveal, at 390 and 1440 on / and on every page with the map feature block (/dining, /history, /legal-corporate/*, /meetings, /neighborhood, /rooms, /rooms/*).

## Blocked by
None (can start immediately)

#### Ticket #479: Pop-ups: venue carousel, sticky back, back alignment, piece to artist (N22, N25, N28, N29, N36)

## Parent

#476

## What to build
Pop-up fixes: the Meetings venue photo carousel moves on its own, the Arts pop-up back control stays in view, back controls line up optically, and moving from an art piece to its artist happens inside the same pop-up. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N22: in the /meetings venue pop-ups, the image carousel advances every 3s and pauses while swiped, at 390 and 1440; same in the venue pop-ups on /legal-corporate/* and /neighborhood.
- [ ] N25: in /arts artwork and artist pop-ups at 390, the back arrow and label stay pinned at the top while the pop-up content scrolls; the Meetings pop-ups' existing sticky bar is unchanged.
- [ ] N28: in /arts pop-ups, the back arrow sits optically centred on the "back" text (glyph centres within 1px), at 390 and 1440.
- [ ] N36: in the Book a table pop-up at 1440, the "back" text is optically centred to the close x (glyph centres within 1px).
- [ ] N29: on /arts, opening "Oceano" then tapping "by eva struble" keeps one pop-up open and animates the artist text and image in place of the artwork's; back returns to the artwork; focus, ESC and scroll lock still work; at 390 and 1440.

## Blocked by
None (can start immediately)

#### Ticket #480: Arts and Gallery canvas: height, filter motion, pointer (N24, N26, N31)

## Parent

#476

## What to build
The Arts and Gallery canvases: full height on phones, the Arts filter sub-nav animation as smooth as the Gallery one, and the hand pointer on Gallery images. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N24 (investigate): on /arts at 390, the gallery canvas fills the visible screen height with the zoom and filter controls in view, including when the phone browser bar hides; same on /gallery.
- [ ] N26 (taste): on /arts, the "Filter by" sub-nav opens and closes with the same motion as on /gallery (timed frames match), at 390 and 1440.
- [ ] N31: on /gallery at 1440, hovering a canvas image shows the same hand pointer as /arts, not the zoom cursor.

## Blocked by
None (can start immediately)

#### Ticket #481: Hero load order and smooth scroll jitter (N33, N37)

## Parent

#476

## What to build
Hero load order without a glitch, and smooth scrolling without jitter. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N33 (taste): on page load at 390 and 1440 (/, /history, /dining, /rooms), the hero image dissolves in first, then the nav appears, then the heading and text reveal; timed frames show no flash, jump or double play.
- [ ] N37 (investigate, taste): scrolling / and /history with smooth scroll at 390 and 1440 shows no jitter; find what changed between 25 and 28 Nov, reproduce it, and fix the cause; frame timings show steady motion.

## Blocked by
None (can start immediately)

#### Ticket #482: Hexagon buttons from Omar's shapes (N38)

## Parent

#476

## What to build
Hexagon buttons drawn from Omar's shapes so the angled corners are clean and even at every width. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N38: filled and outline hexagon buttons and the sub-nav base use Omar's shapes (fixed 7px chamfered corners, matching the targets), with no extra inline steps or uneven edges, at 1440 and 390 on /meetings (Submit your request), / and /dining; the existing hover animation still plays.

## Blocked by
None (can start immediately)

#### Ticket #483: Book a table: hover changes the image (N35)

## Parent

#476

## What to build
In the Book a table menu, hovering a venue changes the large image on the left to that venue. Read each item's own section of `docs/feedback/mobile-in-progress-2026-11-28.md` before starting it (Omar's words are quoted there). Check each item on staging first; fix only what fails. Each item closes as proven, not done (with the reason), not reproduced, or differs from what was asked.

## Acceptance criteria
- [ ] N35: at 1440, hovering each venue in the Book a table pop-up swaps the left image to that venue's photo with a short fade; leaving the list keeps the last one; phones unchanged (the left image is hidden there).

## Blocked by
None (can start immediately)

