# Rooms: dimensions show twice on some rooms and break the layout

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/577
Snapshot: 2026-12-07 08:03

### Intent

Some rooms show their dimensions twice, which breaks the layout. Omar has raised this before and says it is still there, so find the cause this time rather than patching one room.

Read the item's own notes below before building it.

#### F1

> some rooms and showing the dimensions 2x, which is breaking the layout @info83915302 this still seems to be an issue

- **Said by:** Omar, Trello card "RoomsCollection" on the Guild-Dev-QA board, 6 December 2026
- **Where:** the Rooms collection template (each room's own page) and any room card that shows the dimensions
- **Reading:** on some rooms the size text appears two times. The earlier fix did not clear it for every room.
- **Not known yet:** which rooms, and whether the cause is the room's CMS content (the size typed into two fields, or twice in one) or two elements on the template bound to the same field. Nothing in this repo sets the dimensions, so this is most likely Webflow Designer or CMS work, not a code change.

### Done-when

- #577: F1: Every room in the Rooms collection is checked on staging at 390 and 1440, and the rooms that show the dimensions twice are listed on this ticket.
- #577: F1: The cause is named on this ticket (doubled CMS content, or two bound elements on the template) and fixed at that cause, so a new room cannot repeat it.
- #577: F1: On staging, every room page and every room card shows the dimensions once, at 390 and 1440, and the layout around it matches the rooms that were already correct.
- #577: F1: Nothing else on the room template changes.

### Constraints

_No response_

### Entry points

_No response_

### Non-goals

_No response_

### Tickets

- #577 Rooms: dimensions show twice on some rooms and break the layout (open)

### Spec (as filed)

Cap: $10
Risk: 🟢 Cosmetic or internal

## What to build

Some rooms show their dimensions twice, which breaks the layout. Omar has raised this before and says it is still there, so find the cause this time rather than patching one room.

Read the item's own notes below before building it.

#### F1

> some rooms and showing the dimensions 2x, which is breaking the layout @info83915302 this still seems to be an issue

- **Said by:** Omar, Trello card "RoomsCollection" on the Guild-Dev-QA board, 6 December 2026
- **Where:** the Rooms collection template (each room's own page) and any room card that shows the dimensions
- **Reading:** on some rooms the size text appears two times. The earlier fix did not clear it for every room.
- **Not known yet:** which rooms, and whether the cause is the room's CMS content (the size typed into two fields, or twice in one) or two elements on the template bound to the same field. Nothing in this repo sets the dimensions, so this is most likely Webflow Designer or CMS work, not a code change.

## Acceptance criteria

- [ ] F1: Every room in the Rooms collection is checked on staging at 390 and 1440, and the rooms that show the dimensions twice are listed on this ticket.
- [ ] F1: The cause is named on this ticket (doubled CMS content, or two bound elements on the template) and fixed at that cause, so a new room cannot repeat it.
- [ ] F1: On staging, every room page and every room card shows the dimensions once, at 390 and 1440, and the layout around it matches the rooms that were already correct.
- [ ] F1: Nothing else on the room template changes.

## Blocked by

None (can start immediately)

#### Ticket #577: Rooms: dimensions show twice on some rooms and break the layout

Cap: $10
Risk: 🟢 Cosmetic or internal

## What to build

Some rooms show their dimensions twice, which breaks the layout. Omar has raised this before and says it is still there, so find the cause this time rather than patching one room.

Read the item's own notes below before building it.

#### F1

> some rooms and showing the dimensions 2x, which is breaking the layout @info83915302 this still seems to be an issue

- **Said by:** Omar, Trello card "RoomsCollection" on the Guild-Dev-QA board, 6 December 2026
- **Where:** the Rooms collection template (each room's own page) and any room card that shows the dimensions
- **Reading:** on some rooms the size text appears two times. The earlier fix did not clear it for every room.
- **Not known yet:** which rooms, and whether the cause is the room's CMS content (the size typed into two fields, or twice in one) or two elements on the template bound to the same field. Nothing in this repo sets the dimensions, so this is most likely Webflow Designer or CMS work, not a code change.

## Acceptance criteria

- [ ] F1: Every room in the Rooms collection is checked on staging at 390 and 1440, and the rooms that show the dimensions twice are listed on this ticket.
- [ ] F1: The cause is named on this ticket (doubled CMS content, or two bound elements on the template) and fixed at that cause, so a new room cannot repeat it.
- [ ] F1: On staging, every room page and every room card shows the dimensions once, at 390 and 1440, and the layout around it matches the rooms that were already correct.
- [ ] F1: Nothing else on the room template changes.

## Blocked by

None (can start immediately)

<!-- filed-from-slack: chief-of-staff -->

