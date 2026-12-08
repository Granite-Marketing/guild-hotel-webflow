# Review response, fix round 1 (visual findings)

- P1 #1 (capture cannot prove C4): applied as the finding asked. No code change was needed: the capture ran on plain staging where the widget never loads headless. Re-ran `scripts/iframe-scroll.mjs` with this branch's bundle swapped in and the base bundle for comparison, at 1440 and 390; results in docs/builds/597/c4-iframe-scroll-evidence.md (all 92 wheels reach the page, 0 jumps, max step 15px, widget clickable after scrolling; old bundle: 78 of 92, 5 to 6 jumps of 60px).
- P2 #2 (slug): not in the gate list, so not applied; recorded only. /dining/dining-gardenterrace is 404 on staging and /dining/garden-terrace is 200; ASSUMPTIONS row 1 already asks Stephen.
- P3 #3 (text under the header logo): pre-existing, not in the gate list, not applied.

# Review response, fix round 2 (code review)

- P2 #1 (note table contradicts evidence): applied. Copied the table from docs/builds/597/c4-iframe-scroll-evidence.md and changed the summary to "30 to 33 percent to 8 percent, against the 5 to 6 percent headless baseline". No pushback.
