verdict: ship

What this change does: It adds a sticky Book button for phones and tablets (under 992px). It appears after the hero is scrolled past and hides over the booking CTA and footer. It also adds a press script. The script proposes real article sentences for Press cards in a review sheet, and writes only approved rows.

Must fix: none.

Should fix:
1. **Sticky Book ignores a resize past 992px** (`src/utils/stickyCta.ts`, the `phoneOnly` check)
   - What this is: The width test runs once, when the page loads.
   - Problem: A tablet turned from portrait (768) to landscape (1024) keeps the button on a wide layout. A window that loads wide and is then narrowed never gets the button.
   - Fix: Re-run the setup when the width crosses 992px, for example with a `matchMedia('(min-width: 992px)')` change listener. Or accept it: real phones never cross 992.
   - If we skip it: Rotated tablets show a floating Book button on the desktop layout.

Nice to have:
2. **Publish pushes the whole staging site** (`press-excerpts.mjs`, `publish()`)
   - What this is: `--publish` publishes the site, not just the press items.
   - Problem: Any other unpublished staging edits go live at the same time.
   - Fix: None needed. It is behind its own flag, and the project rule is to publish once. Check staging is clean before using it.

Lean: nothing worth cutting. The entity table is long but needed, since Node has no built-in HTML decoder.

Verdict: Ship. Fix 1 only if tablets in landscape matter.
Not checked: I did not run the code or the tests. I read the source diff only (docs/builds artefacts skipped).
Assumed load: one editor running the script by hand, and normal site traffic for the button.
