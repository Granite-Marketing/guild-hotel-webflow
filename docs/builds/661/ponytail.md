verdict: ship

What this change does: The gallery board lays photos out in rows. This PR makes a lone leftover photo join or borrow from a neighbour row only when the row stays within the overview width, so the zoomed-out board fits the window. It also updates the visual tests and test page to the tap-to-enter design (no joystick, "zoom" label) and adds a unit test for the row packing.

Must fix: none.

Should fix:
1. **Unit test cuts the function out by text** (`tests/factory/gallery-canvas-pack-rows.test.mjs:L8-10`)
   - What this is: The test finds `const packRows = ` in the source and the first `\n}\n` after it, then runs that slice.
   - Problem: If someone adds a nested function or a blank-line change before the closing brace, the slice breaks or cuts early, and the test fails for the wrong reason.
   - Fix: Leave as is for now; if it breaks, export `packRows` for tests only. No change needed to ship.
   - If we skip it: A confusing test failure someday, not a product bug.

Nice to have:
2. **Leftover note in a test** (`tests/visual/gallery-canvas.spec.ts`, the `MUTATION:` comment)
   - What this is: A comment describing how the test was proven to fail.
   - Problem: It reads as build-process noise in the code.
   - Fix: Delete the comment. About 1 line.
   - If we skip it: Nothing breaks.

Checked: the packing loop walks rows from the end, so a row left alone after borrowing is handled on the next step; when nothing fits, the photo stays alone (documented). Tests cover the fit, borrow, merge and no-limit cases. The runtime-modules doc matches the code.

Verdict: Ship.
Lean: -1 lines possible.
Not checked: I did not run the visual tests (they need the browser and jsDelivr).
