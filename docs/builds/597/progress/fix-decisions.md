## Round 1

- Visual P1 #1 is an evidence gap, not a code defect, so no source change; re-ran the factory check `scripts/iframe-scroll.mjs` with this branch's bundle (built to /tmp, dist/ untouched) and the base bundle swapped into staging, and committed the output as the C4 evidence; alternatives: change code, or publish the bundle to staging; why: the reviewer's own fix says to judge C4 from that script, and publishing is an external side effect; landed: docs/builds/597/c4-iframe-scroll-evidence.md
- Visual P2 #2 (slug) is not in the gate list; left as ASSUMPTIONS row 1, re-checked that /dining/dining-gardenterrace is 404 and /dining/garden-terrace is 200; alternatives: none; why: only listed findings are applied; landed: docs/builds/597/review-response.md

## Round 2

- P2 #1: copied the table from docs/builds/597/c4-iframe-scroll-evidence.md (the committed run) rather than rerunning, and rewrote the summary to 30-33 percent old, 8 percent new, 5-6 percent baseline, pointing at the evidence file; alternatives: rerun and update both; why: the reviewer offered either, the evidence file holds the raw JSON so it is the source of truth, and a rerun would make two new numbers to reconcile; landed: docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md, Checked
