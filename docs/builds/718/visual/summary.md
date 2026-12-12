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
