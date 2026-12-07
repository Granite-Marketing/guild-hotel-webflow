# Review response (round 2)

Both listed findings were applied; none pushed back.

- P2 #1 (fix-room-sizes publishes straight away): applied. `--apply` now only writes; publishing needs `--publish` as well, like copy-upload.
- P2 #2 (hasTwoRoomSizes only saw two "|" sizes): applied. More than one square-feet figure, joined any way, counts as two sizes and becomes one smallest-to-largest range. Tests added for three sizes, a new line, " / ", and the one-size branch.
