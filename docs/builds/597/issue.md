# Spec: CMS questions and fixes, Trello round 8 Dec (C1 to C10)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/597
Snapshot: 2026-12-08 13:40

### Intent

One round, two lanes. The code ticket is built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session on Stephen's Mac, approved by the same yes, each checked live with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

For each item: check the live result first; fix only what fails. Each item closes as proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked.

Refs: docs/feedback/images/2026-12-08/refs.json

### Done-when

- #598: C4: wheel-scrolling with the pointer passing over the Make a Reservation widget is smooth (no stall or jump in timed frames), at 1440 and 390 on /dining/dining-gardenterrace.
- #598: C4: the widget can still be clicked and used once scrolling stops.
- #598: C4: covers iframes added after page load (the OpenTable loader injects its iframe late) and any page with an iframe, not one widget by selector.
- #598: C4: a test of the shared module shows iframes stop taking pointer events while scrolling and get them back when it stops; the existing scroll jitter tests stay green.
- #598: C4: a `docs/solutions/` note says what causes iframe scroll jitter under Lenis here and that new embeds need nothing extra.

### Constraints

- C4 (code): the jitter is iframes catching the wheel. Lenis' own stylesheet turns iframe pointer events off while scrolling via the root `lenis-scrolling` class, which N37 removed to stop whole-page restyles. Fix it in the shared smooth-scroll module so every iframe on every page (present and future, including ones injected after load like OpenTable's) stops catching the wheel only while the page scrolls, without restoring a class change on `<html>`. Write the finding in `docs/solutions/`.
- C2 and C1 (Stephen, 8 Dec: "Yes, build it"): new Artists collection (name, portrait, bio); move the 8 artist items; repoint Pop-up - Artist on the 11 artworks; render artist pop-ups on /arts from the new collection, keeping the art-piece-to-artist in-place swap and back chain; remove the grid's dependence on Settings - Type, then delete that field. Settings - Category stays the only filter field. Slugs of artist pop-ups stay the same so links and `#id` openers keep working.
- C5: add Dinings fields for group dining text, three images and the enquire link; make the heading single-line; bind them on the Dinings template's Image Trio Text instance. Prefill all 5 items with today's heading, text and images so nothing changes on screen. The enquire link defaults to the venue's booking section on its own page; the field accepts a page or booking URL.
- C7 (Stephen: keep the dropdown): add Burgundy to Settings - Page Colour with a third hero version in the site's existing burgundy, built like Navy and Olive.
- C3: rename the collection's display name only; its slug stays so bindings hold.
- C6: every Collection List's empty state is hidden (or its section, when the list is the section), and every element bound to an optional field hides when the field is empty, on every CMS template and listing page.
- C8: help text on the two Show On switches, and a sweep of every collection: plain help text where a field's purpose is not obvious, none containing developer words (bind, prop, component, template, slug).
- CMS changes go through the Data API where it can; field type changes (single-line) and bindings in the Designer.

C4 gets a test of the shared module's behaviour (iframes stop taking pointer events while scrolling and get them back when it stops) beside the existing smooth-scroll tests, and is judged on staging from timed frames while wheel-scrolling over the widget at 1440 and 390. Designer items are checked on staging at 390 and 1440 and in the CMS through the API. Existing tests and the typecheck stay green.

### Entry points

_No response_

### Non-goals

- C9 (Pop-up - Features as rich text instead of a multi-reference): waiting on Omar.
- C10 (Dinings gallery multi-reference not saving): a Webflow issue Omar will raise with Webflow; tracked only, checked off when Omar confirms.
- Real group dining copy (today's paragraph is placeholder) and Pool Lounge's empty external booking link.
- Rooms quiz notes from the same video (Stephen deciding separately).

### Tickets

- #598 Smooth scroll past embedded widgets (C4) (open)

### Spec (as filed)

## Problem Statement

Omar walked the CMS in a Trello video ("CMS Content Questions and Fixes Overview", 8 Dec) and found it confusing in places: two overlapping art fields, artists mixed in with artworks, a vaguely named Media collection, switches and fields with no or jargon help text, a group dining block he cannot edit, "No items found." boxes on live pages, and the page jittering while scrolling past the dining booking widget. Every item, in Stephen's words, is in `docs/feedback/cms-trello-2026-12-08.md` (C1 to C10), with images in `docs/feedback/images/2026-12-08/`.

## Solution

One round, two lanes. The code ticket is built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session on Stephen's Mac, approved by the same yes, each checked live with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

For each item: check the live result first; fix only what fails. Each item closes as proven (with what was checked), not done (with the reason), not reproduced, or differs from what was asked.

Refs: docs/feedback/images/2026-12-08/refs.json

## User Stories

1. As a visitor on a dining page, I want the page to scroll smoothly past the booking widget, so that it feels as calm as the rest of the site.
2. As the site owner, I want every future embedded widget to scroll smoothly too, so that adding one never brings the jitter back.
3. As the client, I want artists in their own collection, so that picking an artwork's artist lists only artists.
4. As the client, I want one field that decides an artwork's filter tab, so that I am not guessing between two.
5. As the client, I want each dining venue's group dining heading, text, three images and enquire link editable in the CMS, so that venues can differ.
6. As a visitor, I want the enquire link to go somewhere real, so that I can actually enquire.
7. As the client, I want a Burgundy page colour for dining venues, so that a venue can use the hotel's burgundy.
8. As the client, I want the collection holding page galleries named "Individual Page Media", so that its purpose is clear.
9. As the client, I want plain help text on every field whose purpose is not obvious, and no developer jargon, so that I can edit without asking.
10. As a visitor, I want no "No items found." boxes or empty blocks, so that pages look finished when a field or list is empty.

## Implementation Decisions

- C4 (code): the jitter is iframes catching the wheel. Lenis' own stylesheet turns iframe pointer events off while scrolling via the root `lenis-scrolling` class, which N37 removed to stop whole-page restyles. Fix it in the shared smooth-scroll module so every iframe on every page (present and future, including ones injected after load like OpenTable's) stops catching the wheel only while the page scrolls, without restoring a class change on `<html>`. Write the finding in `docs/solutions/`.
- C2 and C1 (Stephen, 8 Dec: "Yes, build it"): new Artists collection (name, portrait, bio); move the 8 artist items; repoint Pop-up - Artist on the 11 artworks; render artist pop-ups on /arts from the new collection, keeping the art-piece-to-artist in-place swap and back chain; remove the grid's dependence on Settings - Type, then delete that field. Settings - Category stays the only filter field. Slugs of artist pop-ups stay the same so links and `#id` openers keep working.
- C5: add Dinings fields for group dining text, three images and the enquire link; make the heading single-line; bind them on the Dinings template's Image Trio Text instance. Prefill all 5 items with today's heading, text and images so nothing changes on screen. The enquire link defaults to the venue's booking section on its own page; the field accepts a page or booking URL.
- C7 (Stephen: keep the dropdown): add Burgundy to Settings - Page Colour with a third hero version in the site's existing burgundy, built like Navy and Olive.
- C3: rename the collection's display name only; its slug stays so bindings hold.
- C6: every Collection List's empty state is hidden (or its section, when the list is the section), and every element bound to an optional field hides when the field is empty, on every CMS template and listing page.
- C8: help text on the two Show On switches, and a sweep of every collection: plain help text where a field's purpose is not obvious, none containing developer words (bind, prop, component, template, slug).
- CMS changes go through the Data API where it can; field type changes (single-line) and bindings in the Designer.

## Testing Decisions

C4 gets a test of the shared module's behaviour (iframes stop taking pointer events while scrolling and get them back when it stops) beside the existing smooth-scroll tests, and is judged on staging from timed frames while wheel-scrolling over the widget at 1440 and 390. Designer items are checked on staging at 390 and 1440 and in the CMS through the API. Existing tests and the typecheck stay green.

## Out of Scope

- C9 (Pop-up - Features as rich text instead of a multi-reference): waiting on Omar.
- C10 (Dinings gallery multi-reference not saving): a Webflow issue Omar will raise with Webflow; tracked only, checked off when Omar confirms.
- Real group dining copy (today's paragraph is placeholder) and Pool Lounge's empty external booking link.
- Rooms quiz notes from the same video (Stephen deciding separately).

#### Ticket #598: Smooth scroll past embedded widgets (C4)

## Parent

#597

## What to build

Scrolling past an embedded widget (an iframe, such as the OpenTable "Make a Reservation" widget on the dining pages) stays as smooth as the rest of the page, on every page, for today's embeds and any added later. Read C4 in `docs/feedback/cms-trello-2026-12-08.md` first. The cause found so far: iframes take the wheel while the page smooth-scrolls, because the root `lenis-scrolling` class (and with it Lenis' iframe rule) was removed in N37. Fix it in the shared smooth-scroll code without bringing back a class change on `<html>` at each scroll start and stop. Record the finding in `docs/solutions/`.

## Acceptance criteria

- [ ] C4: wheel-scrolling with the pointer passing over the Make a Reservation widget is smooth (no stall or jump in timed frames), at 1440 and 390 on /dining/dining-gardenterrace.
- [ ] C4: the widget can still be clicked and used once scrolling stops.
- [ ] C4: covers iframes added after page load (the OpenTable loader injects its iframe late) and any page with an iframe, not one widget by selector.
- [ ] C4: a test of the shared module shows iframes stop taking pointer events while scrolling and get them back when it stops; the existing scroll jitter tests stay green.
- [ ] C4: a `docs/solutions/` note says what causes iframe scroll jitter under Lenis here and that new embeds need nothing extra.

## Blocked by

None (can start immediately)

