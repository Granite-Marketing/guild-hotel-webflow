- File each new link by its sheet group into one of the five live tabs (Hotel and design to Design, Zuma to F&B, Art and culture to Community, Holiday to F&B, Tourism Authority to Community, Awards to Lists), with per-link overrides for reviews and ranked lists, and old /media/ links filed one by one; alternatives: new tabs; why: Stephen's escalation answer 2026-12-07; landed: scripts/api/webflow/press-reconcile.mjs
- Category lives in a separate categoryFor() used by the write, not in reconcilePress; alternatives: put it on the plan; why: the plan's existing test pins "no category on the plan" and tests are the contract; landed: same file
- Publish to the webflow.io staging domain only; alternatives: custom domain; why: Stephen checks before merge; landed: apply step

## Round 3
- The report rewrites the sheet note "Site blocks automated checks; open it manually" into a plain fact (site refuses automated requests, link unverified) via reportNote() in renderReport; alternatives: edit the client CSV snapshot, or add an ACTION row; why: the CSV is the client's source and the held links are already a merge question in ASSUMPTIONS row 4, so no outside step is needed; landed: 83c6193
