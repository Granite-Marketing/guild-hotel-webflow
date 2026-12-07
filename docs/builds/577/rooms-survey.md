# Rooms survey, staging, 7 Dec 2026 (#577)

Method: every item of the Rooms collection read through the Data API (14 rooms, none draft or archived); every room page and /rooms fetched from staging and every visible size node measured headless at 390 and 1440. Raw CMS before the fix: `rooms-before-fix.json`.

## Rooms that showed the dimensions twice (10)

| Room | Size before | Size now |
|---|---|---|
| cozy-queen | 180sqft / 16sqm \| 200sqft / 18sqm | 180‑200sqft / 16‑18sqm |
| cozy-king | 180sqft / 16sqm \| 206sqft / 19sqm. | 180‑206sqft / 16‑19sqm |
| cozy-courtyard-queen | 180sqft / 16sqm \| 206sqft / 19sqm. | 180‑206sqft / 16‑19sqm |
| cozy-courtyard-king | 200sqft / 18sqm \| 225sqft / 20sqm. | 200‑225sqft / 18‑20sqm |
| city-level-below-ground | 310sqft / 28sqm \| 340sqft / 31sqm. | 310‑340sqft / 28‑31sqm |
| guild-city-level-loft | 280sqft 25sqm \| 300sqft / 27sqm. | 280‑300sqft / 25‑27sqm |
| guild-corner-loft-suite | 446sqft / 40sqm \| 463sqft / 42sqm | 446‑463sqft / 40‑42sqm |
| guild-double | 275sqft /25sqm \| 294sqft /26sqm. | 275‑294sqft / 25‑26sqm |
| society-king-ada | 314 sqft \| 340 sqft. | 314‑340sqft |
| artisan-king-ada | 180sqft \| 225 sqft. | 180‑225sqft |

Already one size, unchanged: guild-loft-suite, two-bedroom-loft-suite, apprentice-queen-ada, apprentice-king-ada.

## Cause

Doubled CMS content, not the template: each card and each room page renders the size once (one `rooms-collection-room-grid_detail`, one `room-list-hover-preview_spec`, one details list line). Ten rooms stored two sizes (smallest and largest of the type) joined with " | ", in both `size-label` (cards) and the size line of `room-description---details` (room page). The 30 Nov N12 fix had rewritten them; the 3 Dec content review restored the doc text word for word, and the copy upload joins the doc's two size lines with " | ", so both paths brought it back.

## Layout, before and after (lines in the card size column)

| | 390 before | 390 after | 1440 before | 1440 after |
|---|---|---|---|---|
| Two-size rooms | 5 to 6 | 2 | 5 to 6 | 2 |
| guild-loft-suite (correct) | 3 | 3 | 3 | 3 |
| two-bedroom-loft-suite (correct) | 2 | 2 | 2 | 2 |

Room pages: the size line is 2 lines at 390 and 1440, the same as guild-loft-suite.
