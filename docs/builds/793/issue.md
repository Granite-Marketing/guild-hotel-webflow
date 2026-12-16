# Spec: Trello round 16 Dec (GF1, HC1, RQ1, RI1, PV1 to PV4, NV1, NV2, EV1, HX1, HX2, FQ1, FQ2)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/793
Snapshot: 2026-12-16 11:24

### Intent

One round. Three code tickets go through the build. Everything else is Webflow work with the `designer` label, run as one Designer session on Stephen's Mac, approved by the same yes. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole.

Refs: docs/feedback/images/2026-12-16/refs.json
Live check: webflow

### Done-when

- #794: RQ1: for all 100 answer sets in the client's JSON, the quiz resolves to exactly the one room named by `room_id`; a test asserts the full expected result for each key, not just that it is not empty.
- #794: RQ1: one card shows, full width, at 390 and 1440; every other room card is hidden.
- #794: RQ1: no code for alternates or the count box remains. A count box still present in the page stays hidden and empty, because the Designer removes it only after this is released.
- #794: RQ1: the room block line still shows on 5+ answers and on no others.
- #794: RQ1: the four accessible rooms never show.
- #794: RQ1: back, restart, focus and the question steps behave as before (their existing tests stay green).
- #794: The quiz section of the runtime modules reference describes the one-room result.
- #795: HC1: on a slide whose frame has a file or Dropbox video link, the carousel moves on when the video has played once to its end, not after 3 seconds.
- #795: HC1: the video starts from its beginning each time its slide becomes the current one, and does not run while another slide is current.
- #795: HC1: image slides still move on after 3 seconds.
- #795: HC1: when the video cannot play (broken link, refused autoplay) or reduced motion is on, the slide shows its image and moves on after 3 seconds; a test covers each case.
- #795: HC1: a video that stalls part way cannot hold the carousel for ever; a test shows it moves on.
- #795: HC1: a visitor can still drag or use the dots while a video plays, and the carousel carries on from the new slide.
- #795: HC1: when the carousel scrolls out of view and back, it carries on.
- #795: A YouTube or Vimeo slide keeps the 3 second timing (no end signal), stated in the module's reference.
- #795: Other carousels and other video frames on the site behave as before; their existing tests stay green.
- #796: EV1: on the same page, clicking a full-address link to a section inside an open dialog closes every open dialog, releases the page scroll, scrolls to the section clear of the nav and moves focus there, at 390 and 1440. The link needs no extra attribute.
- #796: EV1: on the same page with no dialog open, the same link scrolls with the site's calm scroll, like a `#section` link.
- #796: EV1: from any other page the link opens the other page normally.
- #796: EV1: a link whose section does not exist on the page, a link to another page, a link that opens in a new tab, and a click with a modifier key are left to the browser; a test covers each.
- #796: EV1: existing `#` links, dialog links, back links and sticky subnav links behave as before (existing tests stay green).

### Constraints

- GF1 (overrides the 16px desktop choice of 16 Nov, #182): the desktop paragraph-size override held in Global Styles is removed and Gatch body text becomes Medium (500). Headings, buttons and labels in Sackers do not change.
- HC1: no new player. The Split Image Slide component gets optional video link and poster props feeding the existing media video contract. The default carousel learns to wait for a slide's video to end once. This works for file and Dropbox links; YouTube and Vimeo frames give no end signal, so those slides keep the 3 second timing.
- RQ1 (overrides Q1, Q5 and Q7 of #633): the results table holds exactly one room per answer set, from the client's 14 December JSON. Alternates and the corner count box go, in code and in the Designer. Rooms keep our own page links.
- RI1: the Map Feature component is swapped for Map Feature Image Bg on the Rooms template, /rooms and /dining, the same swap as the homepage (#626). Its places come from Map Places through "Show on".
- PV1 to PV4: one component holds the Perfect Venue embed and is used on the three pages. We do not style the form (Stephen: "It's not our job to be styling this thing"). Takes over #692 and #693 except the Pool Lounge ResortPass link.
- EV1: a link to a section of the page you are already on counts as a section link even when it is written with its full address. Inside an open dialog it closes the dialog and scrolls.
- NV2: both the visible name and the address change, /packages to /offers. Offers' own names, and the legal, corporate and neighborhood packages, stay.
- HX1 and HX2: a "Hide" switch that is off by default, and an external link with its own wording, on Wellness Experiences only.
- FQ1: FAQs gain "Settings - Rooms" (multi-reference to Rooms), "Settings - Venues" (multi-reference to Dinings) and "Settings - Legal & Corporate" (multi-reference to Legal Corporates). The three templates filter on "contains the current item" instead of their listing page. Static pages keep "Settings - Show on". Filtering stays native, so a page's HTML holds only its own questions (the rule of #636).
- FQ2: FAQs gain an option field "Settings - FAQ Page Topic" with the 13 topics; empty means the question is not on /faq. The page has one native list per topic. The existing accordion script and classes are reused, so one question is open at a time on the whole page, as today.

- Code tickets are tested on fixtures through the page's DOM, as the existing quiz, dialog and media video tests do. The quiz test reads the client's JSON and asserts the full result for all 100 answer sets.
- Pinned tests this round changes: `tests/visual/rooms-quiz-table.spec.ts`, `tests/visual/rooms-quiz.spec.ts` and its fixture (alternates, count box, "High floor"). Existing carousel, dialog and media video tests stay green unchanged.
- Designer tickets are checked live on staging at 390 and 1440, and at 991, 800 and 650 where a layout changes, against the item's notes and images.
- Known red on main before this round (16 Dec): factory test "area notes and service notes are at most 4,000 bytes" (`src/utils/CLAUDE.md` is 4,327 bytes), and `media-video.spec.ts` "video covers the frame with the image box and object-fit" at 390 and 1440 (it still expects autoplay on every frame). Neither is caused by this round.

### Entry points

_No response_

### Non-goals

Waiting on Omar or the client:
- RQ2: the room block line's new layout (his image has not arrived). Today's layout stays.
- DO1 in the sticky dining sections: whether Lobby Bar goes first there too. The pop-up part of DO1 and DO2 is Stephen's own change in the Designer; it has no ticket and is checked in the round report.
- "Book a stay" and "Book an appointment" links in the booking pop-up.
- Pool Lounge's ResortPass link (stays in #692).
- Further links leaving the main nav.
- The real Marston video, the real map places, and the wellness external links and wording: placeholders or empty for now.
- The 18 unconfirmed FAQ answers: loaded as drafts only.

Not asked for: FAQ structured data, and any change to the History "Discover the Property" map (Stephen: "leave that how it is right now").

### Tickets

- #794 Rooms quiz recommends one room per answer set (RQ1) (open)
- #795 Carousel waits for a slide's video to play once (HC1) (open)
- #796 Full-address links to a section of the current page close the pop-up and scroll (EV1) (open)

### Spec (as filed)

## Problem Statement

Omar's open Trello cards of 10 to 16 December ask for things the site does not do yet: body text at the size the licensed font was meant for, a video in the History carousel, the client's simplified rooms quiz, real maps instead of another hotel's illustration, the Perfect Venue form, "Offers" instead of "Packages", a working "Host an event" link, wellness cards without dead-end buttons, and real FAQs with a page of their own. Every item, in Stephen's and Omar's words with what was checked, is in `docs/feedback/round-2026-12-16.md`.

## Solution

One round. Three code tickets go through the build. Everything else is Webflow work with the `designer` label, run as one Designer session on Stephen's Mac, approved by the same yes. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole.

Refs: docs/feedback/images/2026-12-16/refs.json
Live check: webflow

## User Stories

1. As a visitor, I want body text at 18px Medium on desktop and tablet and 16px Medium on phones, so that it is easy to read.
2. As the client, I want a carousel slide to take a video, so that the Marston story can move.
3. As a visitor, I want a video slide to stay until its video has played once, so that it is not cut off.
4. As a visitor whose browser cannot play the video, I want the slide's picture and a carousel that keeps moving, so that nothing looks broken.
5. As a guest taking the rooms quiz, I want one clear recommendation, so that I know what to book.
6. As a guest with 5 or more people, I want the room block link to stay, so that I can ask for several rooms.
7. As a visitor on a room, rooms or dining page, I want a real map of the neighborhood, so that I can see what is near The Guild.
8. As a meeting, legal or corporate planner, I want to enquire through the hotel's Perfect Venue form, so that my request reaches its booking system.
9. As a planner, I want "Submit your request" on each venue and on the homepage meetings section, so that I reach the form in one click.
10. As a visitor, I want a shorter main menu without Packages and Blog, so that I find the main pages faster.
11. As a visitor, I want packages called offers everywhere, the address included, so that the site reads the same throughout.
12. As the client, I want the same name inside Webflow, so that my team finds it.
13. As a visitor, I want "Host an event" in the booking pop-up to take me to the enquiry form from any page, so that the link is not a dead end.
14. As the client, I want to switch off "Discover more" on a wellness card and give it an external link instead, so that nobody lands on a thin page.
15. As a visitor or a search engine, I want each page to answer its own questions, so that the answers fit the page.
16. As a visitor, I want one FAQ page grouped by topic, so that I can find any answer in one place.
17. As the client, I want unconfirmed answers kept off the site, so that nothing wrong is published.

## Implementation Decisions

- GF1 (overrides the 16px desktop choice of 16 Nov, #182): the desktop paragraph-size override held in Global Styles is removed and Gatch body text becomes Medium (500). Headings, buttons and labels in Sackers do not change.
- HC1: no new player. The Split Image Slide component gets optional video link and poster props feeding the existing media video contract. The default carousel learns to wait for a slide's video to end once. This works for file and Dropbox links; YouTube and Vimeo frames give no end signal, so those slides keep the 3 second timing.
- RQ1 (overrides Q1, Q5 and Q7 of #633): the results table holds exactly one room per answer set, from the client's 14 December JSON. Alternates and the corner count box go, in code and in the Designer. Rooms keep our own page links.
- RI1: the Map Feature component is swapped for Map Feature Image Bg on the Rooms template, /rooms and /dining, the same swap as the homepage (#626). Its places come from Map Places through "Show on".
- PV1 to PV4: one component holds the Perfect Venue embed and is used on the three pages. We do not style the form (Stephen: "It's not our job to be styling this thing"). Takes over #692 and #693 except the Pool Lounge ResortPass link.
- EV1: a link to a section of the page you are already on counts as a section link even when it is written with its full address. Inside an open dialog it closes the dialog and scrolls.
- NV2: both the visible name and the address change, /packages to /offers. Offers' own names, and the legal, corporate and neighborhood packages, stay.
- HX1 and HX2: a "Hide" switch that is off by default, and an external link with its own wording, on Wellness Experiences only.
- FQ1: FAQs gain "Settings - Rooms" (multi-reference to Rooms), "Settings - Venues" (multi-reference to Dinings) and "Settings - Legal & Corporate" (multi-reference to Legal Corporates). The three templates filter on "contains the current item" instead of their listing page. Static pages keep "Settings - Show on". Filtering stays native, so a page's HTML holds only its own questions (the rule of #636).
- FQ2: FAQs gain an option field "Settings - FAQ Page Topic" with the 13 topics; empty means the question is not on /faq. The page has one native list per topic. The existing accordion script and classes are reused, so one question is open at a time on the whole page, as today.

## Testing Decisions

- Code tickets are tested on fixtures through the page's DOM, as the existing quiz, dialog and media video tests do. The quiz test reads the client's JSON and asserts the full result for all 100 answer sets.
- Pinned tests this round changes: `tests/visual/rooms-quiz-table.spec.ts`, `tests/visual/rooms-quiz.spec.ts` and its fixture (alternates, count box, "High floor"). Existing carousel, dialog and media video tests stay green unchanged.
- Designer tickets are checked live on staging at 390 and 1440, and at 991, 800 and 650 where a layout changes, against the item's notes and images.
- Known red on main before this round (16 Dec): factory test "area notes and service notes are at most 4,000 bytes" (`src/utils/CLAUDE.md` is 4,327 bytes), and `media-video.spec.ts` "video covers the frame with the image box and object-fit" at 390 and 1440 (it still expects autoplay on every frame). Neither is caused by this round.

## Out of Scope

Waiting on Omar or the client:
- RQ2: the room block line's new layout (his image has not arrived). Today's layout stays.
- DO1 in the sticky dining sections: whether Lobby Bar goes first there too. The pop-up part of DO1 and DO2 is Stephen's own change in the Designer; it has no ticket and is checked in the round report.
- "Book a stay" and "Book an appointment" links in the booking pop-up.
- Pool Lounge's ResortPass link (stays in #692).
- Further links leaving the main nav.
- The real Marston video, the real map places, and the wellness external links and wording: placeholders or empty for now.
- The 18 unconfirmed FAQ answers: loaded as drafts only.

Not asked for: FAQ structured data, and any change to the History "Discover the Property" map (Stephen: "leave that how it is right now").

## Further Notes

- No test enquiry is sent through Perfect Venue: it is the client's live system.
- This repo is public. Unconfirmed FAQ answers and the sheet's internal notes are never written into issues, pull requests or files here.
- Designer order: the tickets touch shared components, so they run one after another in number order.

#### Ticket #794: Rooms quiz recommends one room per answer set (RQ1)

## Parent

#793

## What to build

The rooms quiz recommends exactly one room for every answer set, from the client's simplified table of 14 December. Read RQ1 in `docs/feedback/round-2026-12-16.md` first. Build from `docs/feedback/source/2026-12-16/rooms-quiz-lookup-data.json`; it replaces the 2 December table. This overrides Q1 (main room plus alternate), Q5 (count box) and Q7 (text alternates) of #633, by Stephen's word.

Pinned tests that change, approved with the spec: `tests/visual/rooms-quiz-table.spec.ts` (read the new JSON, one room per key) and `tests/visual/rooms-quiz.spec.ts` with its fixture (every test about alternates, "2x Rooms", "3x Rooms" and "High floor" goes or becomes a one-room test).

## Acceptance criteria

- [ ] RQ1: for all 100 answer sets in the client's JSON, the quiz resolves to exactly the one room named by `room_id`; a test asserts the full expected result for each key, not just that it is not empty.
- [ ] RQ1: one card shows, full width, at 390 and 1440; every other room card is hidden.
- [ ] RQ1: no code for alternates or the count box remains. A count box still present in the page stays hidden and empty, because the Designer removes it only after this is released.
- [ ] RQ1: the room block line still shows on 5+ answers and on no others.
- [ ] RQ1: the four accessible rooms never show.
- [ ] RQ1: back, restart, focus and the question steps behave as before (their existing tests stay green).
- [ ] The quiz section of the runtime modules reference describes the one-room result.

## Blocked by

None (can start immediately)

#### Ticket #795: Carousel waits for a slide's video to play once (HC1)

## Parent

#793

## What to build

The default carousel (History's Marston carousel) waits for a slide's video to play once before it moves on. Read HC1 in `docs/feedback/round-2026-12-16.md` first. The existing media video module already puts a muted video over any frame with a video link; reuse it, add no second player. Today the carousel moves on every 3 seconds whatever is on the slide.

## Acceptance criteria

- [ ] HC1: on a slide whose frame has a file or Dropbox video link, the carousel moves on when the video has played once to its end, not after 3 seconds.
- [ ] HC1: the video starts from its beginning each time its slide becomes the current one, and does not run while another slide is current.
- [ ] HC1: image slides still move on after 3 seconds.
- [ ] HC1: when the video cannot play (broken link, refused autoplay) or reduced motion is on, the slide shows its image and moves on after 3 seconds; a test covers each case.
- [ ] HC1: a video that stalls part way cannot hold the carousel for ever; a test shows it moves on.
- [ ] HC1: a visitor can still drag or use the dots while a video plays, and the carousel carries on from the new slide.
- [ ] HC1: when the carousel scrolls out of view and back, it carries on.
- [ ] A YouTube or Vimeo slide keeps the 3 second timing (no end signal), stated in the module's reference.
- [ ] Other carousels and other video frames on the site behave as before; their existing tests stay green.

## Blocked by

None (can start immediately)

#### Ticket #796: Full-address links to a section of the current page close the pop-up and scroll (EV1)

## Parent

#793

## What to build

A link to a section of the page you are already on works as a section link even when it is written with its full address, for example `/meetings#request-for-proposal` clicked on /meetings. Read EV1 in `docs/feedback/round-2026-12-16.md` first. Today only links that start with `#` are handled, so on /meetings the "Host an event" link in the booking pop-up would leave the pop-up open over the form.

## Acceptance criteria

- [ ] EV1: on the same page, clicking a full-address link to a section inside an open dialog closes every open dialog, releases the page scroll, scrolls to the section clear of the nav and moves focus there, at 390 and 1440. The link needs no extra attribute.
- [ ] EV1: on the same page with no dialog open, the same link scrolls with the site's calm scroll, like a `#section` link.
- [ ] EV1: from any other page the link opens the other page normally.
- [ ] EV1: a link whose section does not exist on the page, a link to another page, a link that opens in a new tab, and a click with a modifier key are left to the browser; a test covers each.
- [ ] EV1: existing `#` links, dialog links, back links and sticky subnav links behave as before (existing tests stay green).

## Blocked by

None (can start immediately)

