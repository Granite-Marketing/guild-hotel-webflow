# Gallery canvas: three visual tests fail on main (zoom label case, filter Normal, touch joystick)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/661
Snapshot: 2026-12-12 20:56

### Intent

Found during build #659. On main at a017a03, `npx playwright test tests/visual/gallery-canvas.spec.ts` fails 3 tests that #659 did not touch: `zoom: minus and plus step...` and `filter: board re-lays out and returns to centre at Normal` (toHaveText: the zoom label reads "Normal" where the tests expect a different case or "close up"), and `touch > joystick moves the board` (the joystick never gets is-active). Decide whether the tests or the fixture/module are stale and fix.

Follow-up from build #659 (build/659-spec-arts-and-gallery-boards-never-end-o). Not absorbed into that build (D2: follow-up tier).

### Done-when

- #661: Done as described above, with a test that fails on the old code.

### Constraints

_No response_

### Entry points

_No response_

### Non-goals

_No response_

### Tickets

- #661 Gallery canvas: three visual tests fail on main (zoom label case, filter Normal, touch joystick) (open)

### Spec (as filed)

## Parent

#659

## What to build

Found during build #659. On main at a017a03, `npx playwright test tests/visual/gallery-canvas.spec.ts` fails 3 tests that #659 did not touch: `zoom: minus and plus step...` and `filter: board re-lays out and returns to centre at Normal` (toHaveText: the zoom label reads "Normal" where the tests expect a different case or "close up"), and `touch > joystick moves the board` (the joystick never gets is-active). Decide whether the tests or the fixture/module are stale and fix.

Follow-up from build #659 (build/659-spec-arts-and-gallery-boards-never-end-o). Not absorbed into that build (D2: follow-up tier).

## Acceptance criteria

- [ ] Done as described above, with a test that fails on the old code.

Cap: $7

#### Ticket #661: Gallery canvas: three visual tests fail on main (zoom label case, filter Normal, touch joystick)

## Parent

#659

## What to build

Found during build #659. On main at a017a03, `npx playwright test tests/visual/gallery-canvas.spec.ts` fails 3 tests that #659 did not touch: `zoom: minus and plus step...` and `filter: board re-lays out and returns to centre at Normal` (toHaveText: the zoom label reads "Normal" where the tests expect a different case or "close up"), and `touch > joystick moves the board` (the joystick never gets is-active). Decide whether the tests or the fixture/module are stale and fix.

Follow-up from build #659 (build/659-spec-arts-and-gallery-boards-never-end-o). Not absorbed into that build (D2: follow-up tier).

## Acceptance criteria

- [ ] Done as described above, with a test that fails on the old code.

Cap: $7

