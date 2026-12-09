# Implement decisions

- Build #660 with a single implementer subagent; alternatives: lead builds it inline; why: stage rules say one implementer per ticket in its own worktree; landed: progress/implement.md
- Allow a board to pack as a single row when that avoids a lone photo; alternatives: force two rows for 4+ photos (builder's first cut); why: simulation with fixture shapes showed 6 at 1440 and 5 at 390 go from 44% / 54% crop to 0%; landed: src/utils/galleryCanvas.ts cheapestRows
- Board flush width may flex (0.6x to 1.4x, never below the minimum) only when the fixed-width repack leaves a row over 15% off natural and flexing lowers it; alternatives: always pick the cheapest width (builder's first cut), never flex; why: keeps "board width rules unchanged" for most boards while avoiding 26% crops at 800 with 8 photos; landed: src/utils/galleryCanvas.ts packRows, ASSUMPTIONS.md row 1
