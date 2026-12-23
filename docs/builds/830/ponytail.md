verdict: ship

What this change does: Removes the rooms quiz "room block" line (RQ3) and the booking links module (BK1). It also makes anchor links arrive within about a second and stay clear of the fixed nav, even when lazy images move the page (E3). The PR body already says BK1 must wait for the Designer ticket.

Must fix: none.

Should fix:
1. **A finished-early anchor scroll can keep pulling the page back** (`src/utils/lenisGsap.ts`, followTarget, about L120-160)
   - What this is: While an anchor scroll runs, a size watcher re-aims the scroll at the target when the page grows. It switches off only on arrival, mouse wheel or touch.
   - Problem: Keyboard scrolling (space, arrow keys) or dragging the scrollbar interrupts the scroll without a wheel or touch event. The watcher stays on, and the next lazy image that loads yanks the visitor back to the section.
   - Fix: Also stop on `keydown` and `pointerdown`, or stop after a fixed time (for example the deadline plus one second).
   - If we skip it: Rare, desktop only, and short lived. Visitors may feel the page fight them for a moment.
2. **The watcher fires once at start** (same function)
   - What this is: A size watcher reports once as soon as it starts watching.
   - Problem: That first report re-starts the scroll we just started. It is harmless but wasted work, and it resets the animation clock.
   - Fix: Skip the first callback.
   - If we skip it: No visible harm.

Nice to have: the shorter duration (0.5s to 0.8s) applies to every user of `anchorScrollOptions`, including the sticky tabs, not only page anchors. That matches the spec's intent, but it is a site-wide feel change worth a look on staging.

Lines I would cut: none. Deletions (bookingLinks, group line, old CSS, tests) are clean and docs are updated.

Tests: the new 390 and 1440 anchor tests check arrival time and the 4px gap. The old reproduction is in the validation notes.
Not checked: behaviour on a real phone with real lazy loading.
Lean: -0 lines possible.
Verdict: Ship. Fix 1 first if cheap.
