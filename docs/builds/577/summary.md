## Summary

Ten rooms showed two sizes joined together, which doubled the dimensions and broke the card layout. The cause was doubled content in the CMS: the copy upload joined two sizes. The upload now collapses them into one range, so a new room cannot repeat it, and the ten rooms were fixed on staging. No template or site code changed.

## Go through with Stephen before merge

1. Is a range right for the two-size rooms (for example "180‑206sqft / 16‑19sqm"), or should each show only one size, say the smaller?
2. Apprentice King ADA keeps "250 sq. ft. | 23 sq. meters" and still wraps to five lines on the card at 1440. Rewrite it as "250sqft / 23sqm" like the others?
3. Pixel layout at 390 and 1440 was not re-measured by the validator (content and staging HTML only). Look at a card and a room page at both widths.

## Known residuals

- P3, `scripts/api/webflow/fix-room-sizes.mjs:42`: the clean-up reads only the first 100 rooms; the site has 14. Tracked in [#585](https://github.com/Granite-Marketing/guild-hotel-webflow/issues/585).

## Follow-ups filed

[#585](https://github.com/Granite-Marketing/guild-hotel-webflow/issues/585)

## How it was validated

5 of 5 held-out checks passed. Factory suite: 214 pass, 0 fail. All 14 rooms now hold one size (0 of 14 doubled). The new test fails on the old code.

## Post-deploy monitoring

No additional operational monitoring required: the fix is CMS content already on staging plus a write-path guard.

Closes #577

🤖 Generated with [Claude Code](https://claude.com/claude-code)
