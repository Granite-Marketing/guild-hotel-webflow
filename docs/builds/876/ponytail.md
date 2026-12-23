verdict: ship

What this change does: A new module (removeOrphans) joins the last two words of every p, h1 to h6, .orphan-free and [orphan-free] element with a no-break space, so no line ends on one word. It skips elements with child elements and anything inside [ignore-orphan], and writes through the text node. It runs once in the entry after dayNight and before the text-splitting modules. The shared SplitText wrapper now sets reduceWhiteSpace: false so the join survives splitting.

Must fix: none.

Should fix:
1. **The SplitText setting applies to every split on every page** (`src/utils/splitRegistry.ts:L40`)
   - What this is: reduceWhiteSpace: false is set for all tracked splits, not only joined text.
   - Problem: It could change how stray whitespace (double spaces, newlines in CMS copy) is kept in split headings. No test shows a page where this changes line breaks.
   - Fix: Run `pnpm where-used` on the split modules and check one or two heavy pages at 1440 and 390 after release, as the live Done-when already asks.
   - If we skip it: A rare extra gap in some split heading, found by eye later.
2. **Only the first text node is joined** (`src/utils/removeOrphans.ts:L44`)
   - What this is: After normalize(), a childless element has at most one text node, so this is correct today.
   - Problem: None now. Noted only because the element.children check is what makes it safe.
   - If we skip it: Nothing.

Nice to have:
3. The import for removeOrphans sits between placeholderLinks and pressCategories, out of alphabetical order (`src/index.ts:L56`). Cosmetic.

Lean: -0 lines possible. The module is small, has one job, and the tests cover each rule in the Done-when (one word, second run, leading and trailing space, markup-looking text, entry order).

Not checked: live pages at 1440 and 390 (needs the release), and CMS text that Finsweet adds after load, which this one-time run will not reach.
