## Summary

The Reserve a table button tests had drifted from your 17 Nov change (phones show it only after a short scroll; desktop shows it docked on load). The test page still used the old setup, so four tests failed. The tests and test page now follow the 17 Nov behaviour, and the 120px phone threshold is shared by the live code and the test page (same value, no live change). The old tests fail on the old code; the new ones pass.

## Go through with Stephen before merge

None.

## Known residuals

- P3 tests/visual/sticky-cta.spec.ts:78: phone test does not check it stays hidden just under the 120px threshold.
- P3 tests/visual/fixtures/sticky-cta.html:13: a desktop hero taller than the screen is no longer exercised.
- P3 src/utils/stickyCta.ts:36: module gains a second named export.
Staged for your decision: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/786

## Follow-ups filed

https://github.com/Granite-Marketing/guild-hotel-webflow/issues/786

## Visual review

Visual capture: 1 of 2 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | ok | `home-phone.png` (local) |
| `/` | 1440 | ok | `home-desktop.png` (local) |
| `/tests/visual/fixtures/sticky-cta.html` | - | not captured: test fixture, not served by the staging site the capture runs against (HTTP 404) |  |

**Findings:** none

**Not captured:** /tests/visual/fixtures/sticky-cta.html: test fixture, not served by the staging site the capture runs against (HTTP 404). The diff is test-only plus a constant extraction (RESERVE_PHONE_SHOW_AFTER = 120, same value as before), so the live pages are visually unchanged.

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-2` of this build.

## How it was validated

Sticky CTA spec: 8 passed. Held-out checks: 2 of 2 passed. Typecheck, factory tests and build check all pass.

## Post-deploy monitoring

No additional operational monitoring required: test-only change plus a constant with an unchanged value.

Closes #718

🤖 Generated with [Claude Code](https://claude.com/claude-code)
