# Round check, 8 Dec 2026 (staging, JS bundle v1.3.56)

Screenshots: `round-check/` (`<page>-390.png`, `<page>-1440.png`, `c5-group-dining-garden-*.png`, `c4-frame-*.png`). Checked via Webflow Data API (read-only) and headless Chromium at 390 and 1440.
Note: the page path in refs, `/dining/dining-gardenterrace`, is a 404; the live page is `/dining/garden-terrace`.

## 1. Proven
- C1: Art Collection has no Settings - Type; one Settings - Category (single reference, help text set). 8 artists live in the new Artists collection.
- C2: Artists collection exists (portrait, bio, name, help texts); Pop-up - Artist is a reference to it on all 11 artworks.
- C3: collection shows as "Individual Page Media", slug still `media`.
- C5: Group Dining heading is single-line; new text, three image and enquire-link fields exist with plain help text; no "Bind to" text. All 5 dining items carry today's heading, text, images; enquire = `#booking` (Zuma: OpenTable URL). Garden Terrace live page shows the same text, three images and ENQUIRE link at 390 and 1440.
- C6: no "No items found" or `.w-dyn-empty` visible on 18 pages (home, meetings, 5 dining, arts, 2 rooms, 3 packages, 2 happenings, blog, wellness experience and events) at both widths. Garden Terrace and Pool Lounge have empty galleries and show no box.
- C7: Settings - Page Colour has Navy, Olive, Burgundy.
- C8: both Show On switches have the specified help text.
- C9: Pop-up - Features still a multi-reference; unchanged.
- X1: Packages and Historical Tours show the fixed CTA with a link; Autumn at Spa and Locals Night (no link) show no fixed button.
- X2: the 4 /meetings venue cards and 11 of 12 Art Stories trail images have alt text.
- X3: no "floorplan" link exists on any of the 14 room pages (none links to `#`).

## 2. Not done
- C4: still jitters. Live bundle has no iframe pointer-events rule and no `lenis-scrolling` class (expected, unreleased). The OpenTable iframe does not load in headless Chromium, so I injected a stand-in iframe in the tab only: wheel scroll slowed from about 150px per 200ms to 12px over 600ms (scrollY 2095 to 2112, 1423-2022ms) when the pointer was over it; iframe pointer-events stayed `auto`. Frames: `c4-frame-0..4.png`. Not proven on the real widget.
- C10: tracked only, as asked.

## 3. Differs from what was asked
- C1: Settings - Category is empty on all 11 artworks, so the Arts filter tabs have nothing to filter by.
- X2: one Art Stories trail item (`/arts#lo-que-hacemos-florecer`) has an `<img alt="">`, but it is `display:none` (empty image field), so no visible content image lacks alt.
- X3 adjacent: all 4 /meetings venue popups contain a "floorplan" link with `href="#"` (hidden while closed; not a room page, so outside X3).

## 4. Look at these
- C7 Burgundy: no item uses it, so the Burgundy hero version could not be seen live. Set one item to Burgundy and eyeball it.
- C5 at 1440: the floating "reserve a table" button overlaps the ENQUIRE link at one scroll position (`c5-group-dining-garden-1440.png`).
- Help-text jargon sweep done only on Dinings, Art, Artists, Meeting Venues, not all 26 collections.
