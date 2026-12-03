# Client copy sheet

`Guild-website-copy.xlsx` (v3, 3 Dec 2026): one tab per live page named after the page (static pages and CMS pages such as "Dining - Zuma San Diego"), then "About the lists", then one "List - X" tab per collection that is not a page (Offers, FAQs, Map Places...). List content also shows in place on the pages, tagged purple, except FAQs and anything repeated word for word. Sections have a grey header row with a screenshot; items alternate shading; "Where it lives" says Page, Component or List. Decisions questions live in `decisions.json`.

Rebuild (headless, read only; run from the repo root):

```bash
set -a; . ~/guild-hotel-webflow/.env; set +a
node docs/specs/guild-content/client-sheet/sources.mjs <tmp-dir>          # page text and CMS values from the Data API
node docs/specs/guild-content/client-sheet/capture.mjs <tmp-dir> <path>... # static pages plus one item per CMS template
python3 docs/specs/guild-content/client-sheet/build-sheet.py <tmp-dir> docs/specs/guild-content/source docs/specs/guild-content/client-sheet/Guild-website-copy.xlsx
```

The template page list and staging URL are set at the top of `build-sheet.py`. Planned: turn this into a factory skill so any Webflow build can produce the same sheet.
