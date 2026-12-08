Validated the C4 iframe scroll fix (6 rows, 5 pass, 1 unverifiable, 0 fail).
- Pause and restore of iframe pointer events works, including late-added iframes and many iframes.
- The full factory suite is green (209 of 209). The 4 new repo tests all fail on the old code, so they prove the change.
- The solutions note exists and says new embeds need nothing extra.
- Unverifiable by me: the timed-frame smoothness at 1440 and 390. It needs the live OpenTable widget through a proxy. The builder's committed run shows 0 jumps against 5 to 6 before.
- Staging check is still worth one look at merge, since the bundle is not published.
Detail: docs/builds/597/validation-heldout.md
