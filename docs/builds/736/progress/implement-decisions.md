# Decisions
- Reuse the copy check's page loader (`openAndSettle`) for the new command; alternatives: a second loader; why: one load and scroll routine; landed: scripts/api/webflow/lib/copy-check-browser.mjs
- An ignore entry needs exact text, source URL start and reason, and may not cover our own code or pages; alternatives: text only, pattern match; why: noise must never hide our errors; landed: scripts/api/webflow/staging-check.mjs
- A page that does not load, or redirects elsewhere, fails; alternatives: skip or warn; why: the spec says the command opens the paths it is given, so an unopened page cannot pass; landed: scripts/api/webflow/staging-check.mjs
- Notes live in the service and reference notes, not CLAUDE.md; alternatives: escalate to unlock CLAUDE.md; why: service notes are served automatically and satisfy the spec; landed: docs/services/webflow.md, docs/services/jsdelivr.md, docs/reference/native-pipeline.md, docs/reference/runtime-modules.md, follow-up #739
- Leave the two docs clean-up test failures; alternatives: fix here; why: they fail on the base commit and are out of scope; landed: follow-up #737

## Round 2
- Fix the two docs clean-up failures here by moving the two lessons whole into the reference notes; alternatives: leave them to #737, compress the text into existing notes, edit the tests; why: the gate needs the suite green, a move loses no text, and tests are the contract; landed: b528de2. Replaces "Leave the two docs clean-up test failures".
