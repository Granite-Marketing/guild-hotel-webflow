# Webflow MCP Factory: CLAUDE Conventions

Granite Marketing's private Webflow factory: native Figma-to-Webflow runtime plus the routing boundary for generated React code-component projects. This file is a router: rules that apply to every change, plus where everything else lives.

## Choose the delivery lane first

Read `docs/reference/hybrid-lane-routing.md` before building.

- Use the `webflow-code-components` skill (a user-level skill, not stored in this repo) for locally reviewed React sections imported through DevLink. Generated client repositories own all project React source and client-safe release tooling.
- Use `build-component` only for intentionally native Webflow DOM and classes.
- Never let a failed React placement fall through to native `element_builder` output.
- Never copy factory skills, prompts, orchestration or cross-client methods into a generated repository. Create clients with `pnpm create:client`; never fork this factory as a client project.

## Where things live

- Area notes load when you work in that folder: `src/utils/CLAUDE.md` (runtime modules, scroll, GSAP), `scripts/api/webflow/CLAUDE.md` (Data API scripts).
- `docs/services/`: one notes file per outside service (Webflow, Finsweet, GSAP and Lenis, jsDelivr). A hook serves the matching file automatically, once per session, before a tool call that touches that service.
- `docs/reference/`: how-to and contract docs. Class naming, utilities and variables: `style-guide.md`. Wrappers and semantic HTML: `component-patterns.md`. Native pipeline, asset pipeline, visual testing: `native-pipeline.md`. Modules and deploy detail: `runtime-modules.md`. Setup guides: `finsweet-cms-filter.md`, `swiper-slider-setup.md`, `modal-setup.md`. IDs: `webflow-ids.md`.
- `CONCEPTS.md`: project vocabulary (mask reveal, line mask, feedback items). `docs/adr/`: decisions with their reasons.
- Start a Figma build from `docs/figma/HANDOVER.md`; design data is cached in `figma/` (`figma/README.md`) and sessions never call `api.figma.com`. Build order: `docs/figma/build-queue.md`.
- Figma mobile handoff files: never read a render's `index.json` scale to place crops; derive it as `image.width / frame.width` (Figma clamps the long edge to 16384px), capture live pages one at a time with system Chrome (`channel: 'chrome'`, `waitUntil: 'load'`), and report diffs by class family, not page by page. Snapshot with `scripts/api/figma/snapshot-mobile.mjs` into `figma/mobile/`.
- Trello: work the Guild-Dev-QA board (https://trello.com/b/Jvfr4sv3) through the signed-in browser, not the Trello MCP (it cannot see the board). Do not post comments; hand Stephen the comment text (casual, starts with Omar's mention, only decisions and deviations). Stephen moves cards.

## Working rules

- **Record learnings.** A reusable lesson goes where it will be read: the area notes of the folder it is about, the matching `docs/reference/` file, the service notes if the trap is in an outside service, or a test in `tests/factory/` when it can fail automatically. Never a separate lessons folder.
- **One class family per component.** Similar blocks share one `section_<component>` family; differences are `is-` modifiers or utilities. Check `docs/figma/components.md` and the live styles first; five similar blocks with five unique families is a failed build.
- **Shared changes reach every page (Stephen, 2026-11-26).** Before changing anything shared (class family, component, data attribute, module, CMS list) run `pnpm where-used` and read `docs/reference/where-used.md`. Every page it lists goes in the plan and the staging check.
- **Lists of varying length are a multi-reference (Stephen, 2026-12-01),** never numbered field sets; plain text lists of more than five lines are one Rich Text field (2026-12-24, see CMS fields follow the page). See `docs/reference/component-patterns.md`.
- **No Custom properties Webflow can set natively (Stephen, 2026-12-02).** Write longhands (`gap` and `inset` shorthands, unitless `0` are out: write `0px` or skip the default). Custom properties only for clamp, calc and CSS variables; check the Designer's Custom properties panel after every style write. See `docs/reference/webflow-capabilities.json` (`nativeStylePropertyNames`).
- **Reuse styles before creating them** (`get_styles`, all styles); name new shared classes generically.
- **Mobile heroes use `svh`** (Stephen, 2026-11-17, replaces vh-only). Hexagon scroll masks open to full width and height on every breakpoint (client feedback F55, 2026-11-05, overrides the Figma inset frame).
- **The Designer must show what ships.** Layout uses Webflow classes; custom CSS goes in an HTML embed component on the pages that use it, never head or bundle CSS the Designer cannot load (`docs/reference/site-scripts.md`).
- **Designer checklist on every build and check:** `build-component` Phase 5, step 5.
- **The eye wins (Stephen, 2026-11-30).** If it looks off it is off, even when boxes measure aligned. Align by glyph ink and optical centre; text whose first glyph varies uses `opticalAlign` (`src/utils/opticalAlign.ts`).
- **Fixes follow the build loop.** Done only after capture, compare, iterate at the target width against the Figma crop (line breaks, spacing, sizes). A session's "fixed" report is not evidence. Never add line breaks to text; use max-width.
- **Client feedback overrides Figma and standing rules.** Follow Omar's feedback, update the rule, note it in the feedback batch doc; ask only when ambiguous.
- **Desktop fixes cascade.** Webflow is desktop-first: check every fix at 1440, 991, 800, 650 and 390. Desktop-only layout starts at `min-width: 992px`.
- **"Remove that line" means measure.** Scan each element and its `::before`/`::after` for `border-top`/`border-bottom` or 1 to 2px backgrounds at that width, remove the one found, report its selector.
- **Animations are `data-reveal` on the element itself,** set in the Designer, with `data-reveal-delay` for staggers. Never on a wrapper, never added in code by class name.
- **CMS fields follow the page (Stephen, 2026-12-24).** Every collection reads like the page, top to bottom:
  - Folders: SEO first, then one field group per page section in the order the sections appear. Every field sits in a folder; no stray fields, no "Unused" left behind.
  - Names: "<Group> - <Field>" with the group's exact words, in on-page order inside the group (heading, then text, then button, then photo or cards as they appear). In a folder with night fields, all day fields come first, then the night fields together in the same order (Stephen, 2026-12-26).
  - Field types fit the content: a short title or label is single-line plain text, never multi-line; a document is a File field; never a field that repeats Name.
  - Lists: a bulleted or numbered list of more than five short lines is one Rich Text field styled as a list; a repeating set of cards (photo, title, text) is one multi-reference laid out with grid or flex, never numbered or per-column fields.
  - Before reporting CMS work done, read the groups back against the live page.
- **CMS collection names are client-facing labels** that start with an emoji (`🍜 Dining`); slugs stay plain.
- **Fix obvious typos in client copy** while uploading, log old and fixed text; only wording choices go to the client.
- **Links that leave the site open in a new tab (Omar V56, 2026-12-23):** menus, PDFs, Webflow-hosted files, booking sites, social. Links between site pages stay in the same tab. A CMS-bound link has no new-tab flag in the Data API: tick it in the Designer, or bind the component's link-target prop (Hero "Button Link Target") to `_blank`.
- **No CTA without a destination (Omar V66/V67, 2026-12-23):** every visible link or button goes somewhere real. A link that only carries data (quiz tags, nest hooks) is a Div; an optional CMS link hides when empty (hide-empty embed in Global Styles).

## Custom code delivery

One TypeScript entry (`src/index.ts`) bundles to `dist/index.js`, served from jsDelivr by git tag. Each feature is `src/utils/<name>.ts` with one named export that returns early when its selector is absent; `src/index.ts` calls every module once inside `window.Webflow.push(() => {...})`. No polling loaders, dedup guards or helpers on `window`. Module, SplitText, GSAP and scroll-engine rules: `src/utils/CLAUDE.md` and `docs/reference/runtime-modules.md`.

- `pnpm run build`, `pnpm run dev` (watch), `pnpm run check` (typecheck).
- Deploy: bump a changeset, tag, push, curl the jsDelivr URL for the new tag, then edit the Webflow footer URL. A pushed tag changes nothing live until the footer URL changes.

## Publish and approval

- **Never mutate Webflow without approval:** present the plan (elements, classes, CMS writes) and wait for a yes before any Designer or Data API change. A ship-spec "yes, build it" approves every designer ticket's written plan at once (Stephen, 2026-11-17).
- **Publish once.** Make all edits, then publish. On a 429 ("once per minute") wait the stated delay and make one call. Report "live, you can preview" with the URL.
- **Staging is the only site.** No production yet: say "live on staging", never list a production publish as pending.
- Use the site ID in `docs/reference/webflow-ids.md`; Webflow MCP traps and limits arrive from `docs/services/webflow.md`.

## Agent skills

### Issue tracker

Issues and specs live in this repo's GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONCEPTS.md` serves as the glossary, ADRs in `docs/adr/`. See `docs/agents/domain.md`.
