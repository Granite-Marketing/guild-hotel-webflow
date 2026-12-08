status: complete

- #660: merge 47fde2b (ticket commits 7db336a, 21294b7). Tests added in tests/visual/gallery-canvas.spec.ts: "last row: N photos at W never end on a lone photo" (6, 11 at 1440; 5, 8, 11 at 800; 5, 9, 13 at 390), "last row: a filter that leaves a lone last photo is rebalanced" (dining), "last row: one visible photo stays a single row". Fixture gains `?photos=N` (default 24 unchanged).
- RED run: `npx playwright test tests/visual/gallery-canvas.spec.ts -g "last row"` against the unfixed packing: 9 failed (last row length received 1), 1 passed (single-photo case). GREEN: 10 passed. Worst row distortion in new cases 14.9%.
- Full gallery canvas spec: 14 passed, 3 failed; the same 3 (zoom label, filter Normal, touch joystick) fail on base a017a03 untouched, filed as #661.
- `node scripts/build-preflight.mjs packages` rc 0; `pnpm check` clean; factory tests gallery-canvas-css and tab-dropdown-canvas-open pass. No eslint config or prettier in the repo. Em dash scan clean.
- Assumptions: ASSUMPTIONS.md rows 1 (width may flex only when a repack would crop over 15%) and 2 (small boards may sit on one row).
