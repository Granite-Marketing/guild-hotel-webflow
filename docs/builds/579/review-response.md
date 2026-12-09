# Review response, fix round (review round 2)

All four listed findings applied; none pushed back.

- P1 #1 Luxury Travel Diary logo: applied. Removed the alias, added a wrong-logo clear (detected by asset id or hosted file name, since a CMS write saves its own copy of the file), re-ran with --apply: exactly rows 5 and 6 were patched to `logo: null`; Luxury Travel Diary is now listed under outlets with no SVG.
- P1 #2 stand-in images and old folder: applied. Report lists the 48 cards showing a stand-in hotel photo and states the old logos folder could not be reached.
- P2 #3 stale titles and publication: applied as a report section (17 mismatches listed, not patched; Stephen decides which side is right).
- P2 #4 malformed link: applied. `normaliseUrl` returns null for an unreadable link; those rows are listed in their own section and the run continues.
