head: 5c9bc26cabdd6b5269753fa1da0bc6177d2ebbbc
round: 2

## Actionable findings
- P3 #5 scripts/api/webflow/press-reconcile.mjs:322 Press items read with `limit=100` and no pagination (autofix: safe_auto) fix: page with `offset` until `pagination.total` is reached so a collection past 100 items is not treated as missing and duplicated on --apply.

## Previous round
- #1 resolved: alias removed (press-reconcile.mjs:78), wrong-logo clear added (lines 161-165, 260-261); report rows 5 and 6 now show "no SVG" and Luxury Travel Diary is listed under outlets with no SVG; fix response records the staging PATCH of `logo: null` on exactly those two items.
- #2 resolved: report adds "Cards showing a stand-in hotel photo" (48 rows, line 297) and an "Old logos folder" section (line 301, OLD_LOGOS_FOLDER_NOTE).
- #3 resolved: mismatches listed, not patched, in a new report section via `differsFromSheet` (lines 273-276, 296); 17 rows listed for Stephen to decide.
- #4 resolved: `normaliseUrl` returns null on a bad URL (lines 93-98) and those rows go to a "Links that cannot be read" section (lines 142-145, 295) instead of aborting.
- #5 unresolved: fetch at line 322 still uses `limit=100` with no offset loop (not in the fix round's scope; P3).

## Spec
none. The delta completes F1 line 3 (images and unreadable links listed) and F2 lines 1 and 3 (wrong logo cleared, old folder listed).

## Standards
none. Report strings added in the delta contain no em dashes; tests extended and passing.

## Verdict
ready, every P1 and P2 from round 1 is resolved and the delta introduces no regression; only the P3 pagination residual remains.
