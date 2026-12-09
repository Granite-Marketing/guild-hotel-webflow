head: 5c9bc26cabdd6b5269753fa1da0bc6177d2ebbbc
verdict: pass
attempt: 1

Baseline: new test file imports a script absent at base, so no known-red on base. Live checks ran against the Press CMS and Assets APIs at this HEAD.

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| F1: every sheet link has a Press item, no homepage placeholders | live CMS: 66 items, 0 drafts, 62 distinct kept sheet links, 0 missing, 0 homepage or invalid external-urls | pass | Card click-through at 390 and 1440 not re-run this attempt (earlier attempt saw all 66 hrefs on staging) |
| F1: unconfirmed categories listed, not guessed | docs/feedback/press-links-2026-12-07.md has a Tab column per link, plus 17 title or outlet mismatches and 6 held conflicts (answered-escalation approach) | pass | |
| F1: unreadable or unmatched items listed | report lists 5 fix-or-drop, 6 held conflicts, 5 repeats, 0 unreadable, 48 stand-in photos | pass | |
| F2: card shows outlet logo where an SVG exists | live CMS: 61 sheet-matched items, 23 without logo; report marks those "no SVG" | pass | Day/night legibility not exhaustively judged |
| F2: 16 new logos present, not uploaded twice | assets API: 20 press-logo-* assets, 0 duplicate names | pass | Folder membership not exposed by API (folder count read as 0) |
| F2: no-SVG outlets, unmatched SVGs, unreachable files listed | report has no-SVG column per item and folder inventory | pass | |
| new tests fail before the change | tests/scripts/press-reconcile.test.mjs: 17 pass at HEAD; imports press-reconcile.mjs, absent at base, so fails there | pass | |
