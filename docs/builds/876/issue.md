# Spec: Guild feedback round 2, 23 Dec, page by page (V32 to V68, GA1)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/876
Snapshot: 2026-12-23 23:00

### Intent

One spec, two lanes, following spec #854 (the general items of the same video). One code ticket goes through the build (the orphan script). The Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 (plus 991, 800 and 650 where desktop layout changes). Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole. GA1 is the last ticket.

Order rule (Stephen, 23 Dec): the Designer tickets start only after spec #830's Designer work (#831 to #840) and spec #854's Designer tickets (#861 to #867) are finished and live; one Designer session at a time. The code ticket builds now.

Refs: docs/feedback/images/2026-12-23b/refs.json

Live check: webflow

### Done-when

- #877: V37: the module covers `p`, `h1` to `h6`, `.orphan-free` and `[orphan-free]`; skips elements with child elements and `[ignore-orphan]`; writes through text nodes, never `innerHTML`; a second run changes nothing; one-word text is untouched. Unit tests for each case, failing before the module exists.
- #877: V37: it runs before the line-mask, SplitText and opticalAlign modules; a fixture with a line-masked heading still reveals line by line with the joined words on one line.
- #877: V37: the module returns early on a page with no matching elements and adds one call in the entry, per the module rules.
- #877: V37 (live, after release): the /rooms intro, the /offers hero intro (V54), the Zuma group dining text (V57) and the Garden Terrace page (V61) end on at least two words at 1440 and 390, matching the bug images' notes.

### Constraints

- Stephen's newest words win: V39 replaces the earlier "attribute already works, nothing to build" reading with a component; V55 follows Omar's rule after Stephen's decision (Lobby Bar and Garden Terrace booking buttons open the OpenTable link, #833 as written), so V55 has no build here.
- Native first (round 1 BK1, Stephen): links, new tabs, hiding and showing are Webflow settings and conditional visibility, not runtime code. The only new runtime code is the orphan script (V37), which Stephen asked for by name. V34's earlier `cmsItemLinks` change is dropped; the Designer removes the `data-cms-link-*` attributes from booking buttons instead.
- V37 ports Pier Point's orphan module: last two words of every `p`, `h1` to `h6`, `.orphan-free` and `[orphan-free]` joined by a no-break space; skips elements with child elements and `[ignore-orphan]`; writes through text nodes (never `innerHTML`, so text is never parsed as markup); runs before the line-mask, SplitText and opticalAlign modules so their split sees the final text; idempotent on a second run.
- V36 filters Meeting Venues on "Show on" containing Home (DECIDED, Stephen: "collection approach is fine"); it reuses the Show on field #863 (V10, V11) reworks, so it follows that ticket.
- V43 uses Legal Corporates fields per package (Image, Title, Intro, Details rich text) with a CSS rule drawing a line above every Details row; V45 keeps "Why teams choose" as one shared set (DECIDED, Stephen).
- V59: Webflow cannot change a field's type, so a new Rich Text "Info - Hours" replaces the Plain Text one after every item is copied and every binding moved.
- V60 sets "Group Dining - Enquire Link" to `/meetings#request-for-proposal` on The Lobby Bar, Garden Terrace, Pool Lounge and Solana Coffee (Omar's GA4 sheet, "fix before tagging").
- V66 hides CTAs without a destination through conditional visibility on their link field or prop, and a staging crawl for `#` and empty CTA hrefs; Pool Lounge and Solana booking buttons stay hidden until Omar answers (Messages to Omar).
- V68 runs the existing alt text pipeline with model `claude-haiku-5-5` (Stephen; the global model rule was updated 23 Dec): asset library first, CMS image fields only after the pipeline's one-item probe. Decorative images keep an empty alt and are listed.
- GA1 is built from round 1's GA1 notes (Omar's sheet "(Internal) The Guild Hotel - GA4 key event tracking plan"); anything in its transcript is added later. It tags the final buttons, so it runs after the other Designer tickets and after #833.
- Open PR #850 (spec #830 code) and spec #854's build touch `src/index.ts`; the orphan module adds one call there, so rebase on whichever lands first.
- Known red on the base commit: `pnpm run test:factory` has 10 failures on origin/main (copy-check CLI fixtures, area-notes size, page error check suite; same as #830 and #854). A ticket is not judged on those.

- Code: test what a visitor sees through the page DOM on the existing browser fixtures, starting with a test that fails on today's code. The orphan module gets unit cases (plain paragraph, heading, element with a child link skipped, `ignore-orphan` skipped, one-word text untouched, text with `<` and `&` stays text, second run changes nothing) and a fixture check that a line-masked heading still animates.
- Prior art: module tests beside existing `src/utils` tests; visual fixtures under `tests/visual/fixtures/`.
- Webflow tickets are checked live on staging against each item's notes and images.

### Entry points

_No response_

### Non-goals

- V33: Lottie hotel drawing is #840 (round 1); check only.
- V40, V41, V42, V45, V46, V53: covered by spec #854 or V43/V44 (see each item).
- V55, V58, V62, V63: covered by round 1 (#833, DO4, DO3); V62's ResortPass link waits on Omar.
- Pool Lounge and Solana booking destinations: waiting on Omar (Messages to Omar).
- A client guide to component variants in the Google Doc (V51): not asked.

### Tickets

- #877 Orphan script: no line ends on one word (V37) (open)

### Spec (as filed)

## Problem Statement

The page-by-page half of Omar's one-hour 23 Dec feedback video leaves faults on most pages of the Guild staging site: "Book your stay" opens a pop-up instead of the booking engine, last lines end on one word, content the client cannot edit (meeting spaces on the homepage, the rooms quiz photos, history timeline videos, the legal and corporate packages, blog highlight sections), links that open in the same tab or go nowhere, social links missing LinkedIn, hours that run together, a "legal packages" button with no link, a confusing component panel, a guidelines list whose numbers sit on their own line, 713 images with no alt text, and the GA4 tracking plan still untagged. Every item, in Omar's and Stephen's words with its live check, is in `docs/feedback/round-2026-12-23b.md` under "Part 2: page by page" (V32 to V68) and, for GA1, in `docs/feedback/round-2026-12-23.md`; images in `docs/feedback/images/2026-12-23b/`.

## Solution

One spec, two lanes, following spec #854 (the general items of the same video). One code ticket goes through the build (the orphan script). The Webflow tickets carry the `designer` label and run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 (plus 991, 800 and 650 where desktop layout changes). Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the document as a whole. GA1 is the last ticket.

Order rule (Stephen, 23 Dec): the Designer tickets start only after spec #830's Designer work (#831 to #840) and spec #854's Designer tickets (#861 to #867) are finished and live; one Designer session at a time. The code ticket builds now.

Refs: docs/feedback/images/2026-12-23b/refs.json

Live check: webflow

## User Stories

1. As a guest, I want "Book your stay" (hero and the floating phone button) to open the Marriott booking engine in a new tab, so that I book in one click (V32).
2. As a guest on the homepage, I want each dining panel's "book now" to go to that venue's booking, never to the venue page (V34).
3. As a guest on a phone, I want the Retail slide text to use its column, not a narrow strip (V35).
4. As the client, I want the homepage meeting spaces to come from the Meeting Venues CMS, so that I edit them where I edit venues (V36).
5. As a reader, I want no paragraph or heading ending on a single word anywhere on the site (V37, V54, V57, V61).
6. As the client, I want to change the rooms quiz base photos from the right-hand panel, without opening a component (V38).
7. As the client, I want a "Video Link" field on each history timeline photo in the right-hand panel (V39).
8. As the client, I want each tailored package on Legal and Corporate to be CMS fields I can fill per page, with tidy row lines (V43).
9. As a visitor, I want space between each package title and its text on desktop (V44).
10. As a reader, I want links inside article and page text underlined (V47).
11. As the client, I want blog photos and the highlight quote to disappear cleanly when I leave them empty (V48).
12. As a reader, I want the blog date centred, without the fixed "The Guild, a Tribute Portfolio Hotel" line (V49).
13. As a visitor, I want Instagram and LinkedIn only, in the footer, on Contact and in the menu (V50, V67).
14. As the client, I want every setting of "Split image text light" to say what it changes and in which layouts (V51).
15. As a visitor on /neighborhood, I want "legal packages" to take me to the packages on the Legal page (V52).
16. As a visitor, I want every link to another website to open in a new tab (V56).
17. As the client, I want to type hours with line breaks and see them on separate lines (V59).
18. As an event planner, I want "enquire" on the dining venue pages to open the Perfect Venue form (V60).
19. As a visitor, I want no Solana Coffee card in the "other dining" carousel while it has no page (V64).
20. As a visitor on /guidelines, I want each process number on the first line of its step, as designed (V65).
21. As a visitor, I want no button or link that goes nowhere (V66).
22. As a screen-reader user, I want every content image described (V68).
23. As Omar, I want the GA4 key events from my tracking sheet tagged, with GTM installed under consent and Perfect Venue forms tracked (GA1).

## Implementation Decisions

- Stephen's newest words win: V39 replaces the earlier "attribute already works, nothing to build" reading with a component; V55 follows Omar's rule after Stephen's decision (Lobby Bar and Garden Terrace booking buttons open the OpenTable link, #833 as written), so V55 has no build here.
- Native first (round 1 BK1, Stephen): links, new tabs, hiding and showing are Webflow settings and conditional visibility, not runtime code. The only new runtime code is the orphan script (V37), which Stephen asked for by name. V34's earlier `cmsItemLinks` change is dropped; the Designer removes the `data-cms-link-*` attributes from booking buttons instead.
- V37 ports Pier Point's orphan module: last two words of every `p`, `h1` to `h6`, `.orphan-free` and `[orphan-free]` joined by a no-break space; skips elements with child elements and `[ignore-orphan]`; writes through text nodes (never `innerHTML`, so text is never parsed as markup); runs before the line-mask, SplitText and opticalAlign modules so their split sees the final text; idempotent on a second run.
- V36 filters Meeting Venues on "Show on" containing Home (DECIDED, Stephen: "collection approach is fine"); it reuses the Show on field #863 (V10, V11) reworks, so it follows that ticket.
- V43 uses Legal Corporates fields per package (Image, Title, Intro, Details rich text) with a CSS rule drawing a line above every Details row; V45 keeps "Why teams choose" as one shared set (DECIDED, Stephen).
- V59: Webflow cannot change a field's type, so a new Rich Text "Info - Hours" replaces the Plain Text one after every item is copied and every binding moved.
- V60 sets "Group Dining - Enquire Link" to `/meetings#request-for-proposal` on The Lobby Bar, Garden Terrace, Pool Lounge and Solana Coffee (Omar's GA4 sheet, "fix before tagging").
- V66 hides CTAs without a destination through conditional visibility on their link field or prop, and a staging crawl for `#` and empty CTA hrefs; Pool Lounge and Solana booking buttons stay hidden until Omar answers (Messages to Omar).
- V68 runs the existing alt text pipeline with model `claude-haiku-5-5` (Stephen; the global model rule was updated 23 Dec): asset library first, CMS image fields only after the pipeline's one-item probe. Decorative images keep an empty alt and are listed.
- GA1 is built from round 1's GA1 notes (Omar's sheet "(Internal) The Guild Hotel - GA4 key event tracking plan"); anything in its transcript is added later. It tags the final buttons, so it runs after the other Designer tickets and after #833.
- Open PR #850 (spec #830 code) and spec #854's build touch `src/index.ts`; the orphan module adds one call there, so rebase on whichever lands first.
- Known red on the base commit: `pnpm run test:factory` has 10 failures on origin/main (copy-check CLI fixtures, area-notes size, page error check suite; same as #830 and #854). A ticket is not judged on those.

## Testing Decisions

- Code: test what a visitor sees through the page DOM on the existing browser fixtures, starting with a test that fails on today's code. The orphan module gets unit cases (plain paragraph, heading, element with a child link skipped, `ignore-orphan` skipped, one-word text untouched, text with `<` and `&` stays text, second run changes nothing) and a fixture check that a line-masked heading still animates.
- Prior art: module tests beside existing `src/utils` tests; visual fixtures under `tests/visual/fixtures/`.
- Webflow tickets are checked live on staging against each item's notes and images.

## Out of Scope

- V33: Lottie hotel drawing is #840 (round 1); check only.
- V40, V41, V42, V45, V46, V53: covered by spec #854 or V43/V44 (see each item).
- V55, V58, V62, V63: covered by round 1 (#833, DO4, DO3); V62's ResortPass link waits on Omar.
- Pool Lounge and Solana booking destinations: waiting on Omar (Messages to Omar).
- A client guide to component variants in the Google Doc (V51): not asked.

## Further Notes

Messages to Omar for this half are listed at the end of the round file; Stephen sends them himself.

#### Ticket #877: Orphan script: no line ends on one word (V37)

## Parent

#876

## What to build

No paragraph or heading on the site ends on a single word. Port Pier Point's orphan module (Stephen named it) as a runtime module that joins the last two words with a no-break space. Read V37, V54, V57 and V61 in `docs/feedback/round-2026-12-23b.md` first.

## Acceptance criteria

- [ ] V37: the module covers `p`, `h1` to `h6`, `.orphan-free` and `[orphan-free]`; skips elements with child elements and `[ignore-orphan]`; writes through text nodes, never `innerHTML`; a second run changes nothing; one-word text is untouched. Unit tests for each case, failing before the module exists.
- [ ] V37: it runs before the line-mask, SplitText and opticalAlign modules; a fixture with a line-masked heading still reveals line by line with the joined words on one line.
- [ ] V37: the module returns early on a page with no matching elements and adds one call in the entry, per the module rules.
- [ ] V37 (live, after release): the /rooms intro, the /offers hero intro (V54), the Zuma group dining text (V57) and the Garden Terrace page (V61) end on at least two words at 1440 and 390, matching the bug images' notes.

## Blocked by

None (can start immediately)

