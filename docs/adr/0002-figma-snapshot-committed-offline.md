# 0002 The Figma file is snapshotted once and committed; builds never call Figma

## Status

Accepted. Still true in `scripts/api/figma/snapshot.mjs`, `scripts/api/figma/slice-sections.mjs` and `scripts/api/lib/figma-client.cjs`; the snapshot lives in `figma/` and is described in `figma/README.md`.

## Context

The Figma MCP allows a handful of calls and the Figma REST quota on our plan can lock a file for days (once for 4.6 days on another project). The Guild file holds 25 desktop page designs on one canvas, each up to 25,000px tall, as flat frames of absolutely positioned groups with no auto layout and no named section frames. Building from live Figma would burn the quota inside the first page.

## Decision

- One run fetches the whole file in a single call, plus image fills, one render call per scale tier and one brand SVG call (a budget of 8 rate-limited calls). A re-run first makes a `depth=1` call and writes nothing when version and `lastModified` match.
- Everything after that is local and free: pages are cropped into sections with `sharp` from full-page renders, sliced by vertical bands of the node tree, with trimmed specs, tokens and a section inventory. The true render scale is measured, not assumed, because Figma caps render height without an error.
- The raw file (gzipped), crops, specs, tokens and brand SVGs are committed so every worktree can re-slice without spending quota. Full-page renders and photo fills stay gitignored. No committed file may exceed 10MB.
- The shared client honours `Retry-After`, aborts when the wait is over 60 seconds and logs every request; nobody retries by hand.
- Navbar, modals and overlays, and sliders are tagged manual; every other section becomes an agent-buildable entry in the build queue.

## Consequences

- Build sessions read `figma/` and never call `api.figma.com` or the Figma MCP on the default path (`docs/reference/figma-access.md`).
- A design change needs a supervised refresh (`--dry-run` first) and a re-slice; section boundaries come from heuristics, with a vision review pass and an overrides file for corrections.
- The mobile design has its own snapshot in `figma/mobile/`, taken the same way.

Source: the plan 2026-10-19-001-feat-figma-snapshot-cache-plan.md (removed in the December 2026 clean-up, kept in git history)
