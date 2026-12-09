head: d9d05fdb1cd11bbe94e8ff8ca2ed75787d7ee8f9
round: 1

## Actionable findings
- P1 #1 scripts/api/webflow/press-reconcile.mjs:77 Luxury Travel Diary cards get the Luxury Travel Daily logo (autofix: safe_auto) fix: drop 'luxury travel diary' from the luxurytraveldaily names (they are different outlets), re-run with --apply to clear the logo on rows 5 and 6, and list Luxury Travel Diary under "Outlets with no supplied SVG"; note the script only adds logos, so the clear needs a PATCH of `logo: null` on those two items.
- P1 #2 scripts/api/webflow/press-reconcile.mjs:268 Report never lists the images and old-folder logos Stephen must supply (autofix: gated_auto) fix: add a report section listing every card given a stand-in hotel photo (pressWrites creates/updates with `image` from standInImages) so Stephen knows which images to send, and a line stating the old logos folder on Stephen's Mac (guild-press-old) could not be reached; Done-when F1 line 3 and F2 line 3 require both to be listed.
- P2 #3 scripts/api/webflow/press-reconcile.mjs:239 Matched items keep stale titles and publication from the old placeholder content (autofix: gated_auto) fix: compare the sheet headline and outlet with the matched item's name and publication and list mismatches in the report (row 46 "7 Ways ... San Diego" sits on a Houston-titled item `13-ways-...-houstons-...`; row 37 National Geographic sits on slug `architectural-digest`), or patch name/publication from the sheet.
- P2 #4 scripts/api/webflow/press-reconcile.mjs:91 One malformed sheet link throws and aborts the whole run (autofix: safe_auto) fix: wrap `new URL` in try/catch, return a sentinel, and list unreadable links in their own report section (Done-when F1 line 3: links that cannot be read are listed).
- P3 #5 scripts/api/webflow/press-reconcile.mjs:290 Press items read with `limit=100` and no pagination (autofix: safe_auto) fix: page with `offset` until `pagination.total` is reached so a collection past 100 items is not silently treated as missing and duplicated on --apply.

## Spec
- F1 line 1 ("Every press link in the sheet has a Press CMS item ... no placeholder publication homepage links left on matched items"): met in the report (59 matched, 0 left to create; held, repeated and fix-or-drop rows listed). The 390/1440 card checks are for the visual reviewer.
- F1 line 2 (categories not confirmed): the clarification says keep the five tabs and list every choice; the report's Tab column does that. Met.
- F1 line 3 ("Any link, image or existing placeholder item that cannot be read or matched ... is listed for Stephen, who is providing the images"): partial. Unmatched links and CMS items are listed, but images are not (see #2), and unreadable links crash rather than list (#4).
- F2 line 1 (each card whose outlet has an SVG shows that logo): partial; Luxury Travel Diary shows another outlet's logo (#1). Day/night legibility is for the visual reviewer.
- F2 line 2 (16 logos present, not re-uploaded): met; the report reads the folder (16 SVGs) and the script uploads nothing.
- F2 line 3 ("any old-folder files the builder cannot reach are listed"): not met; the report never mentions the old folder (#2).
- Behaviour nobody asked for: stand-in hotel photos are written onto new and matched cards (pressWrites, line 236 and 243) although the issue says Stephen provides the images. Acceptable as a placeholder only if listed for him (#2).

## Standards
- No canon violations found. The script reuses the existing `parseCsv` helper, keeps IDs in webflow-ids.md, has tests (pass), and report text avoids em dashes as required. CMS writes were made under the ship-spec approval on a red-risk ticket; publish targets the webflow.io staging domain only.

## Build vs buy lens
none (no approved libraries are declared; the CSV parsing reuses the repo's own helper)

## Verdict
fix-first, a wrong outlet logo is live on two cards and the report omits the images and old-folder logos Stephen must supply, both Done-when lines.
