## Round 1
- Applied finding #1 as suggested (`isMobile` and `hasTouch` at 390 only); alternatives: a Playwright device preset; why: a preset also changes the user agent and screen size, which the finding did not ask for; landed: scripts/api/webflow/staging-check.mjs, 2ce8fd2
- Added a mouse-only test page next to the phone-only one; alternatives: the phone page alone; why: it proves the 1440 pass stays a desktop; landed: tests/factory/staging-check.test.mjs, 2ce8fd2
