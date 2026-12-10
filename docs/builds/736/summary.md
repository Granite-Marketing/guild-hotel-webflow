## Summary

Closes #736

**What was built.** `pnpm staging-check` opens Home and any page paths you give it on staging, headless at 390 (as a touch phone) and 1440. It exits non-zero on any uncaught page error or console error, and each failure names the page, the width and the error text. Known third-party noise is ignored only through a short committed list, with a reason per entry. The repo notes say to run it on staging after each change.

**Known residuals**
- P3, `scripts/api/webflow/staging-check.mjs:73`: each page is watched about 11 seconds, so an error that comes later or needs a click or tap is not caught.
- P3: the branch also moves two older lesson files into the reference notes so the docs clean-up tests pass; the issue did not ask for it.

**Follow-ups filed**
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/737
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/738
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/739

**How it was validated**
291 of 291 factory tests pass; typecheck and build check pass; all 6 held-out criteria pass, including a test that fails on a throwing page and passes on a clean one. Review round 2 found nothing left.

**Post-deploy monitoring**
No additional operational monitoring required: it is a developer command with no live-site change.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
