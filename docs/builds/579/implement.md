status: paused, escalated (category scheme for new press items)

- #579: not merged as a CMS change yet. Built and committed on this branch: read-only reconcile script `scripts/api/webflow/press-reconcile.mjs`, tests `tests/scripts/press-reconcile.test.mjs` (9 tests), sheet snapshot `docs/feedback/source/2026-12-07/guild-press-links-2026-11-30.csv`, report `docs/feedback/press-links-2026-12-07.md`.
- Red runs: the suite ran red before the module existed (1 fail, module missing), and the conflict and logo tests ran red (2 fail) before the conflict pre-pass and logo rule were added.
- Live checks: 16 new SVGs present in the Press logos folder (6b10884fdecf48235c096a5f), not re-uploaded; 17 sheet links already in the CMS with real article links; site has no custom domain.
- CMS writes (42 new items, logos) wait for Stephen's category answer: see ESCALATION.md.
- Assumptions: rows 1 to 5 in ASSUMPTIONS.md.
- Lint: no ESLint config or Prettier binary in the repo; files follow .prettierrc style by hand. `pnpm check`, `pnpm test:factory` pass.
