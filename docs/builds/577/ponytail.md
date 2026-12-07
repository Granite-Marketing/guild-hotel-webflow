verdict: ship

What this change does: Ten rooms stored two sizes in one CMS line, joined with "|", and the room cards wrapped it to five or six lines. The PR adds one formatter that turns two sizes into one range ("180-206sqft / 16-19sqm"). The CMS copy upload now uses it, so the sizes cannot come back. A script finds and fixes bad rooms, and a test file covers it. The site template and site code are not touched. Load assumed: one person running scripts against a 14-room collection.

Must fix: nothing.

Should fix
1. **Clean-up script reads only the first 100 rooms** (`scripts/api/webflow/fix-room-sizes.mjs`, the `?limit=100` fetch)
   - What this is: The script lists rooms in one request, then checks them.
   - Problem: A collection of more than 100 rooms would have its extra rooms skipped, and `--check` would say "all good".
   - Fix: Loop on `offset` until `pagination.total` is read. Already filed as #585.
   - If we skip it: No effect at 14 rooms.

Nice to have
2. **Two sizes with one metric figure lose the metric size** (`lib/room-size.mjs`, `oneRoomSize`)
   - Problem: "180sqft / 16sqm | 206sqft" becomes "180-206sqft". The sqm figure is dropped silently. No such room exists today.
   - Fix: Keep the sqm figure when there is exactly one, or leave the text alone and let `--check` flag it.
3. **The PR carries about 25 build-record files** under `docs/builds/577/` (progress notes, a raw CMS dump). They are the pipeline's normal output, so this is not a defect, only noise when reading the diff. Real change: 3 scripts, 1 test file, 1 doc.

Checked: the logic of `hasTwoRoomSizes`, `range` (sorts numerically, handles commas) and `oneRoomSizeInHtml` (rewrites only list lines holding two sizes); the publish step is now behind `--publish`; copy-upload only touches the rooms collection. The fix sits at the cause, which is what the ticket asks.

Verdict: Ship.
Lean: -0 lines needed.
Not checked: the live staging layout at 390 and 1440 (the validation report says content and HTML were checked, not pixels), and that the copy-upload row's collection name is exactly "rooms" in real data.
