# Client copy sheet

`Guild-website-copy.xlsx`: every text block on every staging page (54 pages and CMS items), one row per block, with a screenshot of each section, a link that opens the page on that block, the night version, and a status (needs copy, from the client docs, please check). Shared sections are listed once. Built 3 Dec 2026 for Omar to fill in, so the remaining copy comes back block by block.

Rebuild (headless, read only):

```bash
node docs/specs/guild-content/client-sheet/sheetcap.mjs <tmp-dir> <path>...   # run from the repo root; paths: static pages plus /<collection>/<slug> for each live item
python3 docs/specs/guild-content/client-sheet/build-sheet.py <tmp-dir> docs/specs/guild-content/source docs/specs/guild-content/client-sheet/Guild-website-copy.xlsx
```
