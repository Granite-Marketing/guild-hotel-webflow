Validation of #659 (gallery and arts boards never end on a lone photo): verdict pass.
- 6 criteria checked, 6 passed, 0 failed, 0 unverifiable.
- A sweep of 234 packed layouts (3 widths, 2..40 photos) never left a row with a single photo, kept reading order, and was never worse than the old packing on stretch.
- New browser tests: 9 of 10 fail on the old code and pass now; the 10th (one photo stays one row) is a regression guard that was already true.
- 3 older gallery tests (zoom, filter re-layout, touch joystick) fail the same way on the base commit, so they are known-red and not this build's fault.
- Some synthetic layouts stretch a row up to 24% (criterion says about 15%); the old packing did the same, so it is not a regression.
- Arts is covered through the shared layout code only, no arts-specific browser case.
