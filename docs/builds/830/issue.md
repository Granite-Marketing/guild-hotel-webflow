# Spec: Guild feedback round, 23 Dec (PC1, D1, E1, DO4, R1 and 22 more)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/830
Snapshot: 2026-12-23 18:03

### Intent

One round, two lanes. Three code tickets (RQ3, BK1 clean-up, E3) go through the build. Ten Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 (plus 991, 800, 650 where desktop layout changes). Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole. Priority order: tier 1 (blockers) first, then 2, 3, 4.

Cap: $40


Live check: webflow

### Done-when

- #841: RQ3: the rooms quiz module has no handling of `data-rooms-quiz-group`, and the quiz works the same when the element is absent.
- #841: RQ3: the rooms quiz fixture no longer has the room block line; a 5+ guests result in the fixture shows the Two Bedroom Loft Suite with "back to the quiz" and "see all rooms" only.
- #841: Approved pinned test changes: `tests/visual/rooms-quiz.spec.ts` and `tests/visual/fixtures/rooms-quiz.html` drop the group line expectations; every other rooms quiz test stays green.
- #841: `pnpm run check` and `pnpm run build` pass.
- #842: BK1: the bookingLinks module, its call in the entry file and the repo copy of the unlinked-booking CSS are gone; any reference doc naming them is updated.
- #842: BK1: approved pinned test deletions: `tests/visual/booking-links.spec.ts` and `tests/factory/booking-links.test.mjs`; any fixture entry importing the module is updated.
- #842: `pnpm run check`, `pnpm run build` and the remaining visual tests pass; factory tests show no new failure beyond the 10 known on main.
- #842: The PR body says: release this only after the Designer BK1 ticket is live on staging.
- #843: E3: a headless test at 390 reproduces today's fault first (time to arrive or final offset) on a fixture with a long distance anchor and content that shifts as it loads; it fails on today's code.
- #843: E3: after the fix, the same anchor arrives within 1 second and its target top sits clear of the fixed nav within 4px, at 390 and 1440.
- #843: E3: subnav, dialog, rooms quiz and menu links keep their own handling (existing tests green).
- #843: If the fault cannot be reproduced, the ticket reports what was tried and changes nothing.

### Constraints

- Stephen's newest words win over older rules: RQ3 removes the room block line (overrides his 16 Dec "keep it"); MT2 puts only the page part in "SEO - Meta Title" with the suffix typed once in each template (overrides the 27 Nov full-title setup; update that SEO doc); BK1 moves booking buttons to native links plus conditional visibility (replaces the bookingLinks module and the unlinked-booking CSS of #828); DO3 keeps Solana last in the booking pop-up (overrides DO2 of 16 Dec).
- DO4 assumption (Stephen's question still open): The Lobby Bar and Garden Terrace get the OpenTable tracking link in "Booking - External Link", so every booking button for them opens OpenTable in a new tab, like Zuma. The multi widget sits in the `#booking` section of their item pages for nav anchors. If the answer turns out to be "jump to the on-page widget", those buttons link to the item page `#booking` instead; a one-field change per item.
- BK1 order: the Designer switch goes live before the code clean-up release reaches the footer URL. The bookingLinks module returns early once no `data-booking-link` remains, so the old bundle is harmless meanwhile. Non-dining uses of `data-booking-link` (Wellness external button, hero component prop) move to the same native pattern.
- Empty-list hiding (CA1a, BH1) uses CSS `:has(.w-dyn-empty)` in an HTML embed on the pages that use it, where Webflow conditional visibility cannot reach a parent; MM1 uses native conditional visibility on the layouts field.
- PC1: fields come from Omar's Trello card description (the "Your Privacy Choices" card on the Guild-Dev-QA board, read in the signed-in browser). Page text stays Omar's. The opt-out button calls the Usercentrics UI API loaded by Omar's site-wide script; GPC is already on (Omar).
- R1: 301 rules go into Webflow's site settings now; connecting theguildhotel.com is a launch step outside this spec. Every target must return 200 on staging before it goes in.
- HA1: native Webflow Lottie element with the file in the notes' source folder, play once on view, hold the last frame, reduced motion shows the last frame.
- Known red on the base commit: `pnpm run test:factory` has 10 failures on origin/main (copy-check CLI fixtures, area-notes size, page error check suite); typecheck is clean. A ticket is not judged on those.

- Test what a visitor sees through the page DOM on the existing browser fixtures, never internals. Each code fix starts with a test that fails on today's code.
- RQ3 updates the rooms quiz spec and fixture (approved pinned changes: `tests/visual/rooms-quiz.spec.ts`, `tests/visual/fixtures/rooms-quiz.html`).
- BK1 deletes the booking link tests (approved: `tests/visual/booking-links.spec.ts`, `tests/factory/booking-links.test.mjs`) and any fixture entry importing the module.
- E3 reproduces the slow or jumpy scroll at 390 in a headless browser first; if it cannot be reproduced, the ticket reports what was tried instead of shipping a guess.
- Webflow tickets are checked live on staging against each item's notes and images.

### Entry points

_No response_

### Non-goals

- GA1 (GA4 tagging, GTM, Perfect Venue tracking): waits on the transcript; its own spec with the 1-hour video items.
- ResortPass link for Pool Lounge (spec #692, waiting on the client) and the new hotel booking link.
- Influencer form (Omar: not now).
- Connecting theguildhotel.com and guildsandiego.com to Webflow, and the launch-day hop test (R1 notes).
- Rewriting template text on happenings and wellness events pages (R2 lists them for Omar).
- Social URLs: those links stay hidden until Omar sends them (CA1b).
- FT1 form tests: done 23 Dec.

### Tickets

- #841 Rooms quiz drops the room block line (RQ3) (open)
- #842 Remove the booking links module and its CSS (BK1 clean-up) (open)
- #843 Anchor links arrive quickly on phones (E3) (open)

### Spec (as filed)

## Problem Statement

The client's 23 Dec feedback round (through Omar, Trello cards and Loom notes) leaves the Guild staging site with launch blockers and visible faults: no privacy request form, the Lobby Bar's printed URL 404s, no OpenTable booking on The Lobby Bar and Garden Terrace, no redirect map from the old site, the wrong dining order, mixed meta title suffixes, booking buttons shown and hidden by custom code, empty sections on content-light pages, and a run of layout and polish items. Every item, in the client's and Stephen's words, is in `docs/feedback/round-2026-12-23.md`, images in `docs/feedback/images/2026-12-23/`.

## Solution

One round, two lanes. Three code tickets (RQ3, BK1 clean-up, E3) go through the build. Ten Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 (plus 991, 800, 650 where desktop layout changes). Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole. Priority order: tier 1 (blockers) first, then 2, 3, 4.

Cap: $40


Live check: webflow

## User Stories

1. As a California visitor, I want a privacy request form on /your-privacy-choices, so that I can ask for a copy, deletion, correction or opt-out without an account (PC1).
2. As a visitor, I want a "do not sell or share" button that opens the Usercentrics choices, so that I can opt out in one click (PC1).
3. As the hotel, I want privacy requests to reach outreach@oramhotels.com and Omar, so that none are lost (PC1).
4. As the client, I want a switch on a Dining item that hides Discover more, so that Solana, which has no inside page, shows only what works (D1).
5. As a guest holding printed material, I want /dining/lobbybar to open The Lobby Bar, so that the printed URL works (E1).
6. As the client, I want "The Lobby Bar" everywhere the venue is named, so that the brand is consistent (E1).
7. As a diner, I want to book The Lobby Bar or Garden Terrace through OpenTable on the venue page and from every Reserve button, so that I can book a table (DO4).
8. As a visitor from the old site, I want old URLs to land on the matching new page, so that links and search results keep working (R1).
9. As a visitor, I want the new GUILD HOTEL, SAN DIEGO logo in the nav (N2).
10. As the client, I want venues ordered The Lobby Bar, Zuma, Garden Terrace, Pool Lounge, Solana last, and Solana out of the footer (DO3).
11. As a visitor on /arts, I want no empty "No items found." block (CA1a).
12. As a visitor, I want no footer or social link that goes nowhere (CA1b).
13. As a reader, I want "Wellness" spelled correctly in the blog carousel (TY1).
14. As the hotel, I want the Two Bedroom Loft Suite never called a penthouse (R2).
15. As the client, I want every page title to end "| The Guild Hotel, San Diego", built the same way on every CMS template (MT1, MT2).
16. As Stephen, I want booking buttons linked and hidden natively, so that the Designer shows what ships and no custom code decides it (BK1).
17. As a visitor opening the menu, I want the links centred vertically (N1).
18. As an event planner, I want the Perfect Venue form centred under a "request a proposal" heading (E2).
19. As a phone visitor, I want anchor links to reach their section quickly and land in the right place (E3).
20. As a group of 5+, I want quiz results without the room block line (RQ3).
21. As a visitor opening a meeting venue with no layouts, I want no empty "Layout Options" heading or furniture note (MM1).
22. As a reader, I want no empty "More around town" section on a blog, happening or wellness event page (BH1).
23. As a visitor on /happenings, I want no tab bar with a single tab (CA1c).
24. As a form user, I want dropdown options in sentence case (FM1) and short paired fields side by side on phones (FM2).
25. As a homepage visitor, I want the hotel drawing to draw itself once as it scrolls into view (HA1).
26. As a visitor without JavaScript, I want the right email address and subject in every mailto (EM1).

## Implementation Decisions

- Stephen's newest words win over older rules: RQ3 removes the room block line (overrides his 16 Dec "keep it"); MT2 puts only the page part in "SEO - Meta Title" with the suffix typed once in each template (overrides the 27 Nov full-title setup; update that SEO doc); BK1 moves booking buttons to native links plus conditional visibility (replaces the bookingLinks module and the unlinked-booking CSS of #828); DO3 keeps Solana last in the booking pop-up (overrides DO2 of 16 Dec).
- DO4 assumption (Stephen's question still open): The Lobby Bar and Garden Terrace get the OpenTable tracking link in "Booking - External Link", so every booking button for them opens OpenTable in a new tab, like Zuma. The multi widget sits in the `#booking` section of their item pages for nav anchors. If the answer turns out to be "jump to the on-page widget", those buttons link to the item page `#booking` instead; a one-field change per item.
- BK1 order: the Designer switch goes live before the code clean-up release reaches the footer URL. The bookingLinks module returns early once no `data-booking-link` remains, so the old bundle is harmless meanwhile. Non-dining uses of `data-booking-link` (Wellness external button, hero component prop) move to the same native pattern.
- Empty-list hiding (CA1a, BH1) uses CSS `:has(.w-dyn-empty)` in an HTML embed on the pages that use it, where Webflow conditional visibility cannot reach a parent; MM1 uses native conditional visibility on the layouts field.
- PC1: fields come from Omar's Trello card description (the "Your Privacy Choices" card on the Guild-Dev-QA board, read in the signed-in browser). Page text stays Omar's. The opt-out button calls the Usercentrics UI API loaded by Omar's site-wide script; GPC is already on (Omar).
- R1: 301 rules go into Webflow's site settings now; connecting theguildhotel.com is a launch step outside this spec. Every target must return 200 on staging before it goes in.
- HA1: native Webflow Lottie element with the file in the notes' source folder, play once on view, hold the last frame, reduced motion shows the last frame.
- Known red on the base commit: `pnpm run test:factory` has 10 failures on origin/main (copy-check CLI fixtures, area-notes size, page error check suite); typecheck is clean. A ticket is not judged on those.

## Testing Decisions

- Test what a visitor sees through the page DOM on the existing browser fixtures, never internals. Each code fix starts with a test that fails on today's code.
- RQ3 updates the rooms quiz spec and fixture (approved pinned changes: `tests/visual/rooms-quiz.spec.ts`, `tests/visual/fixtures/rooms-quiz.html`).
- BK1 deletes the booking link tests (approved: `tests/visual/booking-links.spec.ts`, `tests/factory/booking-links.test.mjs`) and any fixture entry importing the module.
- E3 reproduces the slow or jumpy scroll at 390 in a headless browser first; if it cannot be reproduced, the ticket reports what was tried instead of shipping a guess.
- Webflow tickets are checked live on staging against each item's notes and images.

## Out of Scope

- GA1 (GA4 tagging, GTM, Perfect Venue tracking): waits on the transcript; its own spec with the 1-hour video items.
- ResortPass link for Pool Lounge (spec #692, waiting on the client) and the new hotel booking link.
- Influencer form (Omar: not now).
- Connecting theguildhotel.com and guildsandiego.com to Webflow, and the launch-day hop test (R1 notes).
- Rewriting template text on happenings and wellness events pages (R2 lists them for Omar).
- Social URLs: those links stay hidden until Omar sends them (CA1b).
- FT1 form tests: done 23 Dec.

## Further Notes

- The code lane reaches staging through a normal release after merge; the live check runs after that release and after the Designer lane publishes.
- Reference rows N1, N2 and MM1 belong to Designer tickets.

#### Ticket #841: Rooms quiz drops the room block line (RQ3)

## Parent

#830

## What to build

Read RQ3 in `docs/feedback/round-2026-12-23.md` first. The rooms quiz no longer shows or handles the room block line on 5+ guests results (Stephen, 23 Dec, overrides his 16 Dec decision). The Designer ticket deletes the element; this removes the code and tests that only serve it.

## Acceptance criteria

- [ ] RQ3: the rooms quiz module has no handling of `data-rooms-quiz-group`, and the quiz works the same when the element is absent.
- [ ] RQ3: the rooms quiz fixture no longer has the room block line; a 5+ guests result in the fixture shows the Two Bedroom Loft Suite with "back to the quiz" and "see all rooms" only.
- [ ] Approved pinned test changes: `tests/visual/rooms-quiz.spec.ts` and `tests/visual/fixtures/rooms-quiz.html` drop the group line expectations; every other rooms quiz test stays green.
- [ ] `pnpm run check` and `pnpm run build` pass.

## Blocked by

None (can start immediately)

#### Ticket #842: Remove the booking links module and its CSS (BK1 clean-up)

## Parent

#830

## What to build

Read BK1 in `docs/feedback/round-2026-12-23.md` first. Booking buttons move to native links and conditional visibility in the Designer; this removes the custom code that used to link and hide them.

## Acceptance criteria

- [ ] BK1: the bookingLinks module, its call in the entry file and the repo copy of the unlinked-booking CSS are gone; any reference doc naming them is updated.
- [ ] BK1: approved pinned test deletions: `tests/visual/booking-links.spec.ts` and `tests/factory/booking-links.test.mjs`; any fixture entry importing the module is updated.
- [ ] `pnpm run check`, `pnpm run build` and the remaining visual tests pass; factory tests show no new failure beyond the 10 known on main.
- [ ] The PR body says: release this only after the Designer BK1 ticket is live on staging.

## Blocked by

None (can start immediately)

#### Ticket #843: Anchor links arrive quickly on phones (E3)

## Parent

#830

## What to build

Read E3 in `docs/feedback/round-2026-12-23.md` first. Anchor links reach their section quickly and land in the right place on phones. Taste item: how fast.

## Acceptance criteria

- [ ] E3: a headless test at 390 reproduces today's fault first (time to arrive or final offset) on a fixture with a long distance anchor and content that shifts as it loads; it fails on today's code.
- [ ] E3: after the fix, the same anchor arrives within 1 second and its target top sits clear of the fixed nav within 4px, at 390 and 1440.
- [ ] E3: subnav, dialog, rooms quiz and menu links keep their own handling (existing tests green).
- [ ] If the fault cannot be reproduced, the ticket reports what was tried and changes nothing.

## Blocked by

None (can start immediately)

### Clarifications

Answered escalations; each amends the criteria above.

- 2026-12-23: The visual reviewer flagged a P0 because the spec's Refs line points at reference images that no Done-when line cites. Should the code tickets (RQ3, BK1, E3) be judged without reference images? Answer: Answered by a check, not by Stephen: refs.json holds only MM1, N1 and N2, all Designer-lane items; none of the code tickets #841, #842, #843 or their criteria cite them. Judge the code tickets without reference images; the Refs line applies to the Designer session only, so an uncited reference is not a finding for this build.
- 2026-12-23: **Can I take the reference image line off this spec?** The three code fixes are built, tested and look right on screen, but the pipeline refuses to pass the visual check because the spec points at thr Answer: Yes, remove it (Recommended): remove the Refs line from the spec here and on GitHub; the images stay for the Designer session.
