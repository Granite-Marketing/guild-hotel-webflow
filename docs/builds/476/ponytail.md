verdict: ship

What this change does: PR 496 ships Omar's 28 Nov feedback. Phone carousels now advance every 3s and pause on touch. The hero loads in order (photo, nav, copy). Art pop-ups swap in place. The Book a table pop-up swaps venue photos on hover. Button shapes, caption numbers and the smooth-scroll jitter are fixed. Load assumed: a marketing site, many visitors, each running the scripts only in their own browser.

Must fix: none found.

Should fix:
1. Venue photos load on phones for nothing (`src/utils/hoverImageSwap.ts`, `prepareVenueSwap`)
   - What this is: The Book a table pop-up copies each venue photo into the left image area, marked `loading = 'eager'`.
   - Problem: On phones that area is hidden, but eager images still download. Every phone visit pays for the extra photos before the pop-up opens.
   - Fix: Skip the copies when the hover media query does not match, or set `loading = 'lazy'`.
   - If we skip it: Slightly slower phone loads. No broken behaviour.
2. Only the timer is tested (`tests/factory/auto-advance.test.mjs`)
   - What this is: The test covers `createAutoAdvance` (3s tick, stop, restart).
   - Problem: The touch pause, the visibility check, the in-place pop-up swap and the venue swap have no test that fails when they break. Visual captures cover them once, not on later changes.
   - Fix: One test for `bindAutoAdvance` with a fake element, checking it pauses on `pointerdown` and restarts a full interval after `pointerup`.
   - If we skip it: A later edit could silently make carousels spin while touched.

Nice to have:
3. `lenisRootClass.ts` overwrites Lenis's own `updateClassName`, an internal method. A Lenis upgrade that renames it would quietly bring the jitter back. Pin the Lenis version where it is loaded, or note the version in the file header.
4. The 30-odd `docs/builds/476/*` files add noise to the PR diff. They are the build record, so keep them; just review `src/` and `docs/reference/` only.

I checked and found fine: the 3s timers (stop on cleanup, no double intervals), desktop paths unchanged by the 767px media query, Swiper autoplay (bundle build includes it), nav fail-safe after 3s if the bundle never runs, no site CSS depends on the removed `lenis-smooth` and `lenis-scrolling` classes.

Verdict: Ship.
Lean: -0 lines possible.
Not checked: real-device smoothness, timed frames and the Webflow Designer state. The visual stage covered those.
