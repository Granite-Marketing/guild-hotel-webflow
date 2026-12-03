# Client copy sheet

`Guild-website-copy.xlsx` (v2, 3 Dec 2026): one tab per static page, one per CMS template page, one per CMS collection. Each section has a grey header row with its screenshot; slides, cards and items alternate shading; "Where it lives" says Page (blue), Component (green, shared or text set on this page) or CMS (purple, with the collection tab to fill in). Every row links to the live page with that line highlighted. Shared components and CMS items are listed once.

Rebuild (headless, read only; run from the repo root):

```bash
set -a; . ~/guild-hotel-webflow/.env; set +a
node docs/specs/guild-content/client-sheet/sources.mjs <tmp-dir>          # page text and CMS values from the Data API
node docs/specs/guild-content/client-sheet/capture.mjs <tmp-dir> <path>... # static pages plus one item per CMS template
python3 docs/specs/guild-content/client-sheet/build-sheet.py <tmp-dir> docs/specs/guild-content/source docs/specs/guild-content/client-sheet/Guild-website-copy.xlsx
```

The template page list and staging URL are set at the top of `build-sheet.py`. Planned: turn this into a factory skill so any Webflow build can produce the same sheet.
