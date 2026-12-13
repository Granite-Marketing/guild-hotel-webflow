status: complete

- #661: merge commit c4131ad (built directly on the build branch, one ticket). Tests changed: tests/visual/gallery-canvas.spec.ts (zoom and filter label checks now read the aria-label; new touch journey "tap to enter: a swipe scrolls the page until entered, then a finger drags the board; exit leaves" replaces the retired joystick test). Fixture tests/visual/fixtures/gallery-canvas.html now matches live markup (reset reads "zoom", enter and exit links, no joystick).
- Red runs: on 52f8368 the three named tests failed (label "Normal" text, joystick never is-active). With the label fixed, the zoom test still failed on the old module: "At 0.5 the whole board fits" received 1478 > 1440 (regression from #666; the pre-#666 module passes). After the fix it passes. Touch journey MUTATION run: `gated` forced false fails at `toHaveClass(/is-gated/)`.
- Green: gallery-canvas + gallery-filter 23/23, test:factory 291/291, pnpm check clean.
- Assumptions: row 1 in ASSUMPTIONS.md (rows wrap at the overview width).
