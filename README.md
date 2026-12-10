# Webflow MCP Factory

Granite Marketing's private factory for building and maintaining Webflow projects. It supports two explicit delivery lanes:

- **React code components:** generate a standalone client repository, review components locally in Vite, import a versioned library through Webflow DevLink, and assemble supported page state through MCP.
- **Native Webflow:** retain the established Figma-to-Webflow element pipeline and the TypeScript bundle delivered through jsDelivr with CDN-loaded animation libraries.

This repository is private intellectual property. Do not give clients this repository or create their project with GitHub's “Use this template” action. Generate a client-safe repository instead.

## Create a React code-component project

```bash
pnpm install
pnpm create:client ../client-project "Client component library"
```

The generator validates the project name and destination, copies only the client template, replaces structured project metadata, scans the result for private paths and credentials, and initializes independent git history. The generated repository contains its React source, GSAP animations, Vite preview, design-token ledger, site blueprint, tests, release metadata, rollback tooling, and maintenance guides. It does not contain Granite's skills, prompts, orchestration, or factory scripts.

Read `docs/reference/hybrid-lane-routing.md` before choosing a lane. Use the private `webflow-code-components` skill for the React route and `build-component` for intentionally native Webflow elements.

## Factory verification

```bash
pnpm test:factory
pnpm check
pnpm build
```

The factory tests cover project generation, IP/credential boundaries, official-skill pinning, token generation, blueprint compilation, read-only drift reporting, and client-owned release contracts.

## Official Webflow skills

Only six official skills are installed under `.claude/skills/`: component audit, pre-deploy check, deployment troubleshooting, CLI troubleshooting, accessibility audit, and safe publish. Their upstream revision and compatibility policy live in `vendor/webflow-skills-manifest.json` and `docs/reference/official-webflow-skills.md`.

Current Webflow documentation is authoritative. Generated projects use Node.js 22.13 or newer and canonical `webflow devlink bundle` / `webflow devlink import` commands even when an upstream skill still names a legacy alias.

## Repository map

```text
.
├── .claude/skills/                    private native, React, and selected official skills
├── docs/reference/                    shared build philosophy and factory policies
├── docs/services/                     notes on outside services, served by a hook
├── scripts/factory/                   private generation, validation, and drift tooling
├── templates/code-component-project/ complete client-owned React project template
├── scripts/api/                       existing Figma/Webflow REST utilities
├── src/                               existing native Webflow TypeScript runtime
└── tests/                             factory and native visual tests
```

## Native runtime

The existing native lane remains supported. `src/index.ts` bundles the modules in `src/utils/` into `dist/index.js`; project sites load the versioned file through jsDelivr and continue loading GSAP/Swiper/Lenis globals through their configured CDNs. See `deployments.md` and `CLAUDE.md`.

Lenis is the default scroll engine; GSAP ScrollSmoother is a one-line swap in `src/utils/smoothScroll.ts`. Only `eagerImages`, the scroll engine, modals, Swiper, accordion, basic animations and `currentYear` are wired by default. The other modules (nav toggle, background video, Finsweet filter panels and refresh, scroll text reveal, image hover, view switcher, scroll pin, debug overlay) are opt-in from `src/index.ts`. DOM contracts and init order: `docs/reference/runtime-modules.md`.

Context-aware alt text: `pnpm alt:*` scripts and the `/asset-metadata` skill, documented in `docs/reference/alt-text-pipeline.md`. Paid generation needs `--yes`; CMS image writes need a verified one-item probe because each one permanently drops srcset.

## Core rules

- Build and approve the style guide before page components.
- Figma initializes tokens; documented Webflow overrides become the approved runtime values.
- Never use Webflow Interactions.
- Never reconcile local and Webflow state silently. Inspect, diff, decide, then mutate.
- Do not claim Webflow can reconstruct imported React implementation source.
- Production library updates are explicit and versioned; no project follows “latest” automatically.

## Video posters (The Guild)

Every Gallery and Arts item with a video shows a still from the video (its first frame) until the video plays. The still lives in the item's **Video poster** field, with alt text written by Claude, and **Video poster source** records which video link it was made from. Editors never fill either field by hand.

**How it runs**

1. An editor saves a Gallery or Arts item in Webflow.
2. Webflow sends a webhook (`collection_item_created`, `collection_item_changed`) to the `video-poster-relay` Cloudflare Worker (`workers/video-poster-relay/`). The Worker checks Webflow's signature, ignores items whose poster is already current, and asks GitHub to run the **Video posters** Action.
3. The Action (`.github/workflows/video-posters.yml`) runs `pnpm video-posters --apply`: it downloads each video that has no current poster, takes the first frame with ffmpeg, uploads it to Webflow with alt text, and fills the two fields. It never publishes; the poster goes live with the next site publish.

You can also run it by hand: GitHub > Actions > Video posters > Run workflow, or locally `pnpm video-posters` (a dry run that lists what it would do) and `pnpm video-posters --apply`.

**History hero (manual).** Webflow's API cannot set a component prop on a static page, so the hero poster is made by hand: `pnpm video-posters --hero --apply`, then set the hero's **Video Poster** prop in the Designer to the asset it prints.

**Where the secrets live** (never in this repository, which is public)

| Secret | Where | What it is |
| --- | --- | --- |
| `WEBFLOW_API_TOKEN` | GitHub repo secrets | Webflow site token (CMS read and write, assets read and write) |
| `ANTHROPIC_API_KEY` | GitHub repo secrets | Claude key for the alt text (about one cent per poster) |
| `WEBFLOW_SITE_ID` | GitHub repo variables | The site id (not secret) |
| `WEBFLOW_WEBHOOK_SECRETS` | Cloudflare Worker secrets | The Webflow webhooks' secret keys, set by `pnpm video-posters:webhooks` |
| `GITHUB_TOKEN` | Cloudflare Worker secrets | Fine-grained GitHub token for this repository only, permission Contents: read and write |

**First-time setup**

1. `cd workers/video-poster-relay && npx wrangler login && npx wrangler deploy` (prints the Worker URL).
2. Create the GitHub token (Settings > Developer settings > Fine-grained tokens: this repository only, Contents read and write), then `npx wrangler secret put GITHUB_TOKEN` in the same folder and paste it.
3. `pnpm video-posters:webhooks <Worker URL> --apply` creates both Webflow webhooks and stores their secret keys in the Worker.
4. Set the GitHub secrets and variable above (`gh secret set`, `gh variable set`).

**Handing over to the client.** Transfer the repository (or fork it into their GitHub organisation), move the Worker to their Cloudflare account (repeat step 1 there), and replace every secret above with tokens from their own Webflow, Anthropic, GitHub and Cloudflare accounts. Nothing else is tied to Granite. The only running cost is the Claude call per new poster; the Worker and the Action fit in the free tiers.
