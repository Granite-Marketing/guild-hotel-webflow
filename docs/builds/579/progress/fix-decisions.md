## Round 1
- Clear the wrong logo by detecting a supplied outlet logo (by asset id or hosted file name) on a card of a different outlet, PATCH logo null; alternatives: one-off curl PATCH; why: the script stays the single source and re-runs idempotently, and CMS copies change fileId so file name is needed; landed: scripts/api/webflow/press-reconcile.mjs reconcilePress/pressWrites
- Title/outlet mismatches are listed, not patched; alternatives: patch name/publication from the sheet; why: listing is reversible and the sheet headline may be the stale one, Stephen decides; landed: report section
- Stand-in photo section lists every matched card with an approved stand-in fileId (48), including older placeholder cards; why: those are also hotel photos, not article images; landed: report section
