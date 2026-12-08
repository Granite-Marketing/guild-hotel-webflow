verdict: ship

What this change does: The /rooms quiz no longer matches rooms by CMS tags. A 100-row table in `src/utils/roomsQuizResults.ts` (guests|stay|priority) lists the cards to show, main room first, then the alternate. Cards are found by their /rooms/{slug} link, moved into table order, and get a count box ("2x Rooms", "High floor"). The 5+ line shows only for 5+ guests. Rooftop of the change: Rooms template booking button is added to stickyCta (Q8).

Must fix: none found.

Should fix: none.

Nice to have:
1. **Old hidden lines kept** (`src/utils/roomsQuiz.ts`, `oldLines`)
   - What this is: Code still hides the closest, empty and loading lines, which are never shown now.
   - Problem: Dead handling that must be read and kept in step with the Designer.
   - Fix: Delete `oldLines` and the three attributes in the Designer once the page is cleaned up.
   - If we skip it: Nothing breaks; only a few extra lines stay.

Checked: table has all 100 keys and only known room slugs, Q1/Q5/Q7 cases in the Done-when match the table, back button clears cards, boxes and the 5+ line, odd card count gets the wide class, an unknown key returns no cards (nothing shown, no crash). Cards missing in the CMS are skipped silently.

Lean: about -6 lines possible.
Not checked: tests were not run here, and the live Webflow page was not opened.
