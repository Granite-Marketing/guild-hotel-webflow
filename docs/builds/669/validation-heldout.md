head: f4ec6a0cef43297714a3f8922a137e2c57e045c1
verdict: pass
attempt: 1

Known-red on base 434fbac: none (pnpm test:factory 218/218 pass on base; 263/263 pass on HEAD; pnpm check and pnpm build:check pass).

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| #670 every service lesson has a row naming a destination | every one of the 74 base files under the three old folders has a row; destinations exist, bin or outside with reason | pass | the 2 untracked-by-count .gitkeep placeholders have no row; criterion #673 fixes the count at 74, so this is accepted |
| #670 services at most 4000 bytes, non-empty Match: first line | 5 files, max 3891 bytes | pass | |
| #670 Webflow Match has MCP prefix and api.webflow.com | first line holds mcp__claude_ai_webflow__ and api.webflow.com | pass | |
| #670 added tests fail on the mistake, factory passes | planted-offender tests plus pnpm test:factory 263/263 | pass | |
| #671 every solutions file has a row | same table check (74 rows, no unknown paths) | pass | |
| #671 area notes only where lessons, at most 4000 bytes, existing folder | src/utils/CLAUDE.md 3431, scripts/api/webflow/CLAUDE.md 2817 | pass | |
| #671 reference-file lessons are short rules | not mechanically checkable beyond size/links | unverifiable | judgement of prose |
| #671 ADRs numbered from 0001 with Status, Context, Decision, Consequences, Source | 3 ADRs 0001-0003, all headings and a Source: line | pass | |
| #671 CONCEPTS new terms use ### and existing unchanged | diff has 0 removed lines, 1 added ### Scroll engine | pass | |
| #671 proposals for outside repo collected in one list for the PR body | PR body not yet existing at validate time | unverifiable | PR body is written after this stage |
| #671 added tests fail on mistake | see new-tests row | pass | |
| #672 every plans file has a row with destination and reason | table check | pass | |
| #672 new ADR Source names its plan | 2 of 3 ADRs name a plan file, the other names a lesson | pass | |
| #672 area notes at most 4000 after additions | 3431 and 2817 | pass | |
| #673 three folders gone and table has exactly 74 unique rows | folders absent; 74 rows, 74 unique | pass | |
| #673 CLAUDE.md at most 8000, Agent skills kept, locations listed, no lessons folder | 7978 bytes; section present; all five locations named | pass | |
| #673 native-pipeline.md exists with pipeline, asset, visual detail | file present, terms found | pass | |
| #673 build.json differs only in the dependencies entry | 1 line changed to src/utils/CLAUDE.md | pass | |
| #673 no dead relative links outside docs/builds | 328 Markdown files scanned, 0 dead | pass | |
| #673 no old-folder mentions; src comment-only; dist unchanged | git grep 0 files; 0 non-comment src lines changed; dist diff empty | pass | |
| #673 docs-cleanup.test.mjs checks and planted offenders; test:factory, check, build:check pass | file present with 74 and temp tree; all three commands pass | pass | |
| #673 PR body carries table and proposals | PR body not yet existing | unverifiable | written after this stage |
| #674 Match lines non-empty; CLAUDE.md says hook serves automatically | all 5 files; phrase present | pass | |
| #674 hook serves notes once per session; nothing for no match; never blocks | covered by tests/factory/service-notes-hook.test.mjs (passes); not re-driven independently | pass | |
| #674 settings.json only PreToolUse; settings.local.json untracked | keys: hooks.PreToolUse only; not in git ls-files | pass | |
| #674 service-notes-hook test content and pass | file present, suite passes | pass | |
| new tests fail before the change | docs-cleanup 5 fail on old code, service-notes-hook and service-notes fail (missing imports); gsap-module-rules passes on old code (already true: src was already compliant, it is a regression guard) | pass | |
