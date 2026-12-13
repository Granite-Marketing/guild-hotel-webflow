head: 04fbd3bd380f53f39fcc18360216215a093f286d
round: 1

## Actionable findings
- P3 #F1 tests/visual/sticky-cta.spec.ts:78 Phone test checks hidden at scroll 0 and docked at 200px but not that it stays hidden just under the 120px threshold (autofix: advisory) fix: optionally add a scrollTo(RESERVE_PHONE_SHOW_AFTER - 40) step asserting visibility hidden before the 200px step.
- P3 #F2 tests/visual/fixtures/sticky-cta.html:13 Desktop hero is now one screen tall, so a desktop hero taller than the screen is no longer exercised (autofix: advisory) fix: none needed while the live hero is 100svh (b-dining.md records full viewport height); file a follow-up only if a taller desktop hero ships.
- P3 #F3 src/utils/stickyCta.ts:36 New exported constant extends a module that CLAUDE.md says has one named export (autofix: advisory) fix: none; it keeps index.ts and the fixture on one value, and the module was already multi-export.

## Spec
- "Needs a diagnosis of whether the fixture or the module drifted": answered in commit 04fbd3b body. The fixture drifted: it still passed `dockFromLoad`, which 3fd11e0 (17 Nov) removed, on a 130vh hero. The module is unchanged in behaviour.
- "with a test that fails on the old code": met. Against the base fixture the 390px test fails (button visible, not hidden, at the top) and the 1440px dock-on-load test fails (button below the fold). Spec runs green on head: 8 passed (run locally in review).
- Clarification "update the tests to the 17 Nov behaviour": met. Phones: hidden at top, docked after the short scroll; desktop: docked at its own spot on load.
- Not asked for: the `RESERVE_PHONE_SHOW_AFTER` extraction touches src/index.ts and src/utils/stickyCta.ts with no behaviour change (120 stays 120). Harmless; it ties the fixture to the live value.
- No assertion was loosened: the refresh test gains a docked-attribute assertion. The phone refresh test now starts past the threshold, which matches the approved phone behaviour.

## Standards
- No hard violations of CLAUDE.md or src/utils/CLAUDE.md. Judgement calls are F3 above, and the 768 breakpoint in fixture and spec, which mirrors the module's existing `isDesktop` check rather than the 992 desktop-only rule (pre-existing module choice, not this diff).
- Residual: tests/visual/fixtures/*.ts is bundled by esbuild without a typecheck, which is how the stale `dockFromLoad` option went unseen. Worth a follow-up to include fixtures in `pnpm run check`; out of scope here.

## Build vs buy lens
none

## Verdict
ready, the fixture drift is diagnosed and fixed, the tests match the approved 17 Nov behaviour and pass, and only optional P3 notes remain.
