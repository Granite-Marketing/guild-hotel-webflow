## Summary

**What was built.** A sticky Book button (#707) that docks bottom-centre on phones and tablets after the hero, opens the booking menu, hides at the booking CTA or footer, and never shows at 992px and wider. A press excerpt script (#708) that reads the Press CMS, proposes a real article sentence verbatim for each card, writes a review sheet, and applies only approved rows (publishing only with its own flag).

## Go through with Stephen before merge

1. Does the sticky Book button appear at the right moment on your phone (it starts after the hero's height)?
2. Fine on tablets too, or phones only (it shows under 992px)?
3. OK to replace the outlet name with the sentence on press cards?
4. Any short sentence of Omar's that the "outlet name only" rule (4 words or fewer, no full stop) would wrongly list?
5. Happy with skipping sentences over 30 words rather than cutting them?
6. Set the Zyte key (`ZYTE_API_KEY`) before the first real run? None was found, so blocked articles show as key missing.
7. Any outlet that writes about another "Guild" (the script counts a capital-G "the Guild")?
8. Unverifiable: the scroll distance before the button appears (taste). Check on staging by eye.
9. Unverifiable: the home page console check ran on a fixture; the staging home page has no sticky Book element yet, so add it in the Designer, then check `/`.

## Known residuals

Filed as https://github.com/Granite-Marketing/guild-hotel-webflow/issues/728:
- P2 src/utils/stickyCta.ts:62 the 992px cut is decided once at load; a rotated tablet or widened window keeps the button.
- P3 press-excerpts.mjs:69 a huge HTML character code aborts the run.
- P3 press-excerpts.mjs:112 dotted abbreviations (U.S., a.m.) split sentences.
- P3 tests/scripts/press-excerpts.test.mjs:501 blocked page without key not tested as a sheet row.
- P3 press-excerpts.mjs:151 401/451 and 5xx mislabelled as dead links.
- P3 press-excerpts.mjs:136 an over-long first match is replaced by a later sentence (disclosed in the reason).

## Follow-ups filed

- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/718 (4 sticky-cta tests already fail on main)
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/728

## Visual review

Visual capture: 1 of 1 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | P2 | `home-phone.png` (local) |
| `/` | 1440 | ok | `home-desktop.png` (local) |

**Findings:** P2 #707 / phone home-phone.png:0 The staging home page carries no [data-sticky-book] element (curl count 0), so the sticky Book button cannot appear on / yet; the 390 show, tap-to-menu and hide Done-when lines are not visible in any capture. Full-page shots cannot show a fixed button anyway; behaviour rests on the fixture test only. fix: add the component to the home page in the Designer before relying on the live behaviour.

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-1` of this build.

## How it was validated

Typecheck, 218 factory tests and the build check pass. 30 press script tests pass. Held-out checks: 12 of 13 Done-when lines pass, 1 unverifiable (taste). New tests fail on the old code. 4 existing sticky-cta tests fail identically on main.

## Post-deploy monitoring

No additional operational monitoring required: nothing ships live until the component is added in the Designer and the script is run with approved rows.

Closes #706
Closes #707
Closes #708

🤖 Generated with [Claude Code](https://claude.com/claude-code)
