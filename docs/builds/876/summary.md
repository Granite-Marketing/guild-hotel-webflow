## Summary
Adds the orphan script (V37): a small module that joins the last two words of paragraphs and headings with a no-break space, so text never ends on one lonely word. It runs before every text-splitting animation, and line-masked headings still reveal line by line.

## Go through with Stephen before merge
1. Should ignore-orphan on a parent also skip everything inside it, or only the element itself?
2. Fine to leave text that already ends on a no-break space as it is?
3. OK to keep the joined words together in every animated heading and hero on the site?
4. Release this module to staging after merge? The live check (/rooms, /offers, Zuma, Garden Terrace at 1440 and 390) can only run after release; it is unverifiable until then.

## Known residuals
- P2 dayNight.ts:108: day/night toggle drops the join.
- P2 swiperSliders.ts:27: slider and hover-image titles may undo the join.
- P2 splitRegistry.ts:40: site-wide no-break setting unchecked on headings with newlines or double spaces.
- P3 runtime-modules.md:18: no attribute section for the module.
Details: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/897 and small leftovers https://github.com/Granite-Marketing/guild-hotel-webflow/issues/807#issuecomment-8012837739

## Follow-ups filed
https://github.com/Granite-Marketing/guild-hotel-webflow/issues/890 (join can break in other SplitText users and after day/night)

## Visual review

Visual capture: 3 of 3 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/rooms` | 390 | ok | `rooms-phone.png` (local) |
| `/rooms` | 1440 | P3 | `rooms-desktop.png` (local) |
| `/offers` | 390 | ok | `offers-phone.png` (local) |
| `/offers` | 1440 | P3 | `offers-desktop.png` (local) |
| `/dining/zuma` | 390 | ok | `dining-zuma-phone.png` (local) |
| `/dining/zuma` | 1440 | P3 | `dining-zuma-desktop.png` (local) |

**Findings:** P3 #877 /rooms /offers /dining/zuma desktop capture.json The capture ran against the live staging site, not this branch's bundle (the module is not released), so it shows live behaviour, not the diff. fix: after release, re-check the four pages at 1440 and 390 (the Done-when live line); the Garden Terrace page was not in the reference list and was not captured.

**Not captured:** none (Garden Terrace page (V61) is outside the reference list and was not in the spec)

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-1` of this build.

## How it was validated
Type check and build pass; factory tests 7 of 7 for this work; browser spec 6 of 6; held-out checks 4 of 5 pass, 1 unverifiable (live pages).

## Post-deploy monitoring
After the release, check the four live pages at 1440 and 390 for a last line of at least two words.

Closes #876
Closes #877

🤖 Generated with [Claude Code](https://claude.com/claude-code)

## Already failing before this build

Red on `44abd28`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
