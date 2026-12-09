# Spec: arts and gallery boards never end on a lone photo (8 Dec)

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/659
Snapshot: 2026-12-08 19:23

### Intent

When two or more photos are visible, the last row of the board always holds at least two photos, on /arts and /gallery, at every width band (phone, tablet, desktop) and after every filter change on /gallery. Other rows keep today's look: fixed row height, photos near their natural shape, full rows stretched flush.

### Done-when

- #660: O1: on /arts and /gallery, with two or more visible photos, the last row of the board holds at least two photos, at 390, 800 and 1440.
- #660: O1: no row holds a single photo unless only one photo is visible.
- #660: O1: on /gallery, after each filter change that leaves two or more photos, the last row holds at least two photos.
- #660: O1: photos keep their reading order; row heights stay 414 / 320 / 224px; every row stays within about 15% of natural aspect.
- #660: O1: the gallery canvas visual tests gain cases that leave a lone last photo under today's packing (at 1440, 800 and 390, plus a filter case) and pass; the existing gallery canvas tests pass unchanged.

### Constraints

- O1: the change is in the gallery canvas row packing only (the module shared by /arts and /gallery). No Webflow Designer or CMS change.
- O1: after packing, if the last row holds one photo and two or more photos are visible, rebalance so the last row holds at least two. Default: move the previous row's last photo down to join it when the previous row keeps at least two photos; when it would not, rebalance further up (or repack) so no row holds a single photo unless only one photo is visible. Photo reading order is unchanged.
- O1: the existing rules stay: fixed row heights (414 / 320 / 224px), every row within about 15% of natural aspect, full rows stretched flush, the last row at natural widths and centred unless stretching it is a small change, board width rules unchanged.
- O1: the same rule runs on every re-layout: first load, resize across width bands, and the `gallery-filter:change` re-layout.

- Seam: the gallery canvas visual test and its fixture (highest existing seam; no new seam). Add cases that, at 1440, 800 and 390, build boards whose photo counts and shapes leave a lone last photo under today's packing, and assert the last row (photos sharing the largest top) holds at least two photos, and no row holds one photo unless only one is visible.
- A filter case: after a filter change leaving several photos, the last row holds at least two.
- No pinned test changes: the existing "brick rows at natural aspect" test (every row within 15% of natural, row height 414) keeps passing unchanged.
- Live check after release: /arts and /gallery on staging at 390 and 1440, plus 991, 800 and 650, and /gallery with each filter tag.

### Entry points

_No response_

### Non-goals

- Any change to row heights, gaps, zoom, drag, the touch gate or the board width rules.
- Venue galleries and other grids that do not use the gallery canvas.
- Reordering photos in the CMS.

### Tickets

- #660 Gallery canvas: last row always holds at least two photos (O1) (open)

### Spec (as filed)

## Problem Statement

On /arts, and on /gallery which uses the same photo board, the last row of photos sometimes holds a single photo on its own. Stephen, 8 Dec: "on the arts page sometimes we have orphans, images on a line by itself, can we please update the code so it corrects for this and shows at least 2 images on the final row". Stephen, 8 Dec, on scope: "Fix both pages".

Today the gallery canvas packs photos into rows in order, closing a row where it lands nearest the board's target width. Nothing stops the last photo from opening a row by itself, which then sits centred alone at natural width.

## Solution

When two or more photos are visible, the last row of the board always holds at least two photos, on /arts and /gallery, at every width band (phone, tablet, desktop) and after every filter change on /gallery. Other rows keep today's look: fixed row height, photos near their natural shape, full rows stretched flush.

## User Stories

1. As a visitor on /arts, I want the last row of artworks to hold at least two pieces, so that the board looks finished rather than broken.
2. As a visitor on /gallery, I want the same, so that both boards look alike.
3. As a visitor filtering /gallery, I want the board to avoid a lone last photo after each filter change, so that every filtered view looks finished.
4. As a visitor on a phone, tablet or desktop, I want the fix at every row size, so that no width shows a lone photo.
5. As a visitor, I want every other row to look as it does today, so that nothing else on the board changes.
6. As a visitor viewing a filter that leaves one photo, I want that single photo shown, since there is nothing to pair it with.
7. As the client, I want this to hold however many artworks are added or removed in the CMS, so that no one has to rearrange items by hand.

## Implementation Decisions

- O1: the change is in the gallery canvas row packing only (the module shared by /arts and /gallery). No Webflow Designer or CMS change.
- O1: after packing, if the last row holds one photo and two or more photos are visible, rebalance so the last row holds at least two. Default: move the previous row's last photo down to join it when the previous row keeps at least two photos; when it would not, rebalance further up (or repack) so no row holds a single photo unless only one photo is visible. Photo reading order is unchanged.
- O1: the existing rules stay: fixed row heights (414 / 320 / 224px), every row within about 15% of natural aspect, full rows stretched flush, the last row at natural widths and centred unless stretching it is a small change, board width rules unchanged.
- O1: the same rule runs on every re-layout: first load, resize across width bands, and the `gallery-filter:change` re-layout.

## Testing Decisions

- Seam: the gallery canvas visual test and its fixture (highest existing seam; no new seam). Add cases that, at 1440, 800 and 390, build boards whose photo counts and shapes leave a lone last photo under today's packing, and assert the last row (photos sharing the largest top) holds at least two photos, and no row holds one photo unless only one is visible.
- A filter case: after a filter change leaving several photos, the last row holds at least two.
- No pinned test changes: the existing "brick rows at natural aspect" test (every row within 15% of natural, row height 414) keeps passing unchanged.
- Live check after release: /arts and /gallery on staging at 390 and 1440, plus 991, 800 and 650, and /gallery with each filter tag.

## Out of Scope

- Any change to row heights, gaps, zoom, drag, the touch gate or the board width rules.
- Venue galleries and other grids that do not use the gallery canvas.
- Reordering photos in the CMS.

## Further Notes

- A single visible photo (a filter with one match) is allowed alone; there is nothing to pair it with.

#### Ticket #660: Gallery canvas: last row always holds at least two photos (O1)

## Parent

#659

## What to build

The gallery canvas never ends a board on a lone photo: when two or more photos are visible, the last row holds at least two, on /arts and /gallery, at every width band and after every filter change. Read the spec's O1 notes and Stephen's quoted words there. Everything else about the board looks as it does today.

## Acceptance criteria

- [ ] O1: on /arts and /gallery, with two or more visible photos, the last row of the board holds at least two photos, at 390, 800 and 1440.
- [ ] O1: no row holds a single photo unless only one photo is visible.
- [ ] O1: on /gallery, after each filter change that leaves two or more photos, the last row holds at least two photos.
- [ ] O1: photos keep their reading order; row heights stay 414 / 320 / 224px; every row stays within about 15% of natural aspect.
- [ ] O1: the gallery canvas visual tests gain cases that leave a lone last photo under today's packing (at 1440, 800 and 390, plus a filter case) and pass; the existing gallery canvas tests pass unchanged.

## Blocked by

None (can start immediately)

