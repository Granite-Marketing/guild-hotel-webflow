verdict: ship

## Ponytail review of PR 954 (report only, nothing changed)

What this change does: the menu bar and hero text now appear much sooner, the menu bar turns army green over light sections, and map places turn copper. The accessibility and privacy buttons leave while the footer is on screen. The gallery's "click / drag" hint disappears after the visitor first uses the gallery.

Load assumed: a public hotel website. All of this runs in each visitor's own browser, so more visitors add no load.

Must fix: none. Should fix: none.

**Nice to have**

1. **A test that only repeats two numbers** (`tests/factory/hero-load-timing.test.mjs`)
   - **What this is:** A new test checks that the two delay settings equal 0.1 and 0.3.
   - **Problem:** The new browser test in `tests/visual/hero-on-load.spec.ts` already fails on the old delays, by measuring what a visitor sees. Changing a delay on purpose now means editing both.
   - **Fix:** Delete the file.
   - **If we skip it:** Nine extra lines to keep in step.

2. **The phone "no flash" rule has no real test** (`tests/visual/gallery-canvas.spec.ts`, last test)
   - **What this is:** A style rule hides the hint on phones before the site's script has run.
   - **Problem:** The test still passes if the rule is removed, because the script hides the hint before the test can see it.
   - **Fix:** In that test, block the script and check that the hint is still hidden with only the style file loaded.
   - **If we skip it:** Someone could break the rule, and phones would briefly show "click / drag" while the page loads.

Verdict: Ship.
Lean: -9 lines possible.
Not checked: the real accessibility and privacy buttons (the tests use stand-ins, so check them on staging after release, including when they load late with the footer already on screen); short pages where the footer shows at once, which would keep both buttons hidden; the live map and the live gallery hint. The hint's style file must also go into the Webflow embed when the hint is added.
