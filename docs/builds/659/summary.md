## Summary

Photo boards on /arts and /gallery no longer end on a lone photo. Rows pack as before; only when that leaves a single photo does the board repack, keeping photo order, row heights and rows close to their natural shape. Covers phone, tablet, desktop and every filter change.

Closes #659
Closes #660

## Go through with Stephen before merge

1. Is a slightly wider or narrower board (up to 40%, never below minimum) on small filtered views fine, or keep the width fixed and accept heavier crops (up to 31%)?
2. Is a small board (5 or 6 photos) sitting on a single row fine, or do you always want at least two rows?

## Known residuals

- P3 src/utils/galleryCanvas.ts:244 stretch limit typed as 1.15 instead of the constant.
- P3 src/utils/galleryCanvas.ts:223 layout comment still says greedy only.
- P3 src/utils/galleryCanvas.ts:142 packRows exported but unused.
- P2 tests/visual/gallery-canvas.spec.ts:169 three older tests fail on main too (not caused here).
Review residuals: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/665

## Follow-ups filed

- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/661 (three red gallery canvas tests on main)
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/665 (review residuals)

## Visual review

Visual capture: 2 of 2 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/arts` | 390 | ok | `arts-phone.png` (local) |
| `/arts` | 1440 | ok | `arts-desktop.png` (local) |
| `/gallery` | 390 | ok | `gallery-phone.png` (local) |
| `/gallery` | 1440 | ok | `gallery-desktop.png` (local) |

**Findings:** none

**Not captured:** none (but note: capture ran against the staging site, which serves the already released script bundle, not this diff. The board shots show the pre-change or released behaviour and cannot prove the Done-when; the new visual tests are the evidence for it. Widths 800 and the filter cases are not covered by capture, which shoots only 390 and 1440.)

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-1` of this build.

## How it was validated

Held-out checks 6 of 6 passed; a sweep of 234 layouts never left a lone row. 9 of 10 new browser tests fail on the old code and pass now (the tenth is a regression guard). 3 older tests fail identically on main. Mechanical checks (typecheck, factory tests, build check) pass.

## Post-deploy monitoring

After release, check /arts and /gallery on staging at 800 and after a few filter changes; capture could not cover those.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
