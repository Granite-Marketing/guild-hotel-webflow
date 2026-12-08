verdict: ship

What this change does: Lenis (the smooth-scroll library) used to turn off mouse events on iframes while the page scrolled. An earlier change removed that, so the OpenTable booking widget caught the wheel and the page stalled. This PR puts the rule back inline, per iframe, with no class change on the page root. It looks up iframes fresh at each scroll start, so late-injected embeds are covered. A new script (scripts/iframe-scroll.mjs) and a solutions note back it up.

Must fix: none.

Should fix: none.

Nice to have:
1. Stale element after removal (`src/utils/lenisRootClass.ts`, pauseIframesWhileScrolling)
   - What this is: the saved list of paused iframes lives until the scroll ends.
   - Problem: an iframe removed mid-scroll gets one harmless write on a detached node. No visible effect.
   - Fix: none needed.
   - If we skip it: nothing happens.
2. Iframe injected mid-scroll (same file)
   - What this is: an iframe that appears during an ongoing scroll is not paused until the next scroll starts.
   - Problem: it can catch one wheel for the rest of that single scroll. Rare; OpenTable loads long before a user scrolls over it.
   - Fix: none needed unless QA sees it.
   - If we skip it: at most one small stall on a late embed.
3. Page default in scripts/iframe-scroll.mjs is /dining/garden-terrace, while the issue names /dining/dining-gardenterrace. Pass --page when running it for evidence.

What I checked: all of src/utils/lenisRootClass.ts and lenisGsap.ts changes, the four new tests (each names the mutation that turns it red and covers pause/restore, late iframe, no repeat writes, the Lenis 'native' velocity-0 case), and the header of the check script. The 'native' guard is a sound fix for a real Lenis 1.3.4 quirk and is tested. Restoring each iframe's own inline value is correct.

Verdict: Ship.
Lean: -0 lines possible.
Not checked: I did not run the headless script against staging or the full test suite.
