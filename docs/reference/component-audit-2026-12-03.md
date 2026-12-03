# Component audit, 3 Dec 2026

Visual report: https://claude.ai/artifact/AiVZgGVrJeXBL54DrYnNnw

Source: Webflow Data API (56 components, page DOMs) plus the live staging HTML of one page per template. "Versions" = distinct class structures of a section family across pages.

| Section | Pages | Versions | Built as | Status |
|---|---|---|---|---|
| CTA booking newsletter, footer links, FAQ accordion, site nav, book menu, legal text | 2 to 27 | 1 | one component each | shared |
| Hero fullbleed centered | 19 | 3 | one component, variants | shared |
| Offers slider split | 14 | 3 | component + restyled copy on / | check |
| Card carousel header left | 12 | 3 | component, differs on dining and room pages | check |
| Script intro centered | 11 | 4 | component, four builds | check |
| Gallery mosaic captioned | 7 | 2 | component, /history differs | check |
| Venue card fullbleed | 6 | 8 | 2 components on /, hand-built on /dining, /arts, /meetings, /legal-corporate/*, /rooms/* | copies |
| Split image text (light) | 7 | 9 | 9 components on one class family | copies |
| Map feature | 8 | 3 | 3 components | copies |
| Image trio text | 4 | 3 | 3 components | copies |
| Form split script contact | 5 | 5 | 5 form components | copies |
| Tab pills intro | 6 | 4 | component on 4 pages, hand-built on 2 | copies |
| Article card staggered | 6 | 5 | hand-built per listing page | copies |
| Gallery all | 2 | 2 | hand-built | copies |
| Timeline scatter images | 2 | 2 | component on /guidelines, copy on /neighborhood | copies |
| Buttons | all | 12 styles | 248 buttons, no component | copies |

Proposed order (not approved yet): Button and Button Pair components; Venue Card from the CMS; one Listing component; merge Split, Map and Trio into variant components; forms with the D14/D15 work.

Learning for the starter: a section on two or more pages is a component before it ships; buttons are a component from day one; similar layouts are one component with variants; the page check flags a family with more than one build.
