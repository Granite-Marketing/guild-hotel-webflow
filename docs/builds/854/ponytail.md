verdict: ship

What this change does: PR 896 is the 23 Dec Guild feedback round: hero photo no longer fades (V9), room captions wait for the docked button (V6), wide tab bars use the compact selector (V16), the sticky tab bar ends at the last tab's section (V15), gallery shuffle, edge room and four zoom steps (V27 to V29), and hover photos read each item's own image (V21, V22). Load assumed: a marketing site, one visitor per browser, so no server or scale concerns. I read the six changed src files, the CSS and the runtime notes. I did not run the tests.

Must fix: none.

Should fix
1. **Runtime notes still say the compact bar is phone only** (`docs/reference/runtime-modules.md:1555`)
   - What this is: The tabDropdown section describes the compact selector.
   - Problem: It still says "Below 768px" and "desktop renders display: contents". V16 now makes rows wider than 800px compact at every width.
   - Fix: Change that paragraph to match the new header in `src/utils/tabDropdown.ts`.
   - If we skip it: The next person reads the notes and thinks a wide desktop bar is a bug.
2. **Tab bar width is measured on every resize frame** (`src/utils/tabDropdown.ts`, `rowWidth` and the resize listener)
   - What this is: To decide compact or not, it briefly sets the bar to max-content, reads its width, and restores it.
   - Problem: That forces a layout per bar per resize frame, and the listener is never removed. Fine on a few bars, wasted work while dragging a window.
   - Fix: Skip the measure when the window width has not changed, or use a ResizeObserver on the bar's parent.
   - If we skip it: Slightly janky window resizing on pages with many bars. Not visible to normal visitors.

Nice to have
3. **Two stacked doc comments** (`src/utils/heroImageScale.ts`, above `HERO_IMAGE_FADE_DURATION`): the second comment (about the D6 video dissolve) should be merged into the first or sit on its own constant. Cosmetic.

Verdict: Ship.
Lean: -2 lines possible.
Not checked: tests and browser behaviour were not run here; the pipeline's own validate and visual stages cover them. The PR also carries about 4,000 lines of `docs/builds/854/` artefacts, which is normal for this pipeline.
