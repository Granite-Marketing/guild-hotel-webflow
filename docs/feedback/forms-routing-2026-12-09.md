# Forms, email routing, F&B and meetings CTAs, Happenings (9 Dec 2026)

Sources: Omar's Trello checklist "Form Fields, Links, Happenings (Meetings, Happenings, F&B)", Omar's Loom "Guild FNB Embeds, Forms, Email Routing Updates", the client's forwarded email of form rules, and Stephen's walkthrough. The transcript is saved verbatim in `docs/feedback/source/2026-12-09/forms-routing-transcript-verbatim.md`. Screenshots are in `docs/feedback/images/2026-12-09/` (`refs.json`). Item ids run F1 to F12.

This round takes over D14 and D15 from `round-2026-12-02.md`, which waited on these details.

Each item gives Stephen's or Omar's words first, then the reading. "Live" means the staging site and the CMS as checked on 9 Dec.

## F1. F&B fullscreen venue list: Discover more and Book now [Trello]

- **Omar (Trello):** "on F&B collection fullscreen: two CTAs, one is book now (right, filled), the other is discover more (left. outlined). zuma book now will open a tab. lobby bar and garden terrace will open their respective pages and scroll down (anchor link) to the opentable embed. for pool lounge will open a new tab (resortpass link)"
- **Stephen:** "I believe we have already created the book now, with Learn More as well. We just need to check to see if that's been done correctly."
- **Reading (live, /dining):** done. Discover more is on the left (outline) and Book now on the right (filled). Zuma opens OpenTable in a new tab. Lobby Bar, Garden Terrace and Solana Coffee go to `/dining/<venue>#booking`. One miss: Pool Lounge also goes to its booking section, because its `Booking - Reserve Link` is empty in the CMS. It should hold the ResortPass URL, which we don't have yet (waiting on client).

## F2. Homepage: two CTAs on every sticky venue section

- **Stephen:** "it needs to be added to the homepage as well. Any place where we have that vertical sticky section, we should have primary and secondary calls to action if they support it."
- **Reading (live, /):** the homepage dining venue list (the same fullscreen sticky section) shows only Discover more. Add Book now on the right, filled, with the same link rule as /dining (F1). The homepage meetings tabs section also has only Discover more. Its second CTA is the meetings Submit your request (F4), so it is added once F4's PerfectVenue section exists.

## F3. Happenings: Featured and Daily from one collection, filtered by a dropdown

- **Omar (Trello):** "happenings: subnav to become 'featured' and 'daily' (will rename later) - need sort order functionality"
- **Stephen:** "you've actually created two separate CMS collections using the selected option instead of the dynamic option. How exactly are we going to filter between these? ... it should just be one CMS collection ... If we make it dynamic, if they're using sort order numbers, that's going to be an absolute ballache to sort and organise."
- **Reading (live):** both lists already read the one Happenings collection, but each is set to "Selected", so every item is hand-picked in the Designer. New happenings appear on neither list until someone adds them there, and the client cannot do that in the Editor.
- **Decision (Stephen, 9 Dec, option 1):** add a Featured/Daily dropdown to Happenings and switch both lists to Dynamic, filtered by it. Featured sorts by date. Daily sorts by a sort-order number first, then by date, so items without a number fall back to date. The empty-list rule from D12 (hide the section and its sub-nav tab) stays.
- **Stephen (9 Dec, later):** "all featured need to come first as well ... Yes, all the featured items are above the daily on the page." The Featured section and its tab sit above Daily.

## F4. Meetings, Legal and Corporate: PerfectVenue replaces the Request for Proposal form

- **Stephen:** "the form we just saw on meetings and events is being removed ... On those pages here as well, we have Book Your Space, which should anchor link down to the New Perfect Venue link. Here as well, we need the double CTA. Again, if you Discover More, Submit Your Request, and anchor link down. This form down here will be removed. You can keep this stuff here. This one down here will be removed, and we'll have the Perfect Venue link there. On the corporate and legal pages, which are exactly the same, those things need to be removed."
- **Stephen:** "Event: on the inquiry directly ... we're going to remove this ... We're going to keep the Perfect Venue embed link that I showed you. Trial team and legals will also be Perfect Venue, so corporate and legal can be disregarded."
- **Reading (live):** /meetings and /legal-corporate/legal and /corporate each still have the Webflow form (`Meetings Proposal Request`, `Legal and Corporate Proposal Request`). The venue lists already show Discover more and Submit your request, and Book your space is in the hero. Build: remove both Webflow forms, keep the contact details beside them, and put the PerfectVenue embed in their place under the same anchor. Book your space and every Submit your request jump to it.
- **Needs:** the PerfectVenue embed code or link (still missing, as in D14). Stephen also said "Meetings double call to action is already being discussed".

## F5. Footer menu: Dining column and Experience column

- **Stephen:** "remember we need to remove services from this ... remove dining from experience and just put it here above Solano Coffee. These need to be reversed: 1. Zuma 2. Lobby Bar 3. Garden Terrace 4. Pool Lounge 5. Solano. Above Zuma, just put Overview, which should lead to the dining page."
- **Reading (live):** already done. Experience no longer lists Services or Dining. The Dining column reads Overview (links to /dining), Zuma San Diego, Lobby Bar, Garden Terrace, Pool Lounge, Solana Coffee. Nothing to build; it is checked again in the round report.

## F6. Every email address on the site is the outreach address

- **Stephen:** "Every single email on this website should be outreach@aroundhotels.com ... Every single email on the website needs to read outreach@aroundhotels, every single one." (The transcript's "aroundhotels" is outreach@oramhotels.com, per the client's email.)
- **Client email:** "Use the subject for the form notification, and the mailto for any email link on that page."
- **Reading (live):** visible addresses today include info@, sales@, billing@, booking@, press@ and legalteams@theguildhotel.com (contact, press, guidelines, legal and the shared booking/footer blocks). Build: every visible address and every mailto on the site becomes outreach@oramhotels.com. Each mailto carries its page's subject from F12 (the contact page uses "Guild Contact Email", press uses "Guild Press Inquiry", guidelines uses "Guild Photoshoot Inquiry"). Pages with no form of their own (footer, rooms, meetings and the rest) use the Contact subject, "Guild Contact Email", so every email carries a subject the client can route by.
- **Stephen's open point (client):** loose emails get around the subject-line routing, since people can copy the address and type their own subject. Stephen will follow up with the client. The swap goes ahead, because his instruction is that every address changes.

## F7. Rules every kept Webflow form follows

- **Client email ("HOW EVERY FORM WORKS"):** sends to outreach@oramhotels.com; subject exactly as listed (plain text); Reply-To set to the person's email; one field per line as "Label: value"; hidden fields page URL, utm_source, utm_medium, utm_campaign; First name, Last name, Email required, Phone optional; optional unchecked checkbox "OK to send me occasional news and offers"; short privacy line linking to the privacy policy; confirmation "Thanks, [First name]. We'll reply within one business day."; no wording about rates or availability.
- **Stephen:** "We need both of them: 'Okay to send me whatever marketing' and a second checkbox for the privacy policy." "Confirmation message: we need the success state for these forms with this on it."
- **Stephen (9 Dec, PR #704 review):** considered two business days, then kept the client's "one business day".
- **Reading:** applies to the three kept forms only: Contact (`Contact Request`), Press (`Press Enquiry`) and Photoshoot (`Photoshoot Request`, /guidelines). The footer newsletter form is separate and unchanged. Each form gets:
  - Send to outreach@oramhotels.com, the subject from F12 and Reply-To `{{Email}}`, set in each form's Webflow notification settings (Designer).
  - Field names written as plain labels ("First name", not `first-name`), because Webflow's notification email prints each field as "Name: value", one per line.
  - Hidden inputs for page URL, utm_source, utm_medium and utm_campaign, filled by the site script from the page address (UTMs kept like RacketPro: a 90-day first-party cookie, saved on any page, and the newest campaign-tagged link replaces older tags; Stephen, 9 Dec, PR #704).
  - The marketing checkbox (unchecked, optional) and the privacy checkbox with its link to /privacy-policy.
  - The success message "Thanks, [First name]. We'll reply within one business day.", with the first name filled in by the site script and "Thanks." as the fallback.
  - No wording about rates or availability on or around the form.

## F8. Contact form fields

- **Client email (1. CONTACT):** "Required: Topic (Stay, Dining / bar, Partnership, Feedback, Other), Message. Optional: Company."
- **Stephen:** "Dining (don't put bar, just put dining)".
- **Reading (live: organization, how can we assist you, special requirements):** Topic becomes a required dropdown with Stay, Dining, Partnership, Feedback, Other. Message is required. Company is optional (replaces Organization). Plus the F7 base fields. The form's name becomes "Guild Contact Email". Stephen's "Dining" overrides the client's "Dining / bar".

## F9. Press form fields

- **Client email (5. PRESS):** "Required: Outlet / publication; Your role (Editor, Writer, Producer, Freelancer, Other); Request type (Interview, Images, Visit / review stay, Fact check, Other); Story topic; Deadline; Message. Optional: Expected publish date, Link to recent work, Audience or circulation."
- **Reading (live: organization, expected publish date, details):** rebuild to exactly that list plus the F7 base fields. Role and Request type are dropdowns. The form's name becomes "Guild Press Inquiry".

## F10. Photoshoot form fields

- **Client email (6. PHOTOSHOOT):** "Required: Company or production name; Shoot type (Commercial, Editorial, Fashion, Film / video, Social content, Personal / portrait); Preferred date, plus a 'Dates are flexible' checkbox; Crew and talent count; Areas you'd like to use (free text); Message. Optional: Backup date, Start / end time, Where the images will run, Equipment (lighting, gear, drone), Need guest rooms (Yes / No), Insurance certificate available (Yes / No), Portfolio link."
- **Stephen:** read out the required list, then "These are all optional.", then read out the optional list.
- **Reading:** we follow the client's required and optional split. Stephen's "These are all optional" reads as introducing the optional list he read next; to confirm. Shoot type is a dropdown. Need guest rooms and Insurance certificate are Yes/No. The form's name becomes "Guild Photoshoot Inquiry".

## F11. Forms not built this round

- **Stephen:** "For something called influencer, we don't have an influencer form ... disregard this for now. I'll confirm with the clients." Event and Trial Team forms are replaced by PerfectVenue (F4).
- **Stephen (9 Dec, later):** "ignore that he's talking about main menu when open". Not built.
- **Reading:** no Influencer, Event or Trial Team Webflow forms. The client's mailto lines for those three are not used on Guild.

## F12. Subject lines (Guild)

From the client's email, "SUBJECT LINES AND EMAIL LINKS ... Use the subject for the form notification, and the mailto for any email link on that page":

| Form / page | Subject |
|---|---|
| Contact form (/contact) | Guild Contact Email |
| Press form (/press) | Guild Press Inquiry |
| Photoshoot form (/guidelines) | Guild Photoshoot Inquiry |
| Influencer (not on Guild) | Guild Influencer Inquiry |
| Events "Inquire Directly" (replaced by PerfectVenue) | Guild Event Inquiry |
| Legal Team Packages (replaced by PerfectVenue) | Guild Trial Team Inquiry |

**Replaced on 28 Dec 2026** (Omar, approved by Stephen): every email link subject starts with "Guild" and ends with "(San Diego)", and more pages have their own. The current list is in `round-2026-12-28.md`. Webflow form names do not carry "(San Diego)": the site-wide form notification subject is `{{formName}} (San Diego)`, set by Stephen by hand in the site settings.

Mailto form: `mailto:outreach@oramhotels.com?subject=Guild%20Contact%20Email`. The notification subject is plain text, with no `%20`.

## What we can and cannot do (checked 9 Dec)

- **Native Webflow, per form:** send-to address, a fixed subject line, Reply-To from the Email field (`{{Email}}`), required flags, dropdowns and checkboxes. The subject cannot include anything typed by the visitor, and none is asked for. Notification settings are not reachable through the Webflow API, so they are set by hand in the Designer.
- **Site script (small):** hidden page URL and UTM fields; the first name in the success message.
- **Close but not exact:** "Label: value, one per line" is Webflow's own email layout. We control the labels but not the email's wrapper text or the sender (Webflow's no-reply address).
- **Not in our control:** what visitors do with a visible address (F6, Stephen following up with the client).
