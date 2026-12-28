# GA1 tagging map (issue #886)

Checked 23 Dec 2026 against live staging HTML (`https://the-guild-hotel-c34e71.webflow.io`, 15 pages fetched; Lobby Bar not fetchable, see flags). Source: Omar's sheet "(Internal) The Guild Hotel - GA4 key event tracking plan" (`1T1DLxZge6jG0pRIRr-_9VhzbF6rysxtI3BwwmdlCR-Q`), four tabs. Decisions: `docs/feedback/round-2026-12-23.md` GA1.

No GTM container id and no GA4 measurement id appear anywhere in the sheet. No GTM or gtag script is on staging. GTM install, Usercentrics allow-list and GA4 tags wait for Stephen's ids (issue #886 comment, 23 Dec). Tonight is attributes only.

## How to read the tables

- Value column "Set" is what goes in the Designer: `data-event` = event name, `data-location` = location (or `data-form-event` = event name on a `<form>`, plus `data-location`).
- Kind: **static** (one element), **component** (edit once inside the component definition, reaches every instance), **CMS** (element inside a Collection List item, one edit covers every item; location needs the Dinings field).
- Where the same component sits in several places and the location must differ per place, set it on the instance only if the component exposes the attribute as a prop; otherwise unlink or add a prop first (see Designer steps).
- Shape of every `book_table` and venue location: `<venue>_<place>`. Venue keys: `zuma`, `terrace`, `lobbybar`, `pool`, `solana`.

## Flags (read first)

1. **Lobby Bar page is unreachable on staging.** `/dining/lobby-bar` and `/dining/lobbybar` both answer 301 to `/dining/lobbybar` (redirect loop; E1 slug and redirect mid-state). Row "Reserve a table (LobbyBar)" and the Lobby Bar half of Group Dining could not be read. It uses the same Dinings Template as Zuma, so tag the template once and re-check after E1 is fixed. The sheet URL `/dining/lobby-bar` is stale.
2. **Pool Lounge and Solana have no booking button today.** Pool Lounge awaits ResortPass, Solana has none. BK1 hides a book/reserve button with no Booking - External Link, so these buttons are not in the HTML (home cards, /dining cards, Booking panel, venue hero). Tag the shared element anyway; the Pool Lounge ones start counting when the ResortPass link is added. Solana needs no key for `book_table` but gets `solana` so the field is complete.
3. **Footer "Resortpass" row: no such element.** The footer has no ResortPass link (Footer Links has Overview, The Lobby Bar, Zuma San Diego, Garden Terrace, Pool Lounge as page links). Nothing to tag; ask Omar whether a ResortPass link is wanted in the footer.
4. **Hero and menu "Book" go to the panel, not Marriott.** Home hero "book your stay" and the nav-menu "book" both link `#book` (open the booking panel). The sheet lists Marriott as destination for both. Event `book_hotel` is kept as in the sheet; say to Omar it fires on opening the panel, so "Key event: Yes" on `home_hero` counts panel opens, not Marriott clicks. The real Marriott click is the panel "book a stay" (`hotel_panel`).
5. **Nav tab row 2 vs on-page row 1 are different elements.** Sheet "Book/Book Now (on hero)" with location `menu` matches the nav menu's own Book button (`footer.site-nav_menu-cta`), not the hero. The hero is `home_hero`.
6. **Meetings and Corporate/Legal "space cards" vs "detail panels" locations look swapped.** Sheet: cards = `meetings_space_modal`, panels = `meetings_space_card` (same on corporate). Element names say the opposite. Plan below sets cards = `*_space_card`, panels = `*_space_modal` (corporate: `_space_card` / `_space_panel`). Confirm with Omar in one line; if he wants the sheet literally, swap the two.
7. **Room page "sticky" does not exist.** The `room_sticky` button is the hero "book your stay" (Marriott). Same for venue pages: `*_inside_sticky` is the hero "reserve a table" button (and the "Make a reservation" floating button named in E1/DO4 is not in the staging HTML). Tag the hero button; add the sticky later if one is built.
8. **No "Request a room block" button on /rooms yet** (RQ3 not live). Row waits; per decision, keep the row, drop only if the button does not survive RQ3.
9. **Hero buttons still carry `data-booking-link`** (Zuma and Garden Terrace hero, room hero, home hero value empty): BK1 is not fully live. Tag after BK1 so attributes land on the final buttons.
10. **Zuma group dining "enquire" links to SevenRooms**, not `#booking`; it is not in the sheet's fix list. Fix to `/meetings#request-for-proposal` too, for consistency (same element family as the other four).
11. **Footer banner Book now already links `#book`** on all pages checked. Fix 1 appears done; verify on a second page and keep it.
12. **Perfect Venue forms (meetings and corporate/legal RFP)** are an embed (`perfectvenue.com/v1/index.js`), no Webflow form. No attribute can be set; waits on Perfect Venue (GA4/GTM or thank-you redirect).
13. **Contact, Press and Guidelines forms use `wf-form-*` ids** (`wf-form-Guild-Contact-Email-San-Diego`, `wf-form-Guild-Press-Inquiry-San-Diego`, `wf-form-Guild-Photoshoot-Inquiry-San-Diego`) and `newsletter-form`. `data-form-event` goes on the form element itself.

## Tab 1: Nav and booking panel (all pages)

Component names: Site Nav (`site-nav_component`), Booking Menu (two Overlay Detail Panel Modal instances, dialog ids `book` and `book-table`).

| Sheet row | Element on staging | Current href | Kind | Set `data-event` | Set `data-location` | Notes |
|---|---|---|---|---|---|---|
| Book now | `a.site-nav_book`, text "book now", in `header.site-nav_component` | `#book` | component: Site Nav | `book_menu_open` | `navbar` | Exists on all pages |
| Book/Book Now (on hero) | `a.button.is-chamfer` in `footer.site-nav_menu-cta` inside the nav menu, text "book" | `#book` | component: Site Nav | `book_hotel` | `menu` | See flag 4 and 5 |
| Book a stay | `a.overlay-detail-panel-modal_item-button.is-booking`, text "book a stay" (dialog `book`) | Marriott overview URL | component: Booking Menu (Overlay Detail Panel Modal, Burgundy) | `book_hotel` | `hotel_panel` | |
| Reserve a table | same class, text "reserve a table" (dialog `book`) | `#book-table` | component: Booking Menu | `book_fb_open` | `fb_panel` | |
| Host an event | same class, text "host an event" (dialog `book`) | `/meetings#request-for-proposal` | component: Booking Menu | `inquire_click` | `event_panel` | |
| Reserve (Zuma) | `a.overlay-detail-panel-modal_item-button` "reserve", item 2 of Dinings list in dialog `book-table` | SevenRooms (Zuma) | CMS: 🍴 Dinings, inside Booking Menu | `book_table` | `zuma_fb_panel` | Bind to Dinings field (below) |
| Reserve (Garden Terrace) | same, item 3 | OpenTable | CMS: 🍴 Dinings | `book_table` | `terrace_fb_panel` | |
| Reserve (Lobby Bar) | same, item 1 | OpenTable | CMS: 🍴 Dinings | `book_table` | `lobbybar_fb_panel` | |
| Reserve (Pool Lounge) | same, item 4 | none (button hidden by BK1) | CMS: 🍴 Dinings | `book_table` | `pool_fb_panel` | Flag 2 |

## Tab 2: On-page by page

| Page (staging URL) | Sheet row | Element on staging (section / class / text) | Current href | Kind | Set `data-event` | Set `data-location` | Status |
|---|---|---|---|---|---|---|---|
| `/` | Book your stay / Book | `section_hero-fullbleed-centered` button "book your stay" (`footer.hero-fullbleed-centered_footer`) | `#book` | component: Hero Fullbleed Centered, home instance | `book_hotel` | `home_hero` | ready (flag 4) |
| `/` | Book now (Zuma card) | `section_venue-card-fullbleed` first section, "book now" `a.button.is-chamfer` in `venue-card-fullbleed_footer.is-pair` | SevenRooms | CMS: 🍴 Dinings list on home | `book_table` | `home_zuma_card` | ready |
| `/` | Book now (Lobby Bar card) | same list | OpenTable | CMS: 🍴 Dinings | `book_table` | `home_lobbybar_card` | ready |
| `/` | Book now (Garden Terrace card) | same list | OpenTable | CMS: 🍴 Dinings | `book_table` | `home_terrace_card` | ready |
| `/` | Reserve (Pool Lounge Card) | same list, item 4 | none (hidden) | CMS: 🍴 Dinings | `book_table` | `home_pool_card` | flag 2 |
| `/` | Submit your request | third `section_venue-card-fullbleed` ("meetings & events", variant Venue Card Fullbleed Left), `footer.venue-card-fullbleed_footer.is-tabs.is-pair`, "submit your request" x3 | `/meetings#request-for-proposal` | component: Venue Card Fullbleed Left (home) | `inquire_click` | `home_event_card` | ready; three buttons, same value |
| `/rooms` | Request a room block | not on page | n/a | n/a | `room_block_click` | `rooms_page` | **missing**, waits RQ3 (flag 8) |
| `/rooms/<slug>` (13, Rooms Template) | Book your stay | hero button "book your stay", `hero-fullbleed-centered_button` (variant `81c5f9ea`) | Marriott overview | Rooms Template, component Hero Fullbleed Centered | `book_hotel` | `room_sticky` | ready (flag 7, 9) |
| `/offers/<slug>` (3, Offers template) | Book now | `section_article-body` footer button "Book now" (`article-body_footer`) | Marriott offer URL (CMS) | Offers Template, static element | `book_hotel` | `offer_page` | ready |
| `/blog/<slug>`: christmas-at-the-guild, art-at-the-guild, history-of-the-guild-hotel | Book your stay | `article-body_footer` button "Book your stay" | Marriott overview (CMS) | Blog Posts Template, event from the field "CTA - Tracking Event" | `book_hotel` | `blog_page` | live 26 Dec 2026, not in the client's sheet, named to its pattern |
| `/blog/holiday-parties-garden-terrace` | Request a proposal | `article-body_footer` button "Request a proposal" | `/meetings` (CMS) | same button and field | `inquire_click` | `blog_page` | live 26 Dec 2026, not in the client's sheet, named to its pattern |
| `/blog/zuma-san-diego-at-the-guild` | Reserve at Zuma | `article-body_footer` button "Reserve at Zuma" | SevenRooms, same link as the Dinings item (CMS), since 26 Dec 2026 | same button and field | `book_table` | `blog_page` | live 26 Dec 2026, not in the client's sheet, named to its pattern |
| `/wellness-experiences/<slug>`: mindful-dining, fitness-center, in-room-wellness | book your stay | hero button "book your stay" | `#book` | Wellness Experiences Template hero, fixed on the template | `book_hotel` | `wellness_page` | live 26 Dec 2026, not in the client's sheet, named to its pattern |
| `/happenings/industry-martini-night-with-st-george-spirits` | RSVP | `article-body_footer` button "RSVP" | OpenTable (CMS) | Happenings Template, fixed on the template: every happening with a button gets it | `book_table` | `happenings_page` | live 26 Dec 2026, not in the client's sheet, named to its pattern |
| `/dining` | Book now (Zuma card) | `section_venue-card-fullbleed` list "book now" | SevenRooms | CMS: 🍴 Dinings list on /dining | `book_table` | `dining_zuma_card` | ready |
| `/dining` | Book now (Lobby Bar card) | same | OpenTable | CMS: 🍴 Dinings | `book_table` | `dining_lobbybar_card` | ready |
| `/dining` | Book now (Garden Terrace card) | same | OpenTable | CMS: 🍴 Dinings | `book_table` | `dining_terrace_card` | ready |
| `/dining` | Reserve (Pool Lounge Card) | same, item 4 | none (hidden) | CMS: 🍴 Dinings | `book_table` | `dining_pool_card` | flag 2 |
| `/dining/zuma` (Dinings Template) | Reserve a table (Zuma) | hero button "reserve a table" (`hero-fullbleed-centered_button`, `Booking - Reserve Link`) | SevenRooms | CMS: Dinings Template hero | `book_table` | `zuma_inside_sticky` | ready (flag 7, 9) |
| `/dining/lobbybar` | Reserve a table (LobbyBar) | same template element | OpenTable embed on page (DO4) | CMS: Dinings Template hero | `book_table` | `lobbybar_inside_sticky` | page unreachable (flag 1) |
| `/dining/garden-terrace` | Reserve a table (Garden Terrace) | same | OpenTable | CMS: Dinings Template hero | `book_table` | `terrace_inside_sticky` | ready |
| `/dining/pool-lounge` | Reserve (Pool Lounge) | same; no button in HTML | none (hidden) | CMS: Dinings Template hero | `book_table` | `pool_inside_sticky` | flag 2 |
| `/dining/<venue>` | Enquire (Group Dining & Events) | `section_image-trio-text` footer, `a.image-trio-text_link` "enquire" (variant `0d31b24e`) | Zuma: SevenRooms; Garden Terrace, Pool Lounge, Solana: `#booking`; Lobby Bar unread | Dinings Template, component Image Trio Text "Dining" | `inquire_click` | `inside_groupdining` | fix link to `/meetings#request-for-proposal` first (tab 4; flag 10) |
| `/meetings` | Request for Proposal form | `section_form-split-script-contact.is-proposal` (`#request-for-proposal`), Perfect Venue embed | n/a | embed | none | `meetings_rfp` | needs separate tracking (flag 12) |
| `/meetings` | Submit your request (7 space cards) | `section_venue-card-fullbleed`, "submit your request" x7 in Collection List of 🏛️ Meeting Venues | `#request-for-proposal` | CMS: 🏛️ Meeting Venues, `.is-pair` footer | `inquire_click` | `meetings_space_card` (sheet: `meetings_space_modal`) | ready (flag 6) |
| `/meetings` | Submit your request (7 space detail panels) | `overlay-detail-panel-modal_footer` "submit your request" x7 (dialog ids `council-boardroom`, `small-conference-center`, `large-conference-center`, `zuma-san-diego`, `garden-terrace-2`, `pool-lounge`, `lobby-bar`) | `#request-for-proposal` | CMS: 🏛️ Meeting Venues pop-up | `inquire_click` | `meetings_space_modal` (sheet: `meetings_space_card`) | ready (flag 6) |
| `/meetings` | Book your space | `section_meetings-collection-features` footer, "book your space" | `#request-for-proposal` | static, page-specific section | `inquire_click` | `meetings_features` | ready |
| `/legal-corporate/<corporate, legal>` (Legal Corporates template, 2 items) | Request for Proposal form | `section_form-split-script-contact` (`#request-for-proposal`), Perfect Venue embed | n/a | embed | none | `corporate_legal_rfp` | needs separate tracking (flag 12) |
| same | Submit your request (7 space cards) | `section_venue-card-fullbleed` "submit your request" x7 | `#request-for-proposal` | CMS: 🏛️ Meeting Venues on the template | `inquire_click` | `corporate_legal_space_card` | ready |
| same | Submit your request (7 space detail panels) | `overlay-detail-panel-modal_footer` "submit your request" x7 | `#request-for-proposal` | CMS: 🏛️ Meeting Venues pop-up on the template | `inquire_click` | `corporate_legal_space_panel` | ready (flag 6) |
| same | Book your space | `section_split-sticky-text-stacked-images` footer "book your space" | `#request-for-proposal` | Legal Corporates template, static | `inquire_click` | `corporate_legal_features` | ready |
| `/contact` | Send your message | `form#wf-form-Guild-Contact-Email-San-Diego` in `section_form-contact-fields`, submit "send your message" | n/a | static form | `data-form-event="generate_lead"` | `contact_page` | ready |
| `/press` | Submit your request | `form#wf-form-Guild-Press-Inquiry-San-Diego` in `section_form-split-script-contact.is-press`, submit "submit your request" | n/a | static form | `data-form-event="generate_lead"` | `press_page` | ready |
| `/guidelines` | Submit your request | `form#wf-form-Guild-Photoshoot-Inquiry-San-Diego` in `section_form-split-script-contact` (`#photoshoot-request`) | n/a | static form | `data-form-event="generate_lead"` | `guidelines_photoshoot` | ready |
| Nav, panel, footer CTAs only (Offers, Gallery, Wellness, History, Arts, Blog, Happenings, FAQ, Neighborhood, Accessibility, Privacy Policy, Your Privacy Choices ...) | n/a | no on-page tag | n/a | n/a | n/a | n/a | covered by tabs 1 and 3 |

## Tab 3: Footer (all pages)

| Sheet row | Element on staging | Current href | Kind | Set | Status |
|---|---|---|---|---|---|
| Join us | `form#newsletter-form` in `section_cta-booking-newsletter_actions`, submit "join us" | n/a | component: Booking and newsletter banner (`section_cta-booking-newsletter`), form element | `data-form-event="generate_lead"`, `data-location="footer_newsletter"` | ready |
| Book now | `a.button.is-chamfer` "book now" in `footer.cta-booking-newsletter_actions` | `#book` (already fixed) | component: Booking and newsletter banner | `data-event="book_hotel"`, `data-location="footer_book"` | ready (flag 11) |
| Resortpass | no such element | n/a | n/a | `data-event="book_table"`, `data-location="footer_pool"` | **missing** (flag 3) |

## Tab 4: Fix before tagging

| Issue (sheet) | Where | Staging today | Action |
|---|---|---|---|
| Banner Book now no link | Booking and newsletter banner, all pages | already `#book` on /, /rooms, /rooms/cozy-queen, /offers/stay-for-breakfast, /dining, venue pages | none; spot-check |
| Enquire Group Dining points to `#booking` | Lobby Bar, Garden Terrace, Pool Lounge, Solana | Garden Terrace, Pool Lounge, Solana `#booking`; Lobby Bar unreadable; Zuma SevenRooms | set Image Trio Text "Dining" link to `/meetings#request-for-proposal` in the Dinings Template (one element, all five venues; check the link is not a CMS-bound field). Mind DO4 (`#booking` OpenTable embed is for reserve, not Enquire) |
| Perfect Venue RFP not detectable | Meetings, Corporate, Legal | Perfect Venue embed present | ask Perfect Venue (GA4/GTM or thank-you redirect), then track |
| No GTM or gtag | staging | confirmed none | install GTM once, allow in Usercentrics; waits for Stephen's container id |

## New Dinings field (Designer)

Add to 🍴 Dinings a PlainText field **Tracking - Venue Key** (slug `tracking---venue-key`). Values: Zuma `zuma`, Garden Terrace `terrace`, The Lobby Bar `lobbybar`, Pool Lounge `pool`, Solana Coffee `solana`.

Webflow may or may not let one attribute value mix fixed text and a field. Try this first on the Booking Menu Reserve link:

- `data-location` = `{Tracking - Venue Key}_fb_panel` (field plus fixed suffix).
- If the Designer only accepts a pure field or pure text: set `data-venue` = Tracking - Venue Key and `data-location` = `fb_panel` (fixed). Tell Omar: GTM joins them as `<venue>_<location>`. Use the same pattern in every CMS list below.

Suffix per list: Booking Menu reserve `_fb_panel`; home venue cards `_card` with prefix `home_` (so `home_{key}_card`); /dining cards `dining_{key}_card`; venue hero `{key}_inside_sticky`. If prefix plus suffix both are needed, the `data-venue` fallback is simpler (`data-location` = `home_card`, `dining_card`, `inside_sticky`, `fb_panel`; GTM builds the sheet's names).

## Designer steps (each change once)

Prerequisites: BK1, E1, DO4, RQ3 live (sheet note: tag after). Approve the Designer plan with Stephen first.

1. **Dinings field.** Add Tracking - Venue Key, fill five items. Test mixed text plus field on one attribute; choose primary or fallback pattern.
2. **Site Nav component** (edit definition): `a.site-nav_book` `book_menu_open` / `navbar`; `footer.site-nav_menu-cta` button `book_hotel` / `menu`.
3. **Booking Menu / Overlay Detail Panel Modal** (Booking Menu instance, dialog `book` and `book-table`): three buttons `book_hotel`/`hotel_panel`, `book_fb_open`/`fb_panel`, `inquire_click`/`event_panel`. Then the Dinings list reserve link `book_table` with the field-bound location. Check the Modal component is also used on /meetings for the 7 venue pop-ups (those footers are a different element, step 8); the item-button class is shared, so apply attributes to the Booking Menu instance elements only.
4. **Booking and newsletter banner component**: "book now" `book_hotel`/`footer_book`; `form#newsletter-form` `data-form-event=generate_lead`, `footer_newsletter`.
5. **Home** (page): hero button `book_hotel`/`home_hero`; Dinings list "book now" `book_table` with `home_{key}_card`; three "submit your request" buttons `inquire_click`/`home_event_card` (instance of Venue Card Fullbleed Left).
6. **/dining** (page): Dinings list "book now" `book_table`, `dining_{key}_card`.
7. **Dinings Template**: hero "reserve a table" `book_table`, `{key}_inside_sticky`; Image Trio Text "enquire" `inquire_click`/`inside_groupdining` and relink to `/meetings#request-for-proposal`.
8. **/meetings** (page): venue card "submit your request" (CMS Meeting Venues) `inquire_click`/`meetings_space_card`; pop-up footer button `meetings_space_modal`; "book your space" `meetings_features`.
9. **Legal Corporates Template**: same three: `corporate_legal_space_card`, `corporate_legal_space_panel`, `corporate_legal_features`.
10. **Rooms Template**: hero button `book_hotel`/`room_sticky`. **Offers Template**: "Book now" `book_hotel`/`offer_page`.
11. **Forms**: Contact, Press, Guidelines `form` element `data-form-event=generate_lead` with `contact_page`, `press_page`, `guidelines_photoshoot`.
12. **/rooms**: add `room_block_click`/`rooms_page` once the RQ3 button exists. **Footer Resortpass** and **Perfect Venue forms**: no change tonight.
13. Publish once to staging; verify with `document.querySelectorAll('[data-event],[data-form-event]')` on each page, expected counts in the tables above.

## Later (waits on Stephen's ids)

GTM container, Usercentrics allow-list, GA4 property, GA4 tags reading `data-event`, `data-location`, `data-form-event` (and `data-venue` if the fallback is used), key-event flags from the sheet's "Key event in GA4" column (Yes: `book_hotel`, `book_table`, `generate_lead`; No: `book_menu_open`, `book_fb_open`, `inquire_click`, `room_block_click`).
