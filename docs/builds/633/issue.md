# Spec: rooms quiz, results from the client's table (Q1 to Q8)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/633
Snapshot: 2026-12-08 16:17

### Intent

After step 3 the quiz shows exactly the client's main room for that answer set, then its alternate, as cards in the existing results grid. A card that needs more than one room shows a corner box like Neighbourhood's, e.g. "2x Rooms". On 5+ results, the intro text under "Our recommendations" gains a line and a link to the room block request, between "Back to the quiz" and "See all rooms". Every combination shows at least one card. Room pages get the sticky booking button the dining pages already have, pointing to Marriott. "Elevator proximity" becomes "Best value", and room guest counts match the client's figures.

### Done-when

- #634: Q1: for "Two guests / Business trip / Best value" the results show Cozy King first, then Guild Double, and no other room, at 390 and 1440 on /rooms.
- #634: Q1: for "3-4 guests / Business trip / Best value" (no alternate) only Guild Double shows, full width.
- #634: Q1: every one of the client table's 100 combinations resolves to at least one known room (unit check).
- #634: Q1: results no longer wait for CMS Nest or room tags; the closest and empty lines never show.
- #634: Q2: the four accessible rooms never show in quiz results.
- #634: Q5: for "3-4 guests / Couples getaway / Street view" the Guild City Level Loft card's count box reads "2x Rooms" and the Guild Loft Suite card shows no box.
- #634: Q5: for "5+ guests / Family & friends / Courtyard view" the Cozy Courtyard King card reads "3x Rooms".
- #634: Q6: the 5+ line shows for every 5+ result and for no other answer.
- #634: Q7: "City Level Below Ground" with alternate "Cozy King with a high-floor request" shows the Cozy King card with the box reading "High floor".
- #634: Q7: "Two Cozy Kings" shows the Cozy King card reading "2x Rooms"; "Guild Loft Suite plus Guild City Level Loft" shows both cards; "Room block" and "Two or more rooms" add no card.
- #634: Back to the quiz still clears answers and hides the count boxes and the 5+ line.
- #634: The existing rooms quiz tests are updated for the new behaviour (they assert tag matching and the closest and empty lines today: tests/visual/rooms-quiz.spec.ts and its fixture); typecheck and the rest stay green.

### Constraints

- Q1: the client's table ships in the site's code, keyed by the quiz option slugs (Stephen, 8 Dec: recommended and accepted with "Yes, write it"; changing a result later needs us). After step 3 the quiz shows the main room's card first and the alternate's card second, and hides the rest. Cards are identified by the room each card links to. Results no longer depend on room tags or CMS Nest. Where the table has no alternate, the main card shows alone, full width as an odd card does today. The closest and empty lines can no longer occur.
- Q1 room mapping: the client's room ids match the Rooms CMS slugs. The client's option labels map to the option slugs (case and "&" handled).
- Q2: the four accessible rooms are not in the table, so they do not appear in quiz results until the client answers.
- Q3: the Quiz Options item "Elevator proximity" becomes "Best value", slug `best-value`, same item, image and sort order.
- Q4: Max Guests on the ten rooms set to the client's figures (Two Bedroom Loft Suite 6 to 5, Guild City Level Loft 3 to 2, Cozy Courtyard Queen 4 to 2). Guest labels change only where they contradict: Two Bedroom Loft Suite "2-4 Guests" to "Up to 5 Guests", City Level Below Ground "2 to 4 Guests" to "2 Guests".
- Q5: each room card carries a corner box element, built in the Designer in the Neighbourhood box's class family (`overlay-detail-panel-modal_item-arrow` look: dark red square top right), hidden by default. The quiz fills it with the count ("2x Rooms", "3x Rooms") and shows it only on a card whose result needs more than one room. Taste item: whether it shows always or on hover; Stephen's relay says "hover", the Neighbourhood box shows on hover. Default: on hover on desktop, always on touch.
- Q6: an element in the recommendations intro, between "Back to the quiz" and "See all rooms", hidden by default, shown only when the guest answer is 5+. It holds a short line and a link to the room block request. The link's URL is set in the Designer (today the client's Marriott request form from the JSON) so it can change without a release. Copy default: "Travelling as a larger group? Request a room block." Taste item.
- Q7: text-only alternates. "Room block" and "Two or more rooms" (5+ rows only): no second card; the Q6 line covers them. "X with a high-floor request": X's card, with the corner box reading "High floor". "Two Cozy Kings" and "Two Cozy Courtyard Queens": that room's card with "2x Rooms". "Guild Loft Suite plus Guild City Level Loft": both cards.
- Q8: the Rooms template gets the dining pages' sticky booking button (the existing sticky CTA module, scoped to that template), linking to the hotel's general Marriott page (Stephen, 8 Dec: "General booking page"): https://www.marriott.com/en-us/hotels/santx-the-guild-hotel-san-diego-downtown-a-tribute-portfolio-hotel/overview/ . Set in the Designer so it can change without a release.
- CMS writes (Q3, Q4) through the Data API; elements (Q5, Q6, Q8) in the Designer; one staging publish after the release.

- The quiz's existing visual test and fixture are the seam: for a sample of combinations from the client's table (a single, a 2x main with a single alternate, a no-alternate row, a high-floor alternate, a "plus" alternate, a 5+ row), assert which cards show and in what order, which count boxes show and their text, and that the 5+ line shows only for 5+. A unit check that every one of the 100 table keys resolves to at least one known room slug.
- Live check after release and publish: /rooms at 390 and 1440 for the same sample, and one room page for the sticky button.

### Entry points

_No response_

### Non-goals

- A CMS-editable results table (code for now, Stephen 8 Dec).
- Live availability: room pages are not connected to bookings (Omar: always show both, no fallback).
- Removing the now-unused Quiz options field and CMS Nest wiring: left in place.
- The future 10+ rooms meetings link: swapped in the Designer when Omar sends it.

### Tickets

- #634 Quiz shows the client's main room and alternate, with room counts and the 5+ line (Q1, Q2, Q5 to Q7) (open)

### Spec (as filed)

## Open questions

1. Q2, for Omar: the four accessible rooms (Society King, Artisan King, Apprentice Queen ADA, Apprentice King ADA) are not in the client's table. Should they appear in the quiz, and for which answers? Omar has asked the client (Stephen, 8 Dec: "he's asked them already. We can move on"). Build without it: the accessible rooms stay out of quiz results; adding them later is a table change.
2. ~~Q8: which Marriott link?~~ Answered (Stephen, 8 Dec): the hotel's general booking page.

## Scope ledger (for Stephen's change list to Omar)

- In the original brief: Q3 (rename option), Q4 (guest counts).
- Extra, asked for after the brief: Q1 (results from the client's table, main room plus alternate), Q5 (room count box), Q6 (5+ line and room block link), Q7 (text-only alternates).
- For Stephen to judge: Q8 (sticky booking on room pages; booking from rooms was partly in the brief).

## Problem Statement

The /rooms quiz picks rooms by matching placeholder tags, so a visitor can get one to five rooms that have little to do with the hotel's advice. The client has sent a table of all 100 answer combinations, each naming a main room, how many of it to book, and an alternate. Omar then answered our questions in a Loom ("Updating Rooms Quiz Booking and Tables", 8 Dec), relayed by Stephen:

- "we should always show both, the primary and the alternate, so we don't need to have a fallback or anything."
- On 2x and 3x: "have a hover which shows 2x or 3x, so it's clear this is how many [rooms] you'll have to book", like the corner box on Neighbourhood, e.g. "2x Rooms".
- On alternates that aren't rooms: "we'll get a meetings request link, which will allow them to book 10+ rooms. We can just use a link for now, and we'll change that later on."
- On 5+: a call to action under the recommendations text, linking to the room block request, between "Back to the quiz" and "See all rooms".
- On room pages: "that sticky booking link that we have on some of the other internal pages, which only shows after you scroll down a certain amount of distance - this will take you to an external link for Marriott."

Omar also suggested one sentence above the results such as "Since you have 4 guests, we recommend 2x of this room". Stephen, 8 Dec: that line cannot work, because the main room and the alternate often need different counts (3-4 guests, Street View: 2 x Guild City Level Loft, but the alternate Guild Loft Suite sleeps 4 alone). So the count goes on each card, and only the 5+ line changes the shared text. This overrides Omar's suggested wording.

Client files: `docs/specs/rooms-quiz-lookup/` (PDF, JSON, CSV). Reference images: below.

Refs: docs/specs/rooms-quiz-lookup/refs/refs.json

## Solution

After step 3 the quiz shows exactly the client's main room for that answer set, then its alternate, as cards in the existing results grid. A card that needs more than one room shows a corner box like Neighbourhood's, e.g. "2x Rooms". On 5+ results, the intro text under "Our recommendations" gains a line and a link to the room block request, between "Back to the quiz" and "See all rooms". Every combination shows at least one card. Room pages get the sticky booking button the dining pages already have, pointing to Marriott. "Elevator proximity" becomes "Best value", and room guest counts match the client's figures.

## User Stories

1. As a visitor finishing the quiz, I want to see the room the hotel recommends for my answers, so that I can trust the quiz.
2. As a visitor, I want to see a second option beside it, so that I have a choice.
3. As a visitor in a group, I want each card to tell me how many of that room I need to book, so that I book enough rooms.
4. As a visitor with 5 or more guests, I want a link to request a room block, so that I can book for a large group.
5. As a visitor, I want every combination of answers to give me a result, so that I never reach a dead end.
6. As a visitor, I want to choose "Best value" as what matters most.
7. As a visitor, I want each room card to show how many guests it really sleeps.
8. As a visitor reading a room page, I want a booking button that stays in reach once I scroll, so that I can book when I'm ready.
9. As the client, I want to change the room block link later without a developer, since a new meetings link is coming.

## Implementation Decisions

- Q1: the client's table ships in the site's code, keyed by the quiz option slugs (Stephen, 8 Dec: recommended and accepted with "Yes, write it"; changing a result later needs us). After step 3 the quiz shows the main room's card first and the alternate's card second, and hides the rest. Cards are identified by the room each card links to. Results no longer depend on room tags or CMS Nest. Where the table has no alternate, the main card shows alone, full width as an odd card does today. The closest and empty lines can no longer occur.
- Q1 room mapping: the client's room ids match the Rooms CMS slugs. The client's option labels map to the option slugs (case and "&" handled).
- Q2: the four accessible rooms are not in the table, so they do not appear in quiz results until the client answers.
- Q3: the Quiz Options item "Elevator proximity" becomes "Best value", slug `best-value`, same item, image and sort order.
- Q4: Max Guests on the ten rooms set to the client's figures (Two Bedroom Loft Suite 6 to 5, Guild City Level Loft 3 to 2, Cozy Courtyard Queen 4 to 2). Guest labels change only where they contradict: Two Bedroom Loft Suite "2-4 Guests" to "Up to 5 Guests", City Level Below Ground "2 to 4 Guests" to "2 Guests".
- Q5: each room card carries a corner box element, built in the Designer in the Neighbourhood box's class family (`overlay-detail-panel-modal_item-arrow` look: dark red square top right), hidden by default. The quiz fills it with the count ("2x Rooms", "3x Rooms") and shows it only on a card whose result needs more than one room. Taste item: whether it shows always or on hover; Stephen's relay says "hover", the Neighbourhood box shows on hover. Default: on hover on desktop, always on touch.
- Q6: an element in the recommendations intro, between "Back to the quiz" and "See all rooms", hidden by default, shown only when the guest answer is 5+. It holds a short line and a link to the room block request. The link's URL is set in the Designer (today the client's Marriott request form from the JSON) so it can change without a release. Copy default: "Travelling as a larger group? Request a room block." Taste item.
- Q7: text-only alternates. "Room block" and "Two or more rooms" (5+ rows only): no second card; the Q6 line covers them. "X with a high-floor request": X's card, with the corner box reading "High floor". "Two Cozy Kings" and "Two Cozy Courtyard Queens": that room's card with "2x Rooms". "Guild Loft Suite plus Guild City Level Loft": both cards.
- Q8: the Rooms template gets the dining pages' sticky booking button (the existing sticky CTA module, scoped to that template), linking to the hotel's general Marriott page (Stephen, 8 Dec: "General booking page"): https://www.marriott.com/en-us/hotels/santx-the-guild-hotel-san-diego-downtown-a-tribute-portfolio-hotel/overview/ . Set in the Designer so it can change without a release.
- CMS writes (Q3, Q4) through the Data API; elements (Q5, Q6, Q8) in the Designer; one staging publish after the release.

## Testing Decisions

- The quiz's existing visual test and fixture are the seam: for a sample of combinations from the client's table (a single, a 2x main with a single alternate, a no-alternate row, a high-floor alternate, a "plus" alternate, a 5+ row), assert which cards show and in what order, which count boxes show and their text, and that the 5+ line shows only for 5+. A unit check that every one of the 100 table keys resolves to at least one known room slug.
- Live check after release and publish: /rooms at 390 and 1440 for the same sample, and one room page for the sticky button.

## Out of Scope

- A CMS-editable results table (code for now, Stephen 8 Dec).
- Live availability: room pages are not connected to bookings (Omar: always show both, no fallback).
- Removing the now-unused Quiz options field and CMS Nest wiring: left in place.
- The future 10+ rooms meetings link: swapped in the Designer when Omar sends it.

## Further Notes

Q2 does not block the build or merge.

#### Ticket #634: Quiz shows the client's main room and alternate, with room counts and the 5+ line (Q1, Q2, Q5 to Q7)

## Parent

#633

## What to build

After step 3, the /rooms quiz shows the client's main room for the three answers, then its alternate, from the client's table; cards needing more than one room show their count in the corner box; 5+ answers reveal the room block line. Read the spec's Problem Statement quotes and Implementation Decisions Q1, Q2, Q5, Q6 and Q7 first. Client table: `docs/specs/rooms-quiz-lookup/lookup-data.json`.

DOM contract to add to the quiz (the Designer ticket builds the elements; until then they may be missing, and the quiz must still show the right cards):
- count box: one element inside each room card, hidden by default; the quiz writes its text and shows it.
- 5+ line: one element in the recommendations intro, hidden by default; shown only for the 5+ answer.
Name the attributes in the module's contract comment and in the runtime modules reference.

## Acceptance criteria

- [ ] Q1: for "Two guests / Business trip / Best value" the results show Cozy King first, then Guild Double, and no other room, at 390 and 1440 on /rooms.
- [ ] Q1: for "3-4 guests / Business trip / Best value" (no alternate) only Guild Double shows, full width.
- [ ] Q1: every one of the client table's 100 combinations resolves to at least one known room (unit check).
- [ ] Q1: results no longer wait for CMS Nest or room tags; the closest and empty lines never show.
- [ ] Q2: the four accessible rooms never show in quiz results.
- [ ] Q5: for "3-4 guests / Couples getaway / Street view" the Guild City Level Loft card's count box reads "2x Rooms" and the Guild Loft Suite card shows no box.
- [ ] Q5: for "5+ guests / Family & friends / Courtyard view" the Cozy Courtyard King card reads "3x Rooms".
- [ ] Q6: the 5+ line shows for every 5+ result and for no other answer.
- [ ] Q7: "City Level Below Ground" with alternate "Cozy King with a high-floor request" shows the Cozy King card with the box reading "High floor".
- [ ] Q7: "Two Cozy Kings" shows the Cozy King card reading "2x Rooms"; "Guild Loft Suite plus Guild City Level Loft" shows both cards; "Room block" and "Two or more rooms" add no card.
- [ ] Back to the quiz still clears answers and hides the count boxes and the 5+ line.
- [ ] The existing rooms quiz tests are updated for the new behaviour (they assert tag matching and the closest and empty lines today: tests/visual/rooms-quiz.spec.ts and its fixture); typecheck and the rest stay green.

## Blocked by

None (can start immediately)

