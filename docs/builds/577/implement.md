status: complete

- #577: merge ce8b983 (ticket commit fce266b). Tests added: tests/factory/room-size.test.mjs (7 tests: two-size to range for every staging value, single sizes untouched, hyphen range normalised, details list rewrites only the size line, roomSizeProblems lists only two-size rooms incl. a details-only row, copy upload writes one size for rooms and leaves other collections alone, fix-script patches only changed fields).
- Live work: 10 Rooms items rewritten (size-label and details list) and published to staging; size-label help text set. Survey and cause: docs/builds/577/rooms-survey.md; raw CMS before: docs/builds/577/rooms-before-fix.json. Findings posted on the issue.
- Seen red: (1) room-size.test.mjs failed before room-size.mjs existed; the copy-upload test failed before cmsFieldValue was added. (2) `fix-room-sizes.mjs --check` against live staging before the fix: "20 field(s) on 10 of 14 rooms show two sizes", exit 1; after --apply: 0 of 14, exit 0. The guard test carries a MUTATION comment.
- Layout: measured headless at 390 and 1440 on /rooms (cards) and room pages; two-size cards went from 5 to 6 lines to 2, matching two-bedroom-loft-suite; hovered card screenshots compared side by side.
- Checks: factory tests 212 pass, build-preflight packages + pnpm check pass, no em dash in the diff. The repo has no eslint or prettier config, so no lint ran.
- Assumptions: docs/builds/577/ASSUMPTIONS.md rows 1 and 2.
