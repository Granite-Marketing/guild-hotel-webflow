# Spec: Trello round 9 Dec (DN1, GM1, RC2, BL1, BL2, press, FT1, FN1)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/706
Snapshot: 2026-12-09 17:36

### Intent

One round. Two code tickets (the sticky Book behaviour and the press excerpt script) go through the build; everything else is Webflow work with the `designer` label, run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

Live check: webflow

### Done-when

- #707: GM1: at 390 on /, the sticky Book button is hidden at the top of the page and appears docked bottom-centre after scrolling the set distance; the hero's Book button stays in the hero.
- #707: GM1: at 390, tapping the sticky Book button opens the booking menu (stay, table, event, appointment).
- #707: GM1: at 390, the sticky Book button hides when the booking CTA or footer comes into view and returns when scrolling back up.
- #707: GM1: at 1440 on /, no sticky Book button shows.
- #707: GM1 (taste): the scroll distance before it appears; start at roughly the hero's height.
- #707: Existing sticky CTA tests stay green; a new test covers the component's show, hide and desktop-absent behaviour on a fixture.
- #707: No console errors on /.
- #708: PR1: run with no flags, the script reads the Press CMS and writes the review sheet; it changes nothing in the CMS.
- #708: PR1: on saved article HTML fixtures, the proposed sentence is copied word for word from the article (a test fails if any character differs) and is the first sentence that names the Guild, Zuma or the artist programme.
- #708: PR1: an item whose paragraph is already a sentence is not listed.
- #708: PR1: a page that blocks a plain fetch is retried through Zyte; with no Zyte key set, the script says the key is missing and lists the item instead of failing.
- #708: PR1: a dead link (404, no article text) is listed with its reason, never filled.
- #708: PR1: the apply step writes only rows marked approved in the sheet, and publishes only with its own publish flag.

### Constraints

- DN1: a Google Doc (or Sheet if screenshots fit better) built from the live staging site: one entry per day/night section across every page, with page, screenshot (day and night) and the fields that change. It replaces the earlier PDF whose images did not load. Stephen records the video himself. Done last, after the other Designer tickets, so screenshots are current.
- GM1 (Stephen: "keep on the homepage for now ... build it as a component, so I can add it anywhere"): a new "Sticky Book" component, placed on the home page only. Its button links to the booking menu (`#book`, the Booking Menu's dialog). Code: reuse the existing sticky CTA module's docking and hiding (it already docks the Dinings, Wellness and Rooms hero buttons and hides at the closing sections); a component carrying the attribute shows docked bottom-centre on phones once the page has scrolled a set distance, hides at the booking CTA and footer, and never shows at desktop widths. The hero's own Book button is untouched. The scroll distance is a taste item.
- RC2 (Stephen: "We definitely used to have icons"; overrides the repo notes that said desktop never had them): place the two supplied icons (guests: people; size: square with corner arrows; 32x32, cream) beside "# Guests" and the size on the room card meta row at every width, matching the Figma frame, and remove the temporary drawn icons from the site head CSS (mobile variant overrides). The room cards have no icon element today.
- BL1 (Stephen: "It's a component that's fucked, so you need to fix the component"): fix the Split Image Text Compact component itself (structure, classes or variant), not per-page instances. Seen on the Blog item "Holiday Parties" and the item "Mindful dining night".
- BL2 (supersedes PK1; Stephen: "Conditional visibility should just be a default whenever we're building CMS pages"): on every CMS template that is a real page (Blog, Happenings, Packages, Wellness Experiences, Dinings, Rooms, Legal & Corporate, Artists and any other), every element or component instance bound to an optional field shows only when that field is set: bind the component's Show Section prop to the field, or wrap the instance in a Div with an "is set" rule where the prop cannot be bound. #601 (C6) only did empty lists and galleries; its check passed without touching components, which is why this ticket demands an inventory and per-template proof.
- PS1 / PR2 / PR3: on /press cards only, a black overlay at 15 to 20% on card photos (taste: exact value); Thrillist and Brides logos uploaded to their items from Omar's SVGs; no logo shows the outlet name in Sackers, cream; no image makes the image box army green.
- PR1 (Stephen: "Sounds good"; Zyte for blocked pages): a local script lists every Press item whose paragraph is empty or only the outlet name, reads the linked article (directly, or through Zyte with the key from Stephen's environment when blocked), and proposes the first sentence about the Guild, Zuma or the artist programme, copied word for word, at most about 30 words. It writes a review sheet; it writes to the CMS only from an approved sheet, and publishes only when asked. Omar's existing sentences stay. Dead links are listed, not filled. On 7 Dec our press wording script set that line to the outlet name: nothing was AI-written.
- FT1: the Legal page's link label reads "Legal & Trial Teams" in the footer and any other menu that names it; URL, page title and hero heading unchanged.
- FN1 (Stephen: "Rename to Gatch"; overrides the 26 Nov decision to keep the name "Gatchtest"): the body font family is named "Gatch" (400 and 500, the purchased files already live), every style and the body font variable use it, and "Gatchtest" is removed. No other weights added.

- Code tickets are tested on fixtures, as the sticky CTA and existing script tests do: the sticky Book behaviour through the page's DOM (docked after the scroll distance on phones, hidden at the closing sections, absent on desktop, opens the booking menu); the press script on saved article HTML (picks the first matching sentence word for word, never rewrites, lists unreadable links, writes nothing without an approved sheet).
- Designer tickets are checked live on staging at 390 and 1440 (and 991, 800, 650 when a desktop layout changes), against the item's notes and images.
- BL2's proof is emptying each optional field on one real item per template, publishing staging, and checking the page, then restoring the content.

### Entry points

_No response_

### Non-goals

- GM2: mobile nav filling the screen height. Waits on Omar's Figma design.
- RC1: dimensions shown twice. Fixed by #586; Stephen checked it off on 9 Dec.
- RQ1: the rooms quiz Designer work (#635). Checked 9 Dec: every criterion is ticked and live-checked on 8 Dec; only the issue is still open.
- HX1: the hexagon panel and gallery video option. Done (#429, D7); Zuma's home panel and /history play their videos.
- Extra Gatch weights from the purchase (not asked).
- The day/night video (Stephen records it).

### Tickets

- #707 Sticky Book button on phones, home page first (GM1) (open)
- #708 Press excerpt script: real sentences from each article, review sheet first (PR1) (open)

### Spec (as filed)

## Problem Statement

Omar's open Trello cards (Day/Night, Rooms Quiz, Global Mobile, Rooms Collection, Press SVGs, Packages, Footer updates, Gatch Font, Hexagonal scroll masks, Press) still hold asks the site does not meet: no simple guide to the day/night fields, no sticky Book button on mobile, missing guest and size icons on room cards, a broken Split Image Text Compact component, sections that show when their CMS field is empty, press cards that are hard to read and carry only the outlet name as their text, a footer label that confuses Legal with privacy pages, and a font still named "Gatchtest". Every item, in Stephen's and Omar's words, is in `docs/feedback/trello-2026-12-09.md`, with images in `docs/feedback/images/2026-12-09/`.

## Solution

One round. Two code tickets (the sticky Book behaviour and the press excerpt script) go through the build; everything else is Webflow work with the `designer` label, run as one Designer session on Stephen's Mac, approved by the same yes, each checked live at 390 and 1440 with the capture, compare and iterate loop. Every item has its own acceptance line starting with its id; read that item's own section of the notes, never the doc as a whole.

Live check: webflow

## User Stories

1. As the client, I want a simple guide with a screenshot and page for every day/night section and the fields each one changes, so that my team can update day and night content without asking.
2. As a phone visitor on the home page, I want a Book button that stays on screen once I scroll, so that I can book from anywhere on the page.
3. As a phone visitor, I want that Book button to open the booking menu (stay, table, event, appointment), so that I pick what I am booking.
4. As a phone visitor, I want the hero's own Book button to stay where it is, so that the hero looks as designed.
5. As Stephen, I want the sticky Book button to be a component, so that I can add it to any page later.
6. As a visitor on /rooms, I want guest and size icons beside each room's guest count and size, at every screen size, so that the cards match the design.
7. As a visitor, I want the Split Image Text Compact section to lay out properly wherever it appears, so that text and image are not squashed into a corner.
8. As the client, I want every section on a CMS page to hide when its field is empty, so that items with less content never show empty boxes or gaps.
9. As Stephen, I want that proven on a real item per template, so that I am not told it is done when it is not.
10. As a visitor on /press, I want a light dark overlay on card photos, so that the publication logos stand out.
11. As a visitor on /press, I want each card to carry a real sentence from the article, so that the cards are worth reading.
12. As Stephen, I want to approve every proposed sentence before it goes into the CMS, so that nothing invented is published.
13. As the client, I want the Thrillist and Brides logos on their cards.
14. As a visitor, I want cards with no logo to show the outlet name in Sackers, and cards with no image to show an army green box, so that every card still looks finished.
15. As a visitor, I want the Legal link to read "Legal & Trial Teams", so that it is not mistaken for privacy policies.
16. As the client, I want the site's body font named "Gatch", the font we bought, so that nothing looks like a trial.

## Implementation Decisions

- DN1: a Google Doc (or Sheet if screenshots fit better) built from the live staging site: one entry per day/night section across every page, with page, screenshot (day and night) and the fields that change. It replaces the earlier PDF whose images did not load. Stephen records the video himself. Done last, after the other Designer tickets, so screenshots are current.
- GM1 (Stephen: "keep on the homepage for now ... build it as a component, so I can add it anywhere"): a new "Sticky Book" component, placed on the home page only. Its button links to the booking menu (`#book`, the Booking Menu's dialog). Code: reuse the existing sticky CTA module's docking and hiding (it already docks the Dinings, Wellness and Rooms hero buttons and hides at the closing sections); a component carrying the attribute shows docked bottom-centre on phones once the page has scrolled a set distance, hides at the booking CTA and footer, and never shows at desktop widths. The hero's own Book button is untouched. The scroll distance is a taste item.
- RC2 (Stephen: "We definitely used to have icons"; overrides the repo notes that said desktop never had them): place the two supplied icons (guests: people; size: square with corner arrows; 32x32, cream) beside "# Guests" and the size on the room card meta row at every width, matching the Figma frame, and remove the temporary drawn icons from the site head CSS (mobile variant overrides). The room cards have no icon element today.
- BL1 (Stephen: "It's a component that's fucked, so you need to fix the component"): fix the Split Image Text Compact component itself (structure, classes or variant), not per-page instances. Seen on the Blog item "Holiday Parties" and the item "Mindful dining night".
- BL2 (supersedes PK1; Stephen: "Conditional visibility should just be a default whenever we're building CMS pages"): on every CMS template that is a real page (Blog, Happenings, Packages, Wellness Experiences, Dinings, Rooms, Legal & Corporate, Artists and any other), every element or component instance bound to an optional field shows only when that field is set: bind the component's Show Section prop to the field, or wrap the instance in a Div with an "is set" rule where the prop cannot be bound. #601 (C6) only did empty lists and galleries; its check passed without touching components, which is why this ticket demands an inventory and per-template proof.
- PS1 / PR2 / PR3: on /press cards only, a black overlay at 15 to 20% on card photos (taste: exact value); Thrillist and Brides logos uploaded to their items from Omar's SVGs; no logo shows the outlet name in Sackers, cream; no image makes the image box army green.
- PR1 (Stephen: "Sounds good"; Zyte for blocked pages): a local script lists every Press item whose paragraph is empty or only the outlet name, reads the linked article (directly, or through Zyte with the key from Stephen's environment when blocked), and proposes the first sentence about the Guild, Zuma or the artist programme, copied word for word, at most about 30 words. It writes a review sheet; it writes to the CMS only from an approved sheet, and publishes only when asked. Omar's existing sentences stay. Dead links are listed, not filled. On 7 Dec our press wording script set that line to the outlet name: nothing was AI-written.
- FT1: the Legal page's link label reads "Legal & Trial Teams" in the footer and any other menu that names it; URL, page title and hero heading unchanged.
- FN1 (Stephen: "Rename to Gatch"; overrides the 26 Nov decision to keep the name "Gatchtest"): the body font family is named "Gatch" (400 and 500, the purchased files already live), every style and the body font variable use it, and "Gatchtest" is removed. No other weights added.

## Testing Decisions

- Code tickets are tested on fixtures, as the sticky CTA and existing script tests do: the sticky Book behaviour through the page's DOM (docked after the scroll distance on phones, hidden at the closing sections, absent on desktop, opens the booking menu); the press script on saved article HTML (picks the first matching sentence word for word, never rewrites, lists unreadable links, writes nothing without an approved sheet).
- Designer tickets are checked live on staging at 390 and 1440 (and 991, 800, 650 when a desktop layout changes), against the item's notes and images.
- BL2's proof is emptying each optional field on one real item per template, publishing staging, and checking the page, then restoring the content.

## Out of Scope

- GM2: mobile nav filling the screen height. Waits on Omar's Figma design.
- RC1: dimensions shown twice. Fixed by #586; Stephen checked it off on 9 Dec.
- RQ1: the rooms quiz Designer work (#635). Checked 9 Dec: every criterion is ticked and live-checked on 8 Dec; only the issue is still open.
- HX1: the hexagon panel and gallery video option. Done (#429, D7); Zuma's home panel and /history play their videos.
- Extra Gatch weights from the purchase (not asked).
- The day/night video (Stephen records it).

## Further Notes

Images (for the Designer lane and the round check; no code ticket needs one), in `docs/feedback/images/2026-12-09/refs.json`: RC2 (target: Figma room card with both icons), BL1 and BL2 (bug: Designer screenshots of the blog template). The two RC2 icon files and the two PR2 logo files sit beside them in the same folder.

#### Ticket #707: Sticky Book button on phones, home page first (GM1)

## Parent

#706

## What to build

Code side of GM1. Read GM1 in `docs/feedback/trello-2026-12-09.md` first. A "Sticky Book" component (built in the Designer ticket) carries an attribute; on phones it shows docked bottom-centre once the page has scrolled a set distance from the top, hides as the booking CTA and footer come in, and never shows at desktop widths. Its button opens the booking menu (`#book`). Reuse the existing sticky CTA module's docking and hiding rather than writing a second helper; the hero's own Book button and the existing sticky CTA uses (Dinings, Wellness, Rooms templates, article "Learn more") behave exactly as today. Any page that gets the component gets the behaviour, with no page id list.

## Acceptance criteria

- [ ] GM1: at 390 on /, the sticky Book button is hidden at the top of the page and appears docked bottom-centre after scrolling the set distance; the hero's Book button stays in the hero.
- [ ] GM1: at 390, tapping the sticky Book button opens the booking menu (stay, table, event, appointment).
- [ ] GM1: at 390, the sticky Book button hides when the booking CTA or footer comes into view and returns when scrolling back up.
- [ ] GM1: at 1440 on /, no sticky Book button shows.
- [ ] GM1 (taste): the scroll distance before it appears; start at roughly the hero's height.
- [ ] Existing sticky CTA tests stay green; a new test covers the component's show, hide and desktop-absent behaviour on a fixture.
- [ ] No console errors on /.

## Blocked by

None (can start immediately). The live check waits for the Designer ticket that places the component.

#### Ticket #708: Press excerpt script: real sentences from each article, review sheet first (PR1)

## Parent

#706

## What to build

The script half of PR1. Read PR1 in `docs/feedback/trello-2026-12-09.md` first. A local script that lists every Press CMS item whose card paragraph is empty or only the outlet name, reads each linked article (directly; through Zyte when the page blocks a plain fetch, with the key taken from an environment variable), and proposes the first sentence about The Guild, Zuma or the artist programme, copied word for word, at most about 30 words. It writes a review sheet (item, outlet, link, proposed sentence, or the reason none was found). A separate step writes to the CMS only the rows of an approved sheet, and publishes only when asked. Items whose paragraph already holds a sentence (Omar's) are never touched. Follow the existing press scripts' dry-run by default pattern.

## Acceptance criteria

- [ ] PR1: run with no flags, the script reads the Press CMS and writes the review sheet; it changes nothing in the CMS.
- [ ] PR1: on saved article HTML fixtures, the proposed sentence is copied word for word from the article (a test fails if any character differs) and is the first sentence that names the Guild, Zuma or the artist programme.
- [ ] PR1: an item whose paragraph is already a sentence is not listed.
- [ ] PR1: a page that blocks a plain fetch is retried through Zyte; with no Zyte key set, the script says the key is missing and lists the item instead of failing.
- [ ] PR1: a dead link (404, no article text) is listed with its reason, never filled.
- [ ] PR1: the apply step writes only rows marked approved in the sheet, and publishes only with its own publish flag.

## Blocked by

None (can start immediately)

