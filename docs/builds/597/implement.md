status: complete

- #598 (C4): merge fdb4bed (ticket commit e175f9d); tests added: tests/factory/iframe-scroll.test.mjs (4 tests, each with a MUTATION: comment). Tests 1 to 3 (pause and restore, iframe added after load, no writes when the state holds) seen red against the unfixed src/utils/lenisRootClass.ts; test 4 (stuck "native" state) seen red against the first version without isReallyScrolling. pnpm test:factory 209 pass, pnpm check green, preflight green.
- Staging check (scripts/iframe-scroll.mjs, local bundle swapped in, no publish), /dining/garden-terrace, old vs new: wheels received 78 to 92 of 92 at 1440 and 390; stalled frames over the widget 12/34 to 4/59 (1440), 16/40 to 6/62 (390); jumps 8 to 0 and 5 to 0. Widget clickable once scrolling stops at both widths; widget and section sizes unchanged.
- Docs: docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md.
- Assumptions: rows 1 and 2 in docs/builds/597/ASSUMPTIONS.md.
- Designer items (C1 to C3, C5 to C8) have no ticket in this build's ticket list; only #598 was built.

## Fix round 1

- Gate feedback: the diff touched the protected dist/index.js. Reverted it to the base version (commit 69254fe); the source fix, tests and docs stay. Rebuilding and releasing the bundle is follow-up #605 (https://github.com/Granite-Marketing/guild-hotel-webflow/issues/605).
- Re-run after the revert: preflight green, pnpm check green, pnpm test:factory 209 pass, em dash scan 0 hits.
