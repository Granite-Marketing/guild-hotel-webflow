# Schema per page, uploaded to staging 30 Dec 2026

Source: `schema-2026-12-26/` (39 JSON-LD files, one per page, uploaded word for word). Staging only; no custom domain is connected.

Result: all 39 pages carry exactly one block, it parses and it equals its file. The other 16 pages that open on staging carry none. validator.schema.org gave 0 errors and 0 warnings on `/`, `/rooms/cozy-king`, `/dining/zuma`, `/offers/valet-stay` and `/faq`.

## What changed

The schema has no visible part, so every line applies to all screen sizes.

| Where | Before | After |
|---|---|---|
| 20 static pages, page setting "Schema markup" | empty | the page's file |
| Rooms, Dinings, Legal Corporates, Offers: SEO folder | no schema field | new rich text field "SEO - Schema markup", last in the SEO folder |
| 10 rooms, 4 venues, 2 legal and corporate pages, 3 offers: that field | did not exist | the item's file, in a `<script type="application/ld+json">` embed |
| The four CMS templates, last element in `page-wrapper` | none | rich text element "Schema markup (hidden)", class `hide`, bound to the field |

Left alone: page head code (the Perfect Venue lines on the legal template included), all page wording, draft and archived items. The field is empty on Solana Coffee and the four draft ADA rooms because they have no file; an empty field prints nothing.

Backups: `Before schema per page` and `Schema per page on staging, 39 pages checked`.

## Schema against page text

All 108 questions and answers are on their pages word for word. Room sizes, beds and guests match all ten room pages. Opening hours match for The Lobby Bar, Garden Terrace and Pool Lounge. Booking and offer links match. All 33 image addresses load, and so do both menu PDFs.

The rows marked fixed were corrected later the same day; nothing else below was changed.

| Page | The page says | The schema says |
|---|---|---|
| /legal-corporate/legal, /legal-corporate/corporate, /meetings | 24/7 emergency booking: +1 (619) 975-6000 | +1-619-795-6000. The source document lists the first two pages only. **Fixed:** all three pages read 795 on 30 Dec 2026 |
| All 10 room pages | "iron & board (steamer upon request)" | Steamer is a standard amenity, as in the FAQ |
| /rooms | City Level Below Ground: 2 Guests | Up to 4, on the room's own page and schema |
| /rooms | Two Bedroom Loft Suite: Up to 5 Guests | Up to 4, on the suite's own page and schema |
| /meetings, Garden Terrace | Reception 90, Theater 155, Capacity 140+ | 140 |
| /meetings, Small Conference Center | 21 in every layout, Capacity 70 | 70 |
| /meetings, Large Conference Center | 21 in every layout, Capacity 150 | 150 |
| /dining/zuma | Sunday to Thursday 5 PM to 10 PM, Friday and Saturday 5 PM to 11 PM | No hours, left out until the hotel confirms them |
| /dining/zuma | No phone number | +1-619-413-1000, which is on no page of the site |
| / | Does not mention languages | English and Spanish spoken, which is on no page of the site |
| /offers/stay-for-breakfast, meta description | Stops at "so the only decisi" | The full sentence. **Fixed** 30 Dec 2026, see below |

Walking times differ inside the pages, not in a schema fact: the distance lists on /rooms and /meetings disagree with the FAQ answers (airport 27-minute walk against 8-minute drive; Convention Center 11 against 15 minutes; Rady Shell 11 against 20; Petco Park 13 against 20).

Two notes that are not mismatches: the menu links in the schema open the first uploaded copy of each PDF, and the page buttons open a second copy with the same content, so a new menu needs a new schema address too. The schema uses `guildsandiego.com` addresses, which will be right once that domain is connected.

Not confirmed: Marriott, Forbes, Zuma's own site, OpenTable and Wikipedia refused or did not answer the script, so those links were compared with the page where it has them but not opened.

## Tried and undone: the schema in the template settings box

Stephen asked for the CMS schema to sit in the "Schema markup" box of the template settings. It cannot, and he decided on 30 Dec 2026 to keep the hidden block. Tested on the Offers template only, on published staging pages:

| Route | Published result |
|---|---|
| Plain text field with the whole document, in the box | Every quote printed as `&quot;`, so the schema cannot be read |
| Same field in the template's head code | The same |
| Rich text field, in the box or the head code | Prints nothing; "+ Add field" on the box does not offer it |
| One field per value | Not built. Text values survive, but the room, venue and legal and corporate documents have lists of different lengths |

The box was tested through the API, not by clicking "+ Add field".

Change record, Offers template and collection (no visible part, all screen sizes):

| Where | Before | During the tests | After |
|---|---|---|---|
| Template setting "Schema markup" | empty | test block | empty |
| Template head code | empty | three test scripts | empty |
| Offers collection | 16 fields | plus plain text "SEO - Schema JSON" | 16 fields, test field deleted |

During the tests, from about 18:03 to 18:12 UTC, the three offer pages carried an extra test block at times, always beside the correct one. Afterwards the collection fields and the three items matched the copy taken before, and 39 of 39 pages matched their file. /dining/solana-coffee prints no block.

The rich text field "SEO - Schema markup" is what the pages use: do not delete it.

Backups: `Before schema field in template settings` and `Schema stays in hidden block, Offers restored, 39 pages checked`.

## Stay for Breakfast meta description, fixed 30 Dec 2026

Offers item "Stay for Breakfast", field "SEO - Meta Description" (search result and share text, no screen sizes):

- Before: `The best San Diego days start slowly. Book the Stay for Breakfast Rate and enjoy a hot breakfast for two each morning at The Guild, so the only decisi`
- After: `The best San Diego days start slowly. Book the Stay for Breakfast Rate and enjoy a hot breakfast for two each morning at The Guild.`

The schema file has no ending for "so the only decisi": its sentence stops at "at The Guild.", so the description now does too. Published to staging and read back from the page. Backups: `Before Stay for Breakfast meta description` and `Stay for Breakfast meta description complete`.

## Check again

```bash
node --env-file=.env scripts/api/webflow/schema-markup.mjs           # dry run
node --env-file=.env scripts/api/webflow/schema-markup.mjs --apply   # write, unpublished
node scripts/api/webflow/schema-markup.mjs --check                   # published staging pages against the files
```
