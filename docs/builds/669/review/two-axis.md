# Two-axis review, round 1 (head f4ec6a0)

## Standards
No hard violations. No em dashes in changed lines outside docs/builds. Area notes 3,431 and 2,817 bytes; services 1.6 to 3.9 KB. Hook is ESM with node: imports, never blocks, exits 0. ADRs follow docs/agents/domain.md layout. Tests use node:test under tests/factory.
Judgement calls: CONCEPTS.md "Scroll engine" sits loosely under `## Scroll effects` after "Gallery canvas"; ADR Status wording "Accepted. Still true in ..." is unconventional but unruled; tests mix import.meta.dirname, fileURLToPath and URL.pathname; webflow.md is the longest note (3,891 bytes).

## Spec
No missing or wrong Done-when lines. pnpm test:factory 263/263, pnpm check and pnpm build:check pass. Sizes, Match lines, 74 unique table rows equal to the 74 deleted tracked files, ADR sections and Source lines, CONCEPTS.md additive only, build.json dependencies-only diff, settings.json PreToolUse only, settings.local.json untracked, comment-only src/ and scripts edits, dist unchanged, no old-folder mentions, CLAUDE.md sections and hook sentence, native-pipeline.md content, PR body table and proposals: all verified.
Minor extras: tests/factory/gsap-module-rules.test.mjs (allowed as a lesson check); docs/services/webflow-data-api.md split from webflow.md (reasonable).

Summary: Standards 0 hard findings (4 judgement notes); Spec 0 findings (2 minor extras). Worst issue: none.
