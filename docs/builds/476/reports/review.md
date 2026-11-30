# Review: build 476, round 1

- No blocking bugs found. Verdict: fix first, four medium issues and four small ones.
- Medium: the Book a table pop-up now downloads every venue photo at full size on every page load; the new art piece to artist pop-up swap has no test; one new hide rule uses the CSS pattern this same build banned for causing scroll jitter; and the newsletter fade (N2) and Arts filter motion (N26) have no recorded result (proven or not reproduced).
- Small: a short focus delay for reduced-motion visitors after the art swap, the nav can be clicked while invisible during load, a 1px nudge in the Book a table back label may reach other pop-ups, and Book a table markup is hard-coded in a shared module.
- At merge: the submit button shapes (N38) and the Arts/Gallery canvas fixes (N24, N31) only show live once their Designer embeds are updated.
- Detail: docs/builds/476/review.md
