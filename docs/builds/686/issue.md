# Spec: forms, email routing, dining Book now, Happenings Featured and Daily (9 Dec, F1 to F12)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/686
Snapshot: 2026-12-09 16:05

### Intent

One round, two lanes. The code ticket is built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session, approved by the same yes, each checked live with the capture, compare and iterate loop. Stephen asked for the build to run in his own session here, not on the T14. Every item has its own acceptance line starting with its id. Read that item's own section of the notes, never the doc as a whole.

For each item, check the live result first and fix only what fails. Each item closes as proven (with what was checked), not done (with the reason), or differs from what was asked.

PerfectVenue (F4), the homepage meetings second CTA and Pool Lounge's ResortPass link wait on the client and are filed as a separate waiting spec.

Refs: docs/feedback/images/2026-12-09/refs.json
Live check: webflow

### Done-when

- #687: F6: on /contact, /press, /guidelines and /legal-corporate/legal at 390 and 1440, every email address shown in page content is a link whose href is `mailto:outreach@oramhotels.com?subject=` plus that page's subject (URL-encoded), including addresses that are plain text today (such as the press address).
- #687: F6: an existing mailto link to outreach@oramhotels.com gets the page's subject. Links to other addresses are rewritten to outreach@oramhotels.com with the subject, because Stephen said every address on the site changes.
- #687: F7: each kept form (Contact Request, Press Enquiry, Photoshoot Request) submits "Page URL" (the current address) and "utm_source", "utm_medium", "utm_campaign" hidden fields. UTMs come from the visit's landing URL, are kept in session storage, and still fill after moving to another page. They are empty when the visit had none.
- #687: F7: the forms' success text "Thanks, [First name]. We'll reply within one business day." shows the typed first name, or reads "Thanks. We'll reply within one business day." when it is empty.
- #687: F7: the footer newsletter form gets no hidden fields and its success text is unchanged.
- #687: Tests of the module's behaviour (address to outreach link with page subject; hidden fields including UTMs carried across pages; success text with and without a name) sit beside the existing factory tests, and the existing tests and typecheck stay green.

### Constraints

- F6 and F7 (code), one site-script module for the kept forms and email links:
  - Every email address in page content becomes a link to outreach@oramhotels.com, including addresses that are plain text today. The visible text also reads outreach@oramhotels.com once the Designer ticket changes it. The link carries the page's subject (F12): /contact "Guild Contact Email", /press "Guild Press Inquiry", /guidelines "Guild Photoshoot Inquiry", and every other page "Guild Contact Email" (Stephen, 9 Dec). The subject is set on outreach mailto links by page path, so Designer-made links and text-made links follow the same rule. This replaces the press-only rule in the existing email-links module.
  - Hidden fields: each kept form gets inputs named "Page URL", "utm_source", "utm_medium" and "utm_campaign". Page URL is the current address. UTMs are read from the landing URL and kept for the visit in session storage, so they survive moving between pages. The script adds the inputs if the Designer has not, so all three forms behave the same.
  - Success message: "[First name]" in the form's success text is replaced with what the visitor typed, or the sentence reads "Thanks." if it is empty.
- F7 to F10 (Designer): the three kept Webflow forms (Contact Request on /contact, Press Enquiry on /press, Photoshoot Request on /guidelines) get exactly the fields in F8, F9 and F10 plus the F7 base fields. Field names are the plain labels ("First name", "Topic"), because Webflow's notification prints "Name: value" one per line. Each form's notification settings: send to outreach@oramhotels.com, subject from F12 (plain text), Reply-To `{{Email}}`. The forms are renamed to their subjects. Notification settings are not reachable through the Webflow API, so they are set by hand in the Designer.
- F8: Stephen's "Dining" overrides the client's "Dining / bar".
- F10: the client's required and optional split is followed.
- F3 (Designer, Stephen 9 Dec, option 1): Happenings gets an Option field "List" (Featured, Daily) and a Number field "Daily order". Both Happenings Collection Lists switch from Selected to Dynamic: Featured is filtered by List = Featured and sorted by date. Daily is filtered by List = Daily and sorted by Daily order, then date. The three current items are set so the page shows what it shows today. The Featured section and its tab stay above Daily. The empty-list rule (hide section and tab) stays.
- F2 (Designer): the homepage fullscreen dining venue list gets Book now (right, filled) beside Discover more (left, outline). It uses the same link set-up as /dining's list (venue slug and booking link attributes), so the existing booking-link script picks the target.
- F1 and F5: already right live, checked again only.
- No notification or test email is sent to outreach@oramhotels.com while building: test submissions run while each form still sends to its current recipient, and switching to outreach@oramhotels.com is the last step of the forms ticket.

- Code: tests on the module's external behaviour beside the existing factory tests. An address in text becomes an outreach mailto with the page's subject. An existing mailto keeps or gains the page subject. Hidden fields are filled with the page URL and with UTMs carried from an earlier page in the same visit. The success text reads the first name, or "Thanks." when it is empty. Existing tests and the typecheck stay green.
- Staging: the code is checked on /contact, /press, /guidelines and one other page with the build's bundle swapped in. Designer items are checked on staging at 390 and 1440, and the CMS and forms through the API.
- Form notifications are checked with test submissions before the send-to switch, by reading the received notification (subject, Reply-To, one Label: value per line, hidden fields).

### Entry points

_No response_

### Non-goals

- F4: PerfectVenue replacing the Request for Proposal forms on /meetings and /legal-corporate pages, and the homepage meetings second CTA. These wait on the PerfectVenue embed code (separate waiting spec).
- F1 Pool Lounge: its ResortPass URL goes in the CMS when the client sends it (same waiting spec).
- F11: Influencer, Event and Trial Team Webflow forms (not on Guild; Influencer to be confirmed with the client). The main menu remark is ignored (Stephen, 9 Dec).
- F6 open point: visible addresses let people type their own subject. Stephen is following up with the client; the swap goes ahead.
- The footer newsletter form is unchanged.

### Tickets

- #687 Email links and form helpers: outreach address, page subjects, hidden fields, first-name thanks (F6, F7) (open)

### Spec (as filed)

## Problem Statement

Omar's Trello card "Form Fields, Links, Happenings (Meetings, Happenings, F&B)" and his Loom "Guild FNB Embeds, Forms, Email Routing Updates" ask for four things: two buttons on the dining venue lists, Featured and Daily happenings the client can manage, PerfectVenue on the meetings pages, and every form and email routed the client's new way. The client's marketing team now routes all website mail through one inbox, outreach@oramhotels.com, and sorts it by subject line. Today the site shows several theguildhotel.com addresses, the forms send without the client's subject lines, and the Happenings lists only change when someone hand-picks items in the Designer. Every item, in Stephen's and the client's words, is in `docs/feedback/forms-routing-2026-12-09.md` (F1 to F12). The verbatim transcript and the client's email as text are in `docs/feedback/source/2026-12-09/`.

## Solution

One round, two lanes. The code ticket is built headless and checked on real staging pages with the build's own bundle swapped in. Designer tickets (label `designer`) run as one Webflow Designer session, approved by the same yes, each checked live with the capture, compare and iterate loop. Stephen asked for the build to run in his own session here, not on the T14. Every item has its own acceptance line starting with its id. Read that item's own section of the notes, never the doc as a whole.

For each item, check the live result first and fix only what fails. Each item closes as proven (with what was checked), not done (with the reason), or differs from what was asked.

PerfectVenue (F4), the homepage meetings second CTA and Pool Lounge's ResortPass link wait on the client and are filed as a separate waiting spec.

Refs: docs/feedback/images/2026-12-09/refs.json
Live check: webflow

## User Stories

1. As a visitor on the homepage, I want a Book now button beside Discover more on each dining venue, so that I can book without first opening the venue page.
2. As a visitor, I want Book now to take me straight to the right booking place (Zuma's OpenTable in a new tab, the other venues' own booking section), so that booking is one step.
3. As the client, I want to mark each happening as Featured or Daily in the CMS, so that a new happening appears on the right list without a developer.
4. As the client, I want Featured happenings ordered by date, so that I never have to number them.
5. As the client, I want to order Daily happenings with a simple number, falling back to date when I leave it blank, so that ordering a handful of items is easy.
6. As a visitor, I want Featured happenings shown above Daily, so that the main events come first.
7. As the client's marketing team, I want every email address on the site to be outreach@oramhotels.com, so that all mail reaches the one inbox we route from.
8. As the client's marketing team, I want every email link to open with the page's subject line, so that our filter routes it to the right person.
9. As the client's marketing team, I want each form's notification to arrive at outreach@oramhotels.com with its exact subject line, so that our filter routes it.
10. As the client's staff, I want to reply to a form notification and reach the person who sent it, so that I don't copy addresses by hand.
11. As the client's marketing team, I want every notification to show one "Label: value" per line, so that it is easy to read and parse.
12. As the client's marketing team, I want each submission to carry the page it came from and its UTM source, medium and campaign, so that we know which channel brought the enquiry.
13. As a visitor, I want a clear optional "OK to send me occasional news and offers" box, unticked by default, so that I choose whether to get marketing.
14. As a visitor, I want a short privacy line and checkbox linking to the privacy policy, so that I know how my details are used.
15. As a visitor, I want to see "Thanks, [my first name]. We'll reply within one business day." after sending, so that I know it worked.
16. As a visitor on /contact, I want to pick a topic (Stay, Dining, Partnership, Feedback, Other), so that my message goes to the right team.
17. As a journalist on /press, I want to give my outlet, role, request type, story topic and deadline, so that the press team can act quickly.
18. As a producer on /guidelines, I want to give my shoot type, dates, crew size and areas, so that the hotel can say yes or no quickly.

## Implementation Decisions

- F6 and F7 (code), one site-script module for the kept forms and email links:
  - Every email address in page content becomes a link to outreach@oramhotels.com, including addresses that are plain text today. The visible text also reads outreach@oramhotels.com once the Designer ticket changes it. The link carries the page's subject (F12): /contact "Guild Contact Email", /press "Guild Press Inquiry", /guidelines "Guild Photoshoot Inquiry", and every other page "Guild Contact Email" (Stephen, 9 Dec). The subject is set on outreach mailto links by page path, so Designer-made links and text-made links follow the same rule. This replaces the press-only rule in the existing email-links module.
  - Hidden fields: each kept form gets inputs named "Page URL", "utm_source", "utm_medium" and "utm_campaign". Page URL is the current address. UTMs are read from the landing URL and kept for the visit in session storage, so they survive moving between pages. The script adds the inputs if the Designer has not, so all three forms behave the same.
  - Success message: "[First name]" in the form's success text is replaced with what the visitor typed, or the sentence reads "Thanks." if it is empty.
- F7 to F10 (Designer): the three kept Webflow forms (Contact Request on /contact, Press Enquiry on /press, Photoshoot Request on /guidelines) get exactly the fields in F8, F9 and F10 plus the F7 base fields. Field names are the plain labels ("First name", "Topic"), because Webflow's notification prints "Name: value" one per line. Each form's notification settings: send to outreach@oramhotels.com, subject from F12 (plain text), Reply-To `{{Email}}`. The forms are renamed to their subjects. Notification settings are not reachable through the Webflow API, so they are set by hand in the Designer.
- F8: Stephen's "Dining" overrides the client's "Dining / bar".
- F10: the client's required and optional split is followed.
- F3 (Designer, Stephen 9 Dec, option 1): Happenings gets an Option field "List" (Featured, Daily) and a Number field "Daily order". Both Happenings Collection Lists switch from Selected to Dynamic: Featured is filtered by List = Featured and sorted by date. Daily is filtered by List = Daily and sorted by Daily order, then date. The three current items are set so the page shows what it shows today. The Featured section and its tab stay above Daily. The empty-list rule (hide section and tab) stays.
- F2 (Designer): the homepage fullscreen dining venue list gets Book now (right, filled) beside Discover more (left, outline). It uses the same link set-up as /dining's list (venue slug and booking link attributes), so the existing booking-link script picks the target.
- F1 and F5: already right live, checked again only.
- No notification or test email is sent to outreach@oramhotels.com while building: test submissions run while each form still sends to its current recipient, and switching to outreach@oramhotels.com is the last step of the forms ticket.

## Testing Decisions

- Code: tests on the module's external behaviour beside the existing factory tests. An address in text becomes an outreach mailto with the page's subject. An existing mailto keeps or gains the page subject. Hidden fields are filled with the page URL and with UTMs carried from an earlier page in the same visit. The success text reads the first name, or "Thanks." when it is empty. Existing tests and the typecheck stay green.
- Staging: the code is checked on /contact, /press, /guidelines and one other page with the build's bundle swapped in. Designer items are checked on staging at 390 and 1440, and the CMS and forms through the API.
- Form notifications are checked with test submissions before the send-to switch, by reading the received notification (subject, Reply-To, one Label: value per line, hidden fields).

## Out of Scope

- F4: PerfectVenue replacing the Request for Proposal forms on /meetings and /legal-corporate pages, and the homepage meetings second CTA. These wait on the PerfectVenue embed code (separate waiting spec).
- F1 Pool Lounge: its ResortPass URL goes in the CMS when the client sends it (same waiting spec).
- F11: Influencer, Event and Trial Team Webflow forms (not on Guild; Influencer to be confirmed with the client). The main menu remark is ignored (Stephen, 9 Dec).
- F6 open point: visible addresses let people type their own subject. Stephen is following up with the client; the swap goes ahead.
- The footer newsletter form is unchanged.

## Further Notes

The notes cover three hotels (Granger, Guild, Republic). Only the Guild lines apply here.

#### Ticket #687: Email links and form helpers: outreach address, page subjects, hidden fields, first-name thanks (F6, F7)

## Parent

#686

## What to build

Site script for the client's email routing. Every email address in page content becomes a link to outreach@oramhotels.com with the page's subject line. The three kept forms send the page URL and UTMs as hidden fields, and their thank-you message shows the visitor's first name. Read F6, F7 and F12 in `docs/feedback/forms-routing-2026-12-09.md` first. This replaces the press-only rule in the existing email-links module, so every page follows the same rule.

Subjects by page (F12, plus Stephen's 9 Dec default): /contact "Guild Contact Email", /press "Guild Press Inquiry", /guidelines "Guild Photoshoot Inquiry", any other page "Guild Contact Email".

## Acceptance criteria

- [ ] F6: on /contact, /press, /guidelines and /legal-corporate/legal at 390 and 1440, every email address shown in page content is a link whose href is `mailto:outreach@oramhotels.com?subject=` plus that page's subject (URL-encoded), including addresses that are plain text today (such as the press address).
- [ ] F6: an existing mailto link to outreach@oramhotels.com gets the page's subject. Links to other addresses are rewritten to outreach@oramhotels.com with the subject, because Stephen said every address on the site changes.
- [ ] F7: each kept form (Contact Request, Press Enquiry, Photoshoot Request) submits "Page URL" (the current address) and "utm_source", "utm_medium", "utm_campaign" hidden fields. UTMs come from the visit's landing URL, are kept in session storage, and still fill after moving to another page. They are empty when the visit had none.
- [ ] F7: the forms' success text "Thanks, [First name]. We'll reply within one business day." shows the typed first name, or reads "Thanks. We'll reply within one business day." when it is empty.
- [ ] F7: the footer newsletter form gets no hidden fields and its success text is unchanged.
- [ ] Tests of the module's behaviour (address to outreach link with page subject; hidden fields including UTMs carried across pages; success text with and without a name) sit beside the existing factory tests, and the existing tests and typecheck stay green.

## Blocked by

None (can start immediately)

