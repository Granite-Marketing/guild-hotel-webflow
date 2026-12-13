# Fix report, #661 round 2

- Applied R1 (the only listed finding). When the gallery tidies a lone photo at the end of a row, it now only joins or borrows from a neighbour if the row stays inside the zoomed-out window width.
- If neither fits, the photo stays on its own row: the whole board fitting the overview beats avoiding a lone photo. With no width cap the old behaviour is unchanged.
- New test `tests/factory/gallery-canvas-pack-rows.test.mjs` failed on the old code (a 1400px row against a 1000px cap) and passes now. Typecheck clean; the gallery canvas browser tests pass 20 of 20.
- R2 and R3 (small test-file tidy-ups) were not in the gate list and stay residuals.
- Nothing for Stephen to decide at merge from this round.
