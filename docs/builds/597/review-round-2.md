head: 958686f29ac0bcb714fd3cdc0c021c9c969382ee
round: 2

## Actionable findings
- P3 #2 scripts/iframe-scroll.mjs:70 the --bundle route is never proven to fire, so a CDN URL change silently measures the staging bundle under the new-bundle label (autofix: gated_auto) fix: count hits on the bundle route, print bundleServed, exit non-zero when --bundle was given and it is 0.
- P3 #3 scripts/iframe-scroll.mjs:41 probe and click check use document.querySelector('iframe'), the first iframe on the page, not necessarily the widget (autofix: advisory) fix: accept a --iframe selector defaulting to iframe[src*="opentable"] and fall back to the first iframe.
- P3 #4 src/utils/lenisRootClass.ts:44 isReallyScrolling and pauseIframesWhileScrolling are exported with no consumer outside the module (autofix: gated_auto) fix: drop `export` from both; keep `export type FindIframes`.
- P3 #5 src/utils/lenisRootClass.ts:91 pause state is re-evaluated only when Lenis calls updateClassName; with Lenis stuck in 'native', a later native scroll gets no pause (never left unclickable) (autofix: advisory) fix: accept and note it in the solutions doc, or re-evaluate from a state-guarded lenis 'scroll' listener.
- P3 #6 docs/reference/runtime-modules.md:111 the lenisGsap module contract does not mention the iframe pause (autofix: gated_auto) fix: add one bullet linking the 2026-12-08 solutions note.

## Previous round
- #1 resolved: docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md:43-46 now match docs/builds/597/c4-iframe-scroll-evidence.md and its raw JSON cell for cell; line 49 percentages (30-33 to 8, baseline 5-6) recompute correctly from the table.
- #2 unresolved: scripts/iframe-scroll.mjs not touched by the delta (P3, carried).
- #3 unresolved: scripts/iframe-scroll.mjs not touched by the delta (P3, carried).
- #4 unresolved: src/utils/lenisRootClass.ts not touched by the delta (P3, carried).
- #5 unresolved: src/utils/lenisRootClass.ts not touched by the delta (P3, carried).
- #6 unresolved: docs/reference/runtime-modules.md not touched by the delta (P3, carried).

## Spec
none (delta is documentation only; the C4 solutions-note Done-when line is now consistent with its evidence)

## Standards
none (no em dashes, frontmatter untouched, no code change)

## Verdict
ready, the only P2 is resolved and the remaining findings are P3 advisories that leave every Done-when line met.
