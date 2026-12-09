# Spec: turn the old lesson and plan documents into notes, decision records and checks

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/669
Snapshot: 2026-12-09 18:11

### Intent

One clean-up pass turns the pile into the shape the new way of working expects, then deletes it. Every old document ends in exactly one place:

1. **A check**: a small test in `tests/factory/`, when the lesson can fail automatically and the test is cheap.
2. **Area notes**: a short `CLAUDE.md` inside the code folder it is about (for example `src/utils/` or `scripts/api/webflow/`), which loads only when someone works there.
3. **Reference docs**: a lesson about the Webflow Designer, the CMS or a site-wide convention (no code folder to sit beside) is folded into the matching existing file in `docs/reference/` (Stephen, 9 Dec).
4. **Service notes**: one short file per outside service (the Webflow Data API and MCP, Finsweet, GSAP and Lenis, jsDelivr, Figma) in `docs/services/`, served automatically by a hook.
5. **The router**: the root `CLAUDE.md`, holding only rules that apply everywhere, plus where everything else lives.
6. **The glossary**: `CONCEPTS.md`.
7. **A decision record**: a decision and its reason, in `docs/adr/`.
8. **Outside this repo**: a lesson about how we build everywhere (the factory method, other clients) is listed in the PR as a proposal and not written anywhere here.
9. **The bin**: everything else, including plans for work that has shipped (the merged code is the record).

Stephen reviews one PR. A table in the PR says where every old document went.

This is the third run of the clean-up after sightline-app (spec 448, PR 469) and sightline-pipeline (spec 312, PR 331); it reuses their shape, rules and tests, ported to this repo's `node --test` runner.

### Done-when

- #670: Every lesson write-up about an outside service has a row in the clean-up table naming its destination.
- #670: Each file in `docs/services/` is at most 4,000 bytes, starts with a non-empty `Match:` line, and holds only short rules, each with its fix.
- #670: The Webflow service notes' `Match:` line includes the Webflow MCP tool name prefix and `api.webflow.com`.
- #670: Any test added fails on the mistake it guards, and `pnpm test:factory` passes.
- #671: Every remaining lesson write-up in `docs/solutions/` has a row in the clean-up table naming its destination.
- #671: Area notes exist only for areas that have lessons, each at most 4,000 bytes, in an existing folder under `src/` or `scripts/`.
- #671: Every lesson folded into a `docs/reference/` file appears there as a short rule with its fix, not pasted whole.
- #671: Decision records in `docs/adr/` are numbered from 0001 and each has `Status`, `Context`, `Decision`, `Consequences` and a `Source:` line.
- #671: New `CONCEPTS.md` terms use a `###` heading under the right section; existing entries are unchanged.
- #671: Proposals for outside this repo are collected in one list for the PR body.
- #671: Any test added fails on the mistake it guards, and `pnpm test:factory` passes.
- #672: Every tracked file under `docs/plans/` has a row in the clean-up table naming its destination and reason.
- #672: Any new decision record names the plan it came from in its `Source:` line.
- #672: Area notes stay at most 4,000 bytes each after the additions.
- #673: `docs/solutions/`, `docs/plans/` and `docs/brainstorms/` are gone, and `docs/cleanup-2026-12.md` has exactly one row for each of the 74 tracked files they held, with unique old paths.
- #673: The root `CLAUDE.md` is at most 8,000 bytes, keeps its `## Agent skills` section, lists where area notes, service notes, reference docs, the glossary and decision records live, and its learnings rule no longer names a lessons folder.
- #673: `docs/reference/native-pipeline.md` exists and holds the pipeline loop, asset pipeline and visual testing detail moved out of `CLAUDE.md`.
- #673: `.claude/build.json` differs from main only in the repointed `dependencies` entry.
- #673: No tracked Markdown file outside `docs/builds/` has a relative link to a repo path that does not exist.
- #673: No tracked file outside `docs/builds/`, `docs/cleanup-2026-12.md` and the new test mentions `docs/solutions`, `docs/plans` or `docs/brainstorms`. `tests/factory/iframe-scroll.test.mjs` and `scroll-jitter.test.mjs` change only in their comments; no file under `src/` changes outside comments, and `dist/` is unchanged.
- #673: `tests/factory/docs-cleanup.test.mjs` checks: the old folders are absent; `CLAUDE.md` at most 8,000 bytes; every area notes file (`CLAUDE.md` under `src/` or `scripts/`) and every file in `docs/services/` at most 4,000 bytes; no dead Markdown links and no old-folder mentions as above; 74 table rows with unique old paths, each naming a destination that exists, `bin` or `outside`. Each check also fails on a planted offender in a temporary tree. `pnpm test:factory`, `pnpm check` and `pnpm build:check` pass.
- #673: The PR body carries the table and the proposals for outside this repo.
- #674: Every file in `docs/services/` starts with a non-empty `Match:` line, and the root `CLAUDE.md` says the hook serves service notes automatically.
- #674: Before a tool call that matches a service, the session receives that service's notes in full, once per session.
- #674: A step that matches no service, or a service already served this session, gets nothing added.
- #674: The hook never blocks a step: a broken notes file or unreadable input lets the step run, prints nothing and exits 0.
- #674: `.claude/settings.json` holds only the `PreToolUse` hook registration; `.claude/settings.local.json` is not tracked.
- #674: `tests/factory/service-notes-hook.test.mjs` checks: a sample Webflow MCP call gets the Webflow notes; the same call again in that session gets nothing; an unrelated command gets nothing; unreadable input exits 0 with no output; every service notes file has a non-empty match list. `pnpm test:factory` passes.

### Constraints

- Scope is `docs/solutions/`, `docs/plans/` and `docs/brainstorms/` only (74 tracked files, not counting the two `.gitkeep` files, which are deleted with their folders), plus the root `CLAUDE.md` trim and the pointers to the old documents. Every other `docs/` folder stays as it is apart from repointed links.
- **Protected files this spec names, so the build may edit them:** `CLAUDE.md` (the trim), `.claude/build.json` (only its `dependencies` entry naming `docs/solutions/conventions/gsap-module-conventions.md`, repointed to that lesson's new home) and `.claude/settings.json` (new, tracked, for the hook). Nothing else under `.claude/` changes.
- Area notes are a `CLAUDE.md` file in an existing folder under `src/` or `scripts/`, at most 4,000 bytes, written as short rules. Likely areas: `src/utils/` (runtime modules, scroll engine, GSAP conventions) and `scripts/api/webflow/` (Data API scripts). No area notes file is created for an area with no lessons.
- Designer, CMS and site-wide convention lessons are folded into the matching existing file in `docs/reference/` (for example `component-patterns.md`, `runtime-modules.md`, `finsweet-cms-filter.md`, `swiper-slider-setup.md`, `modal-setup.md`, `alt-text-pipeline.md`, `button-system.md`) as a short rule with its fix, not pasted whole. A new reference file is created only when no existing one fits. Reference docs have no size limit.
- Service notes live in `docs/services/`, one file per outside service, at most 4,000 bytes each, each rule one or two lines with the fix. Each file's first line is `Match: <comma-separated lowercase addresses, command words and tool names>` (for Webflow, include the Webflow MCP tool name prefix and `api.webflow.com`). A service with one lesson gets a line in the root `CLAUDE.md` instead of its own file. A lesson about how this repo's own module uses a library goes to area notes; a trap in the library itself goes to that library's service notes.
- The root `CLAUDE.md` is at most 8,000 bytes (Stephen, 9 Dec). It keeps the rules that apply to every change: the delivery-lane routing, the dated working rules (shortened, meaning and date kept), the custom code delivery essentials (module pattern, deploy), the publish and approval rules, the `## Agent skills` section unchanged. It gains a short "Where things live" section listing the area notes, `docs/services/`, `docs/reference/`, `CONCEPTS.md` and `docs/adr/`, and says the hook serves service notes automatically. Detail now in it that applies to one area moves out: class naming, utility classes, design variables, semantic HTML and component variants to `docs/reference/component-patterns.md` or `style-guide.md`; the native pipeline loop, asset pipeline and visual testing to a new `docs/reference/native-pipeline.md`; the module pattern detail, SplitText, GSAP conventions and scroll-engine rules to `src/utils/CLAUDE.md` or `docs/reference/runtime-modules.md`; Webflow MCP notes and limitations to the Webflow service notes. Its "Record learnings" rule is rewritten: a reusable lesson goes to the area notes, reference doc, service notes or a test it belongs to, never a lessons folder. Its pointer to the missing `.claude/skills/webflow-code-components/SKILL.md` is repointed to where that skill lives or removed. No `AGENTS.md` is created.
- The glossary is `CONCEPTS.md` (not protected here). A term goes in only if an old document or the code uses it with a meaning a newcomer would not guess, in the file's existing style (a `###` heading under its section). Existing entries are not rewritten. Its header line that says it "accretes as ce-compound ... process learnings" stays.
- Decision records go in a new `docs/adr/`, numbered from `0001-<slug>.md`, each with `Status`, `Context`, `Decision` and `Consequences` sections and a `Source:` line naming the old document. A plan or lesson becomes a decision record only if it records a choice that still holds in the code and is not already recorded in `docs/reference/`, `CONCEPTS.md`, `docs/specs/` or a code comment. Candidates to judge: Lenis over ScrollSmoother as the default engine (`scrollsmoother-vs-lenis-cache-divergence.md`), the Figma snapshot cache (`2026-10-19-001-feat-figma-snapshot-cache-plan.md`), the React DevLink factory lane (`2026-07-16-001-feat-react-devlink-private-factory-plan.md`, check against `docs/reference/hybrid-lane-routing.md` first).
- A check is added only when it is a small `node:test` test in `tests/factory/` that fails on the mistake the lesson describes. Larger checks are listed in the PR as proposals.
- A lesson already covered by the code, a test (several scroll lessons already have one, for example `tests/factory/scroll-jitter.test.mjs`, `iframe-scroll.test.mjs`), an existing note or another lesson is binned, and the table names what covers it.
- Every file outside `docs/builds/` that mentions an old document is updated: Markdown links point to the new home or are removed; code comments in `src/utils/` (`galleryCanvas.ts`, `historyStickyYear.ts`, `lenisRootClass.ts`, `lineMaskReveal.ts`, `map.ts`, `navTheme.ts`), `scripts/` (`iframe-scroll.mjs`, `perf-scroll.mjs`, `scroll-pacing.mjs`, `scroll-shake.mjs`, `api/webflow/seed-rooms-quiz.mjs`), the CSS comments in `docs/reference/site-head/` and `tests/visual/fixtures/line-mask-lazy-split.html` point to the new home or carry the one-line reason instead. Comments only: no code behaviour changes, so `dist/` is not rebuilt and no release is cut. `docs/builds/` is left as the record it is.
- The one existing dead link (`docs/figma/feedback/2026-10-26.md` linking `2026-10-21.md`) is fixed or removed, so the dead-link test starts green.
- The table of where each document went is committed as `docs/cleanup-2026-12.md`, one row per old document (74): old path, destination, one-line reason.
- A hook in this repo's own Claude settings serves service notes, copied from sightline-app's `scripts/service-notes-hook.mjs` (readable with `gh api repos/sanindooo/sightline-app/contents/scripts/service-notes-hook.mjs`): before each tool call, the first match in a session adds that service's whole notes file to the session as additional context. It never blocks a step, never repeats a service within a session, and exits 0 on any error. It is registered under `PreToolUse` with matcher `*` in a new tracked `.claude/settings.json`. `.claude/settings.local.json` stays untracked and unchanged.
- Proposals for outside this repo (the factory method, other Studio Circa sites, the global rules) are a section of the PR body only.

- Tests are `node:test` + `node:assert/strict` files in `tests/factory/`, picked up by `pnpm test:factory`, reading the repo's files as they are, needing no network and no Webflow access.
- `tests/factory/docs-cleanup.test.mjs` checks: the three old folders are gone; the root `CLAUDE.md` is at most 8,000 bytes; every area notes file (`CLAUDE.md` under `src/` or `scripts/`) and every `docs/services/*.md` is at most 4,000 bytes; no tracked Markdown file outside `docs/builds/` has a relative link to a repo path that does not exist; no tracked file outside `docs/builds/`, `docs/cleanup-2026-12.md` and the test itself mentions `docs/solutions`, `docs/plans` or `docs/brainstorms`; the clean-up table has exactly 74 rows, unique old paths, each naming a destination that exists, `bin` or `outside`. Each check is a function of a repo root, so the test also plants an offender in a temporary tree and sees it fail.
- `tests/factory/service-notes-hook.test.mjs` feeds the hook sample steps: a Webflow MCP call gets the Webflow notes once per session, the same call again gets nothing, an unrelated command gets nothing, unreadable input exits 0 with no output, and every service notes file has a non-empty `Match:` line.
- Any check added for a lesson is a normal test in `tests/factory/` and must fail on the mistake it describes.
- Existing tests whose only change is a repointed comment: `tests/factory/iframe-scroll.test.mjs`, `tests/factory/scroll-jitter.test.mjs`. Their assertions do not change.

### Entry points

_No response_

### Non-goals

- The live site: no Webflow Designer, CMS, Data API, publish, page script or footer URL change. No `dist/` rebuild, changeset or release.
- Every `docs/` folder other than the three, apart from repointed links and the reference docs that receive folded lessons.
- `docs/builds/`: left as history.
- Writing anything outside this repo: the shared conventions, shared skills, global rules and other Studio Circa repos. Those are proposals in the PR.
- Any `.claude/` file other than the three named above.

### Tickets

- #670 Service notes: one short file per outside service from the integration lessons (open)
- #671 Area notes, reference-doc rules and decision records from the remaining lessons (open)
- #672 Old plans: keep what still holds, bin the rest (open)
- #673 Trim the root notes into a router, repoint mentions, delete the old folders, add the test (open)
- #674 Service notes reach every session automatically before it touches that service (open)

### Spec (as filed)

Cap: $50
Live check: none: docs, notes and tests only; nothing on the live site changes

## Problem Statement

This repo holds 74 old lesson and planning documents from an earlier way of working: 67 lesson write-ups in `docs/solutions/` (6 category folders), 7 files in `docs/plans/` (6 plans plus `button-inventory-2026-12-03.json`) and an empty `docs/brainstorms/` (both folders also hold a `.gitkeep`). Nobody reads them unless told to, so the same traps (scroll freezes, Lenis jitter, Webflow API gaps) are rediscovered. The root notes file `CLAUDE.md` is about 27,100 bytes, more than three times the 8,000-byte limit we now hold notes files to, and its "Record learnings" rule still sends new lessons into `docs/solutions/`. About 54 tracked files outside `docs/builds/` point readers at the old documents (code comments in `src/utils/` and `scripts/`, tests in `tests/factory/`, `docs/reference/`, `docs/figma/`, `docs/specs/`, `README.md`, `figma/README.md`, `.claude/build.json`). There are no decision records, though `CLAUDE.md` already points at a missing `docs/adr/`.

## Solution

One clean-up pass turns the pile into the shape the new way of working expects, then deletes it. Every old document ends in exactly one place:

1. **A check**: a small test in `tests/factory/`, when the lesson can fail automatically and the test is cheap.
2. **Area notes**: a short `CLAUDE.md` inside the code folder it is about (for example `src/utils/` or `scripts/api/webflow/`), which loads only when someone works there.
3. **Reference docs**: a lesson about the Webflow Designer, the CMS or a site-wide convention (no code folder to sit beside) is folded into the matching existing file in `docs/reference/` (Stephen, 9 Dec).
4. **Service notes**: one short file per outside service (the Webflow Data API and MCP, Finsweet, GSAP and Lenis, jsDelivr, Figma) in `docs/services/`, served automatically by a hook.
5. **The router**: the root `CLAUDE.md`, holding only rules that apply everywhere, plus where everything else lives.
6. **The glossary**: `CONCEPTS.md`.
7. **A decision record**: a decision and its reason, in `docs/adr/`.
8. **Outside this repo**: a lesson about how we build everywhere (the factory method, other clients) is listed in the PR as a proposal and not written anywhere here.
9. **The bin**: everything else, including plans for work that has shipped (the merged code is the record).

Stephen reviews one PR. A table in the PR says where every old document went.

This is the third run of the clean-up after sightline-app (spec 448, PR 469) and sightline-pipeline (spec 312, PR 331); it reuses their shape, rules and tests, ported to this repo's `node --test` runner.

## User Stories

1. As Stephen, I want every old document to end in one place, so that the pile stops growing and stops being ignored.
2. As Stephen, I want one table showing each old document and where it went, so that I can check nothing important was thrown away.
3. As an agent working on the runtime modules, I want only their notes to load, so that I do not pay for Data API notes I do not need.
4. As an agent about to call the Webflow API or MCP, I want one short file of its known traps put in front of me automatically, so that I do not rediscover them.
5. As an agent building in the Designer, I want Designer and CMS lessons inside the reference doc I already read for that job, so that I find them where I work.
6. As an agent, I want the root notes file to tell me where each kind of knowledge lives, so that I find it without searching.
7. As an agent, I want past decisions as decision records, so that I do not reopen a settled choice.
8. As Stephen, I want lessons that can be tests to become tests, so that the mistake fails a build instead of relying on someone reading a note.
9. As Stephen, I want lessons that belong outside this repo listed for me, so that I decide where they go in a separate session.
10. As a teammate, I want no link or comment in the repo to point at a deleted document, so that nothing I follow leads nowhere.
11. As Stephen, I want the notes files held under a size limit by a test, so that they cannot grow back into a pile.

## Implementation Decisions

- Scope is `docs/solutions/`, `docs/plans/` and `docs/brainstorms/` only (74 tracked files, not counting the two `.gitkeep` files, which are deleted with their folders), plus the root `CLAUDE.md` trim and the pointers to the old documents. Every other `docs/` folder stays as it is apart from repointed links.
- **Protected files this spec names, so the build may edit them:** `CLAUDE.md` (the trim), `.claude/build.json` (only its `dependencies` entry naming `docs/solutions/conventions/gsap-module-conventions.md`, repointed to that lesson's new home) and `.claude/settings.json` (new, tracked, for the hook). Nothing else under `.claude/` changes.
- Area notes are a `CLAUDE.md` file in an existing folder under `src/` or `scripts/`, at most 4,000 bytes, written as short rules. Likely areas: `src/utils/` (runtime modules, scroll engine, GSAP conventions) and `scripts/api/webflow/` (Data API scripts). No area notes file is created for an area with no lessons.
- Designer, CMS and site-wide convention lessons are folded into the matching existing file in `docs/reference/` (for example `component-patterns.md`, `runtime-modules.md`, `finsweet-cms-filter.md`, `swiper-slider-setup.md`, `modal-setup.md`, `alt-text-pipeline.md`, `button-system.md`) as a short rule with its fix, not pasted whole. A new reference file is created only when no existing one fits. Reference docs have no size limit.
- Service notes live in `docs/services/`, one file per outside service, at most 4,000 bytes each, each rule one or two lines with the fix. Each file's first line is `Match: <comma-separated lowercase addresses, command words and tool names>` (for Webflow, include the Webflow MCP tool name prefix and `api.webflow.com`). A service with one lesson gets a line in the root `CLAUDE.md` instead of its own file. A lesson about how this repo's own module uses a library goes to area notes; a trap in the library itself goes to that library's service notes.
- The root `CLAUDE.md` is at most 8,000 bytes (Stephen, 9 Dec). It keeps the rules that apply to every change: the delivery-lane routing, the dated working rules (shortened, meaning and date kept), the custom code delivery essentials (module pattern, deploy), the publish and approval rules, the `## Agent skills` section unchanged. It gains a short "Where things live" section listing the area notes, `docs/services/`, `docs/reference/`, `CONCEPTS.md` and `docs/adr/`, and says the hook serves service notes automatically. Detail now in it that applies to one area moves out: class naming, utility classes, design variables, semantic HTML and component variants to `docs/reference/component-patterns.md` or `style-guide.md`; the native pipeline loop, asset pipeline and visual testing to a new `docs/reference/native-pipeline.md`; the module pattern detail, SplitText, GSAP conventions and scroll-engine rules to `src/utils/CLAUDE.md` or `docs/reference/runtime-modules.md`; Webflow MCP notes and limitations to the Webflow service notes. Its "Record learnings" rule is rewritten: a reusable lesson goes to the area notes, reference doc, service notes or a test it belongs to, never a lessons folder. Its pointer to the missing `.claude/skills/webflow-code-components/SKILL.md` is repointed to where that skill lives or removed. No `AGENTS.md` is created.
- The glossary is `CONCEPTS.md` (not protected here). A term goes in only if an old document or the code uses it with a meaning a newcomer would not guess, in the file's existing style (a `###` heading under its section). Existing entries are not rewritten. Its header line that says it "accretes as ce-compound ... process learnings" stays.
- Decision records go in a new `docs/adr/`, numbered from `0001-<slug>.md`, each with `Status`, `Context`, `Decision` and `Consequences` sections and a `Source:` line naming the old document. A plan or lesson becomes a decision record only if it records a choice that still holds in the code and is not already recorded in `docs/reference/`, `CONCEPTS.md`, `docs/specs/` or a code comment. Candidates to judge: Lenis over ScrollSmoother as the default engine (`scrollsmoother-vs-lenis-cache-divergence.md`), the Figma snapshot cache (`2026-10-19-001-feat-figma-snapshot-cache-plan.md`), the React DevLink factory lane (`2026-07-16-001-feat-react-devlink-private-factory-plan.md`, check against `docs/reference/hybrid-lane-routing.md` first).
- A check is added only when it is a small `node:test` test in `tests/factory/` that fails on the mistake the lesson describes. Larger checks are listed in the PR as proposals.
- A lesson already covered by the code, a test (several scroll lessons already have one, for example `tests/factory/scroll-jitter.test.mjs`, `iframe-scroll.test.mjs`), an existing note or another lesson is binned, and the table names what covers it.
- Every file outside `docs/builds/` that mentions an old document is updated: Markdown links point to the new home or are removed; code comments in `src/utils/` (`galleryCanvas.ts`, `historyStickyYear.ts`, `lenisRootClass.ts`, `lineMaskReveal.ts`, `map.ts`, `navTheme.ts`), `scripts/` (`iframe-scroll.mjs`, `perf-scroll.mjs`, `scroll-pacing.mjs`, `scroll-shake.mjs`, `api/webflow/seed-rooms-quiz.mjs`), the CSS comments in `docs/reference/site-head/` and `tests/visual/fixtures/line-mask-lazy-split.html` point to the new home or carry the one-line reason instead. Comments only: no code behaviour changes, so `dist/` is not rebuilt and no release is cut. `docs/builds/` is left as the record it is.
- The one existing dead link (`docs/figma/feedback/2026-10-26.md` linking `2026-10-21.md`) is fixed or removed, so the dead-link test starts green.
- The table of where each document went is committed as `docs/cleanup-2026-12.md`, one row per old document (74): old path, destination, one-line reason.
- A hook in this repo's own Claude settings serves service notes, copied from sightline-app's `scripts/service-notes-hook.mjs` (readable with `gh api repos/sanindooo/sightline-app/contents/scripts/service-notes-hook.mjs`): before each tool call, the first match in a session adds that service's whole notes file to the session as additional context. It never blocks a step, never repeats a service within a session, and exits 0 on any error. It is registered under `PreToolUse` with matcher `*` in a new tracked `.claude/settings.json`. `.claude/settings.local.json` stays untracked and unchanged.
- Proposals for outside this repo (the factory method, other Studio Circa sites, the global rules) are a section of the PR body only.

## Testing Decisions

- Tests are `node:test` + `node:assert/strict` files in `tests/factory/`, picked up by `pnpm test:factory`, reading the repo's files as they are, needing no network and no Webflow access.
- `tests/factory/docs-cleanup.test.mjs` checks: the three old folders are gone; the root `CLAUDE.md` is at most 8,000 bytes; every area notes file (`CLAUDE.md` under `src/` or `scripts/`) and every `docs/services/*.md` is at most 4,000 bytes; no tracked Markdown file outside `docs/builds/` has a relative link to a repo path that does not exist; no tracked file outside `docs/builds/`, `docs/cleanup-2026-12.md` and the test itself mentions `docs/solutions`, `docs/plans` or `docs/brainstorms`; the clean-up table has exactly 74 rows, unique old paths, each naming a destination that exists, `bin` or `outside`. Each check is a function of a repo root, so the test also plants an offender in a temporary tree and sees it fail.
- `tests/factory/service-notes-hook.test.mjs` feeds the hook sample steps: a Webflow MCP call gets the Webflow notes once per session, the same call again gets nothing, an unrelated command gets nothing, unreadable input exits 0 with no output, and every service notes file has a non-empty `Match:` line.
- Any check added for a lesson is a normal test in `tests/factory/` and must fail on the mistake it describes.
- Existing tests whose only change is a repointed comment: `tests/factory/iframe-scroll.test.mjs`, `tests/factory/scroll-jitter.test.mjs`. Their assertions do not change.

## Out of Scope

- The live site: no Webflow Designer, CMS, Data API, publish, page script or footer URL change. No `dist/` rebuild, changeset or release.
- Every `docs/` folder other than the three, apart from repointed links and the reference docs that receive folded lessons.
- `docs/builds/`: left as history.
- Writing anything outside this repo: the shared conventions, shared skills, global rules and other Studio Circa repos. Those are proposals in the PR.
- Any `.claude/` file other than the three named above.

## Further Notes

- Git history keeps every removed document.
- No designer tickets: docs, notes and tests only.
- Four clean-ups (Granite, Guild Hotel, client dashboard, Nakimu) run in parallel in their own repos; nothing here touches them.

#### Ticket #670: Service notes: one short file per outside service from the integration lessons

## Parent

#669

## What to build

The lessons about outside services become one short notes file per service in `docs/services/`. Every lesson write-up about an outside service is read; each still-true trap becomes one or two lines with its fix in that service's notes file. Today's candidates, checked against the folder: the Webflow Data API and MCP (`integration-issues/webflow-data-api-builders-without-designer.md`, `webflow-data-api-primary-locale-page-content.md`, `mcp-api-gap-asset-pipeline.md`, `webflow-mcp-slots-and-cms-lists-in-components.md`, `webflow-mcp-input-placeholder-not-settable.md`, `webflow-mcp-element-builder-textblock-text-ignored.md`, `webflow-unlink-truncates-url-values.md`, `webflow-id-caching-strategy.md`, `webflow-radio-group-name-published-as-data-name.md`, `animated-gif-compression-webflow-4mb-cap.md`, `webflow-cms-image-alt-reimport-srcset-loss.md`, `workflow-issues/webflow-cms-field-limit-migration.md`), Finsweet (`finsweet-cms-nest-v1-two-modes-collection-page-links.md`, `finsweet-cmsfilter-double-flash-back-to-all.md`, `finsweet-cms-filter-webflow-setup.md`), GSAP and Lenis library traps (`gsap-fromto-startat-shared-property-scrub-reverse.md`, `gsap-ypercent-vs-css-translate-individual-property.md`, `lenis-stale-limit-html-height-100.md`, `webflow-js-anchor-scroll-overrides-lenis.md`, `scrollsmoother-*`), jsDelivr (`jsdelivr-50mb-dist-only-tags.md`, `workflow-issues/parallel-branch-release-tag-collisions.md`) and Figma (`workflow-issues/mobile-figma-snapshot-and-live-comparison.md`). The builder confirms each by reading it and adds any other service lesson it finds; a lesson about how one of this repo's modules uses a library belongs to the area notes ticket instead. The Webflow MCP notes and limitations now in the root `CLAUDE.md` move into the Webflow service notes. A service with a single lesson gets one line in the root notes file instead of its own file. Each service notes file starts with a `Match:` line (the service's lowercase addresses, command words and tool names) so the hook ticket can serve it. Lessons that can fail automatically and are cheap to test become a test in `tests/factory/`. Each old document handled here gets its row in `docs/cleanup-2026-12.md` (old path, destination, one-line reason). The old documents are not deleted yet.

## Acceptance criteria

- [ ] Every lesson write-up about an outside service has a row in the clean-up table naming its destination.
- [ ] Each file in `docs/services/` is at most 4,000 bytes, starts with a non-empty `Match:` line, and holds only short rules, each with its fix.
- [ ] The Webflow service notes' `Match:` line includes the Webflow MCP tool name prefix and `api.webflow.com`.
- [ ] Any test added fails on the mistake it guards, and `pnpm test:factory` passes.

#### Ticket #671: Area notes, reference-doc rules and decision records from the remaining lessons

## Parent

#669

## What to build

The remaining lesson write-ups in `docs/solutions/` (everything not about one outside service) go to their places. Rules about one area of code become that area's notes, a `CLAUDE.md` in the area's own folder (for example `src/utils/` for runtime modules, scroll freezes and the GSAP module conventions, `scripts/api/webflow/` for Data API scripts). Lessons about the Webflow Designer, the CMS or a site-wide convention have no code folder: they are folded as short rules into the matching existing file in `docs/reference/` (Stephen, 9 Dec; for example `component-patterns.md`, `runtime-modules.md`, `button-system.md`, `alt-text-pipeline.md`, `modal-setup.md`, `swiper-slider-setup.md`), with a new reference file only when none fits. Decisions with their reasons become decision records in a new `docs/adr/`, numbered from 0001 (judge Lenis over ScrollSmoother as the default engine first). Repo-wide rules go to the root notes file; new terms go into `CONCEPTS.md` in its existing style; lessons about how we build everywhere become proposals for outside this repo; lessons already covered by code or a test (for example `tests/factory/scroll-jitter.test.mjs`, `iframe-scroll.test.mjs`) are binned naming what covers them. `docs/solutions/test-failures/assertion-free-visual-tests.md` is judged like the rest. Each gets its row in the clean-up table. The old documents are not deleted yet.

## Acceptance criteria

- [ ] Every remaining lesson write-up in `docs/solutions/` has a row in the clean-up table naming its destination.
- [ ] Area notes exist only for areas that have lessons, each at most 4,000 bytes, in an existing folder under `src/` or `scripts/`.
- [ ] Every lesson folded into a `docs/reference/` file appears there as a short rule with its fix, not pasted whole.
- [ ] Decision records in `docs/adr/` are numbered from 0001 and each has `Status`, `Context`, `Decision`, `Consequences` and a `Source:` line.
- [ ] New `CONCEPTS.md` terms use a `###` heading under the right section; existing entries are unchanged.
- [ ] Proposals for outside this repo are collected in one list for the PR body.
- [ ] Any test added fails on the mistake it guards, and `pnpm test:factory` passes.

#### Ticket #672: Old plans: keep what still holds, bin the rest

## Parent

#669

## What to build

The 6 old plans and `docs/plans/button-inventory-2026-12-03.json` are read for anything still worth keeping. A choice that still holds and is not already recorded (in `docs/reference/`, `docs/specs/`, `figma/README.md`, the code, or a decision record from the lessons ticket) becomes a decision record (judge the Figma snapshot cache and the React DevLink factory lane, checking `docs/reference/hybrid-lane-routing.md` first); a term goes into `CONCEPTS.md`; a rule about one area goes to its area notes or reference doc. Plans for shipped work (rooms quiz, gallery canvas, mobile Figma parity, button component) are binned with the shipped code named. The button inventory JSON is binned or moved beside what still reads it (`docs/reference/webflow-ids.md` mentions the button plan). Each gets its row in the clean-up table.

## Acceptance criteria

- [ ] Every tracked file under `docs/plans/` has a row in the clean-up table naming its destination and reason.
- [ ] Any new decision record names the plan it came from in its `Source:` line.
- [ ] Area notes stay at most 4,000 bytes each after the additions.

#### Ticket #673: Trim the root notes into a router, repoint mentions, delete the old folders, add the test

## Parent

#669

## What to build

The clean-up is finished and held in place. The root `CLAUDE.md` (protected; this spec names it) is trimmed to at most 8,000 bytes (Stephen, 9 Dec) of rules that apply to every change, with a short "Where things live" section naming the area notes, `docs/services/`, `docs/reference/`, `CONCEPTS.md` and `docs/adr/`. Detail for one area moves out as the spec lists: class naming, utility classes, design variables, semantic HTML and component variants to `docs/reference/component-patterns.md` or `style-guide.md`; the native pipeline loop, asset pipeline and visual testing to a new `docs/reference/native-pipeline.md`; module-pattern, SplitText, GSAP and scroll-engine detail to `src/utils/CLAUDE.md` or `docs/reference/runtime-modules.md`. Dated working rules keep their meaning and date in shorter form. The "Record learnings" rule is rewritten so a reusable lesson goes to its area notes, reference doc, service notes or a test, never a lessons folder. The pointer to the missing `.claude/skills/webflow-code-components/SKILL.md` is repointed or removed. No `AGENTS.md` is created. `.claude/build.json` changes only its one `dependencies` entry naming the GSAP conventions lesson, repointed to its new home. Every mention of an old document outside `docs/builds/` (code comments in `src/utils/` and `scripts/`, CSS comments in `docs/reference/site-head/`, `tests/factory/`, `tests/visual/fixtures/`, `docs/reference/`, `docs/figma/`, `docs/specs/`, `docs/seo/`, `docs/feedback/`, `README.md`, `figma/README.md`) points to its new home or carries the one-line reason instead; comments only, no behaviour change, no `dist/` rebuild. The existing dead link in `docs/figma/feedback/2026-10-26.md` is fixed. The three old folders are deleted. A test keeps it this way.

## Acceptance criteria

- [ ] `docs/solutions/`, `docs/plans/` and `docs/brainstorms/` are gone, and `docs/cleanup-2026-12.md` has exactly one row for each of the 74 tracked files they held, with unique old paths.
- [ ] The root `CLAUDE.md` is at most 8,000 bytes, keeps its `## Agent skills` section, lists where area notes, service notes, reference docs, the glossary and decision records live, and its learnings rule no longer names a lessons folder.
- [ ] `docs/reference/native-pipeline.md` exists and holds the pipeline loop, asset pipeline and visual testing detail moved out of `CLAUDE.md`.
- [ ] `.claude/build.json` differs from main only in the repointed `dependencies` entry.
- [ ] No tracked Markdown file outside `docs/builds/` has a relative link to a repo path that does not exist.
- [ ] No tracked file outside `docs/builds/`, `docs/cleanup-2026-12.md` and the new test mentions `docs/solutions`, `docs/plans` or `docs/brainstorms`. `tests/factory/iframe-scroll.test.mjs` and `scroll-jitter.test.mjs` change only in their comments; no file under `src/` changes outside comments, and `dist/` is unchanged.
- [ ] `tests/factory/docs-cleanup.test.mjs` checks: the old folders are absent; `CLAUDE.md` at most 8,000 bytes; every area notes file (`CLAUDE.md` under `src/` or `scripts/`) and every file in `docs/services/` at most 4,000 bytes; no dead Markdown links and no old-folder mentions as above; 74 table rows with unique old paths, each naming a destination that exists, `bin` or `outside`. Each check also fails on a planted offender in a temporary tree. `pnpm test:factory`, `pnpm check` and `pnpm build:check` pass.
- [ ] The PR body carries the table and the proposals for outside this repo.

#### Ticket #674: Service notes reach every session automatically before it touches that service

## Parent

#669

## What to build

A session about to use an outside service gets that service's notes put in front of it automatically. Copy sightline-app's `scripts/service-notes-hook.mjs` (`gh api repos/sanindooo/sightline-app/contents/scripts/service-notes-hook.mjs`, same rules) to `scripts/service-notes-hook.mjs`: it reads each `docs/services/*.md` file's `Match:` line (comma-separated lowercase terms; a backticked term keeps its inner spaces), lowercases the tool name plus the JSON of the tool input, and the first time in a session that a step matches a service's terms it prints that service's whole notes file as `hookSpecificOutput.additionalContext` for `PreToolUse`. It records served services per session in a temp folder, never blocks a step, never repeats a service in a session, and exits 0 on any error. It is registered in a new tracked `.claude/settings.json` (this spec names it) under `PreToolUse` with matcher `*`; `.claude/settings.local.json` stays untracked and unchanged. Because it is in the repo's settings, every teammate's sessions get it too.

## Acceptance criteria

- [ ] Every file in `docs/services/` starts with a non-empty `Match:` line, and the root `CLAUDE.md` says the hook serves service notes automatically.
- [ ] Before a tool call that matches a service, the session receives that service's notes in full, once per session.
- [ ] A step that matches no service, or a service already served this session, gets nothing added.
- [ ] The hook never blocks a step: a broken notes file or unreadable input lets the step run, prints nothing and exits 0.
- [ ] `.claude/settings.json` holds only the `PreToolUse` hook registration; `.claude/settings.local.json` is not tracked.
- [ ] `tests/factory/service-notes-hook.test.mjs` checks: a sample Webflow MCP call gets the Webflow notes; the same call again in that session gets nothing; an unrelated command gets nothing; unreadable input exits 0 with no output; every service notes file has a non-empty match list. `pnpm test:factory` passes.

### Clarifications

Answered escalations; each amends the criteria above.

- 2026-12-09: Can this build edit the main agent notes file and the repo's two Claude settings files? The clean-up spec names all three (shrink the notes file under its size limit, repoint one settings line, switch Answer: Unlock those three files for this build (recommended)
- 2026-12-09: Can I make the last two small edits to the repo's Claude settings files? Your earlier yes unlocked the main notes file, which is now trimmed and committed, but the pipeline is built so it can never pa Answer: Yes, unlock the two settings files and finish (recommended)
- 2026-12-09: Your yes to the two settings edits could not take effect: the build's safety lock has no way to open files in that folder, even with your answer. Everything else is done and passing; only those two sm Answer: Let a normal session outside the build lock copy in the two prepared files, then carry on (recommended)
- 2026-12-09: The two prepared settings files still have not been copied in, and this build session is not allowed to do it or hand it to another session. Everything else is done and passing. **Who should copy them Answer: The runner copies them outside the build lock, then reruns the checks (recommended)
- 2026-12-09: Can this build delete the old plans folder? The clean-up you asked for removes it, and every plan already has a home in the new notes and decision records. The build's safety check blocked the deletio Answer: Yes, delete it (Recommended)
