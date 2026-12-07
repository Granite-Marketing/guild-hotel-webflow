---
title: "A room shows one size: two sizes become one range with a non-breaking hyphen"
date: "2026-12-07"
category: "conventions"
module: "Rooms CMS (size-label, room-description---details)"
problem_type: "convention"
severity: "medium"
applies_when:
  - "Writing or restoring room sizes from the client doc"
  - "A room card or room page shows two sizes joined with |"
tags: [webflow-cms, rooms, copy-upload, layout]
---

# A room shows one size

## Problem

The client doc gives several room types two sizes on two lines (the smallest and the largest room of that
type). The copy upload joined them with " | ", and on 3 Dec a content review restored that text word for word,
undoing the 30 Nov fix (Omar's N12). The card's size column is about 100px wide, so
"180sqft / 16sqm | 206sqft / 19sqm." wrapped to five or six lines and read as the dimensions shown twice (#577).
Every template element was bound once; the doubling was in the CMS content.

## Rule

- A room's `size-label` and the size line of `room-description---details` hold one size, or one range:
  `180‑206sqft / 16‑19sqm`. The hyphen is U+2011 (non-breaking), which Sackers Gothic draws the same as a
  hyphen, so the narrow column wraps to two lines, like `1809sqft | 163sqm.`. A plain hyphen breaks after
  itself (four lines); "180 to 206 sqft" wraps to eight.
- One size in two units (`1809sqft | 163sqm.`, `250 sq. ft. | 23 sq. meters`) is not two sizes and is left alone.
- Every writer goes through `oneRoomSize` / `roomFieldValue` in `scripts/api/webflow/lib/room-size.mjs`:
  `copy-upload.mjs` (via `cmsFieldValue`) and `fix-room-sizes.mjs`.
- After any room content change, run `node scripts/api/webflow/fix-room-sizes.mjs --check` (exit 1 lists the
  rooms showing two sizes); `--apply` rewrites and publishes them. The `size-label` field help text tells
  editors the same rule.
