# sticky-cta.spec.ts: 4 tests fail on main (first-load docked, refresh keeps dock)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/718
Snapshot: 2026-12-12 21:25

### Intent

Found during build #706. On main 5fc6fde, `npx playwright test tests/visual/sticky-cta.spec.ts` fails 4 tests at 390 and 1440: 'is on screen on first load, before any scroll' and 'keeps its docked position after the inline style is rewritten and the page refreshes'. Same failures with and without the #707 change. Needs a diagnosis of whether the fixture or the module drifted.

Follow-up from build #706 (build/706-spec-trello-round-9-dec-dn1-gm1-rc2-bl1-). Not absorbed into that build (D2: follow-up tier).

### Done-when

- #718: Done as described above, with a test that fails on the old code.

### Constraints

_No response_

### Entry points

_No response_

### Non-goals

_No response_

### Tickets

- #718 sticky-cta.spec.ts: 4 tests fail on main (first-load docked, refresh keeps dock) (open)

### Spec (as filed)

## Parent

#706

## What to build

Found during build #706. On main 5fc6fde, `npx playwright test tests/visual/sticky-cta.spec.ts` fails 4 tests at 390 and 1440: 'is on screen on first load, before any scroll' and 'keeps its docked position after the inline style is rewritten and the page refreshes'. Same failures with and without the #707 change. Needs a diagnosis of whether the fixture or the module drifted.

Follow-up from build #706 (build/706-spec-trello-round-9-dec-dn1-gm1-rc2-bl1-). Not absorbed into that build (D2: follow-up tier).

## Acceptance criteria

- [ ] Done as described above, with a test that fails on the old code.

Cap: $7

#### Ticket #718: sticky-cta.spec.ts: 4 tests fail on main (first-load docked, refresh keeps dock)

## Parent

#706

## What to build

Found during build #706. On main 5fc6fde, `npx playwright test tests/visual/sticky-cta.spec.ts` fails 4 tests at 390 and 1440: 'is on screen on first load, before any scroll' and 'keeps its docked position after the inline style is rewritten and the page refreshes'. Same failures with and without the #707 change. Needs a diagnosis of whether the fixture or the module drifted.

Follow-up from build #706 (build/706-spec-trello-round-9-dec-dn1-gm1-rc2-bl1-). Not absorbed into that build (D2: follow-up tier).

## Acceptance criteria

- [ ] Done as described above, with a test that fails on the old code.

Cap: $7

### Clarifications

Answered escalations; each amends the criteria above.

- 2026-12-12: May this build rewrite the Reserve a table button's tests to match your 17 Nov change? The tests still expect the button on screen before any scroll on every screen, but on 17 Nov you had it show only Answer: Yes, update the tests to the 17 Nov behaviour (recommended)
