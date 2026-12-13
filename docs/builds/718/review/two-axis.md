# Two-axis review, round 1 (head 04fbd3b)

## Standards (sonnet sub-agent)
No hard violations. Judgement calls:
1. src/utils/stickyCta.ts:36 adds `RESERVE_PHONE_SHOW_AFTER` export; CLAUDE.md "one named export" per module. Module was already multi-export (stickyCta, stickyBook, END_SELECTOR, STICKY_BOOK_SELECTOR); shared constant keeps index.ts and the fixture in step. Low risk.
2. tests/visual/sticky-cta.spec.ts:3 imports runtime source; precedent in rooms-quiz-table.spec.ts. (Lead ran the spec: 8 passed, so the import loads under Node.)
3. Fixture and spec hard-code 768, matching the module's own isDesktop check (stickyCta.ts:87), not CLAUDE.md's 992 desktop-only rule; the mismatch is in the module, pre-existing.
4. Long comment line at src/index.ts:217, style only.
5. where-used: behaviour unchanged (120 stays 120), moot.

## Spec (sonnet sub-agent)
(a) New tests fail on the base fixture (phone: no phoneShowAfter so not hidden at top; desktop: 130vh hero puts the button below the fold). Diagnosis is not in the diff, but is in the commit body: module removed dockFromLoad in 3fd11e0 (17 Nov), fixture kept passing it.
(b) Not asked for: constant extraction touches src/index.ts and src/utils/stickyCta.ts (no behaviour change); refresh test now also asserts docked (a tightening).
(c) Doubtful: desktop fixture hero set to 100vh from 768px; flagged as possibly tailored. Lead check: docs/figma/mobile/compare/b-dining.md and c-rooms-wellness-guidelines.md record the live hero as full viewport height (100svh), so the fixture now matches live. Phone test does not assert the button stays hidden just under 120px.
