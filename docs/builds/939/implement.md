status: complete

- #940 (NEW-02, SW-01, SW-04): merge c267766. Tests added: tests/factory/hero-load-timing.test.mjs (1), tests/visual/hero-on-load.spec.ts (6), tests/visual/map-pins.spec.ts (1), tests/visual/nav-theme.spec.ts (1).
- #941 (SW-05): merge f6b7c05. Tests added: tests/visual/footer-floating-buttons.spec.ts (14) with its fixture.
- #942 (NEW-05): merge 75a9133. Tests added: tests/visual/gallery-canvas.spec.ts (8 hint tests), fixture option `?hint`.
- Changeset: .changeset/final-feedback-939.md. No version bump or tag.

## Red runs on the old code
- #940, `src` at 1667e91: `npx playwright test hero-on-load nav-theme map-pins`, 8 failed, 16 passed. Nav `Expected: < 0.45 Received: 0.718`; busy bundle `Expected: > 0.8055 Received: 0.7698`; video hero `Expected: < 1.95 Received: 2.215`; nav colour `Expected: "rgb(41, 49, 12)" Received: "rgb(38, 33, 24)"`; map pins toEqual failed. hero-load-timing: 1 fail.
- #941, module call removed from the fixture: `npx playwright test footer-floating`, 12 of 14 failed, `toBeHidden() Expected: hidden Received: visible`. The two that pass are "without either service nothing happens", which holds today too.
- #942, `galleryCanvas.ts` at 1667e91: `npx playwright test gallery-canvas -g "hint:"`, 7 failed, 1 passed, `visibility Expected: "hidden" Received: "visible"`. The one that passes guards against the hint leaving too early.

## Checks on 75a9133
- `node scripts/build-preflight.mjs packages && pnpm check`: exit 0. `pnpm build:check`: exit 0.
- `pnpm test:factory`: 315 pass, 3 fail, the three listed as already failing. hero-load-order and hero-video-load pass unedited.
- Visual specs for hero, nav, map, footer, reveals, line masks, gallery, sticky buttons, day and night, anchors: 188 passed.
- No em dash added. ESLint has no config in this repo and prettier is not installed, so no lint or format run was possible.

## Live staging pages with this bundle swapped in, 390 and 1440
- /: six loads, nav seen 111 to 205ms and text 342 to 660ms after the bundle's nav animation was first seen, nav always first. The slowest pair ran with four pages loading at once.
- /meetings: nav clone fully shown in rgb(41, 49, 12) over cream, cream over the photo. /contact unchanged.
- /neighborhood: places rgb(144, 110, 88) with the green ring, hotel pin green, selected place terracotta.
- / footer: both buttons hidden, inert and not covering anything; back above it; privacy banner stayed until answered.
- /gallery and /arts: checked by the #942 builder with a stand-in hint, since the hint element is not on staging yet.
- visual-capture: 6 of 6 pages, no overflow, no console errors. It ran once on the merged branch; before each merge the builders took their own staging screenshots with a script, because visual-capture needs the run state that only the build folder has.

## Not checked live
- A video hero: every hero sampled on staging has an empty video link. Covered by browser and unit tests.

## For the release ticket
- The hint goes directly in the gallery section beside `.gallery-all_enter`, positioned absolute, with no `data-reveal`; the Gallery Canvas Styles embed takes the updated `docs/reference/site-head/gallery-canvas.css`, or phones may flash the hint before the script runs.
- The consent blocker exemption in the spec's NEW-02 constraint is in no code ticket and was not touched.

Assumptions: docs/builds/939/ASSUMPTIONS.md rows 1 to 4.
