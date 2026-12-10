# LA1: underlines arrive with their text (#750)

Staging with this branch's bundle swapped in, headless Chromium, 10 Dec 2026, sampled on every frame. "Early" means the line had width while under a quarter of the word showed.

| Page (390 and 1440) | Live bundle | This branch |
|---|---|---|
| /contact, day and night | early for 750 to 900ms | never |
| /guidelines | 330 to 380ms | never |
| /press | 410 to 780ms | never |
| /legal-corporate/corporate | 190 to 280ms | never |
| /legal-corporate/legal | 210 to 250ms | never |

- After the reveal and after a resize every line is full width and in the text's colour, /contact at night included.
- Hover wipes the line out and back on all five pages. /legal at 390 gave no valid hover reading.
- Reduced motion: every line full on every frame on /contact. The fixture covers the rest.
- No console errors on the five pages in a full scroll at either width.
- `la1-frames-before-after.webp`: timed frames from first paint on /contact.
