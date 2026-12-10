# Native Figma-to-Webflow Pipeline

The retained native lane: Figma design to Webflow Designer elements, checked by screenshot. The React lane is separate (`docs/reference/hybrid-lane-routing.md`). Start a build from `docs/figma/HANDOVER.md`; design data is cached in `figma/` (see `figma/README.md`) and build sessions never call `api.figma.com`. Build order and lanes: `docs/figma/build-queue.md`.

## Prerequisites

A `/style-guide` page with foundational styles must exist before any component is built. It is cloned from the Relume starter (or a minimal derivative) and customised with the project's tokens. The automation verifies the page and updates variables and styles to the Figma design; it never creates the page from scratch. What the page must hold: `docs/reference/style-guide.md`.

Figma REST calls fail with 403 when the token holder has view-only access, and the Figma MCP has plan-based call limits. Check access first: `docs/reference/figma-access.md`.

## Pipeline loop

1. **Export assets:** `/export-assets` pulls images, icons and logos from Figma over the REST API.
2. **Verify:** confirm the `/style-guide` page, its styles, variables and classes.
3. **Sync tokens:** extract Figma tokens and update Webflow variables and styles.
4. **Upload assets:** push the exports to the Webflow asset library through the Data API.
5. **Read:** the Figma MCP extracts the component design specs.
6. **Build:** the Webflow MCP creates elements with the right structure and classes, using asset URLs from the manifest.
7. **Capture:** Playwright screenshots the live Webflow page.
8. **Compare:** Claude vision compares the Figma reference with the screenshot.
9. **Iterate:** fix through the Webflow MCP, recapture, recompare (at most 5 times).
10. **Post-build:** `/asset-metadata` for alt text, `/update-seo` for page SEO.

## Asset pipeline

Images, icons and logos are exported from Figma and uploaded by REST scripts in `scripts/api/`. `assets/asset-manifest.json` tracks them.

1. `pnpm run export-assets <fileKey> <nodeId>` exports from Figma to `assets/`.
2. `pnpm run upload-assets` uploads to the Webflow asset library (deduplicated by MD5 hash).
3. `pnpm run update-metadata --dry-run` audits assets missing alt text.
4. Build reads `webflowUrl` from the manifest when it sets image sources.

Skills: `/export-assets` (export and upload), `/asset-metadata` (alt text with Claude vision), `/update-seo` (titles, descriptions, Open Graph).

- Alt text pipeline (inventory, cost estimate, batch generation, apply): `docs/reference/alt-text-pipeline.md`. Alt text stays under 200 characters and is functional, not decorative. Alt lives on the image, never in a separate "Image Alt" field (Stephen, 2026-12-01).
- Webflow's upload cap is 4MB. Resize the long edge only and keep the aspect ratio; Webflow's automatic AVIF handles compression. Use gifski for animated GIFs.

### API tokens

- `FIGMA_API_TOKEN`: personal access token, expires every 90 days, scope `file_content:read`.
- `WEBFLOW_API_TOKEN`: site or workspace API token.
- `WEBFLOW_SITE_ID`: Site Settings, General.
- `ANTHROPIC_API_KEY`: alt-text generation (paid; scripts print a dollar estimate and need `--yes` before they submit).

## Precise style extraction

`node scripts/api/figma/extract-styles.js <fileKey> <nodeId>` prints exact CSS values in rem from Figma nodes. Use it when the MCP's Tailwind approximation does not match the design.

## Visual testing

- Playwright captures Webflow screenshots at 1440x900.
- Claude vision compares them against the Figma reference (primary check).
- Playwright `toHaveScreenshot()` guards regressions between iterations (secondary).
- The baseline URL is set in `playwright.config.ts`.
- Publish through `sites-publish` after building, then wait before screenshotting.

## Staging check

Run `pnpm staging-check /meetings /rooms/cozy-king` on staging after each change (a publish or a new bundle), with every page the change touches. One uncaught error can stop every module on a page, and a screenshot may not show it.

- It opens Home plus the paths given, headless at 390 (as a touch phone) and 1440, scrolls each page, and exits 1 on any uncaught error, console error, or page that does not load or redirects elsewhere. Each failure names the page, the width, the error and the URL it came from. `--base <url>` points it at another site.
- Fix our own errors; never list them. Third-party noise goes in `scripts/api/webflow/staging-check-ignore.json` with the exact text, the start of its source URL and a reason. The command refuses an entry with no reason or one that covers our own bundle, pages or content.

## What the automation handles, and what GSAP handles at runtime

- Automation: HTML structure, class names, content, images, links, custom data attributes, semantic elements and accessibility attributes.
- GSAP at runtime (never automated): SplitText word and line splitting, clip-path reveals, scroll-triggered effects, `aria-hidden="true"` on split wrappers.

## Related setups

- CMS filtering with Finsweet: `docs/reference/finsweet-cms-filter.md`.
- Swiper sliders (including the SplitText slide animation pattern, mandatory before touching slider text or image animation): `docs/reference/swiper-slider-setup.md`.
- Modals (attribute table, patterns, common mistakes; mandatory before building a modal): `docs/reference/modal-setup.md`.
- Webflow IDs (cache new page, collection and component IDs there): `docs/reference/webflow-ids.md`.
