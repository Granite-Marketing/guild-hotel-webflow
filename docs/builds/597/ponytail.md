verdict: ship

What this change does: Page scrolling stalled when the pointer sat over the OpenTable booking iframe, because the iframe caught the wheel. The PR sets pointer-events none on every iframe when Lenis starts scrolling and restores each one's own value when it stops. It also adds a headless timing script, a unit test file and a docs note. Load assumed: one visitor per browser tab, a few iframes per page.

Must fix: none.

Should fix:
1. **Iframe added mid-scroll is not covered until the next scroll** (src/utils/lenisRootClass.ts, pauseIframesWhileScrolling)
   - What this is: Iframes are looked up once, at the moment scrolling starts.
   - Problem: An iframe that appears during a long scroll can still catch the wheel until the next scroll starts. OpenTable injects late, so this is possible but short-lived.
   - Fix: None needed now. The Done-when item (late iframes) is met for every scroll after injection.
   - If we skip it: At worst one stalled scroll on a slow connection.

2. **Restore can overwrite a value set by someone else mid-scroll** (same function)
   - What this is: On stop, each iframe gets back the value saved at scroll start.
   - Problem: If other code changed that iframe's inline pointer-events during the scroll, it is lost. Nothing in the repo does this today.
   - If we skip it: No effect now.

3. **The 'native with zero velocity' rule is covered by a fake, not real Lenis** (isReallyScrolling, tests/factory/iframe-scroll.test.mjs)
   - What this is: A workaround for Lenis 1.3.4 getting stuck in 'native'.
   - Problem: A Lenis upgrade could change this behavior and the unit tests would stay green. The headless script (scripts/iframe-scroll.mjs) would catch it, but only if someone runs it.
   - Fix: Re-run the script after any Lenis bump.

Nice to have: none.

Lean: -0 lines needed. The 141-line script is a dev check, not shipped code.
Verdict: Ship.
Not checked: I did not run the headless script or the tests; I read the code and the PR's recorded evidence.
