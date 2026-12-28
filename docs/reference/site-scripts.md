# Site custom code (R00)

What Site Settings > Custom Code holds on site `6ad6405eae8eac6d7b7c41a3`, and the exact content to paste. The bundle and its CDN globals load once, site-wide; pages carry no script code of their own.

## Release

- **Bundle version:** v1.2.35 (tags pushed 2026-11-17: v1.2.35 venue slider copy waits for the outgoing copy to mask out, superscript words drop a full font size in line masks; v1.2.32 longer venue slider and full-screen holds, v1.2.33 Press tab bar fades after the last section, v1.2.34 ScrollTriggers recalculated in page order after init; jsDelivr serves `dist/index.js` and `dist/site.css`). Pairs with the `<style data-button-system>` embed in Site Nav, which must carry the `[data-btn-art]` rules.
- **Tag URL:** `https://cdn.jsdelivr.net/gh/Granite-Marketing/guild-hotel-webflow@v1.2.31/dist/index.js`
- **Footer state:** staging footer bundle is v1.3.105 (2026-12-28); the head `data-site-css` link is v1.3.101, as the only `site.css` change since is the menu size on its side, which the later menu styles embed decides. The footer's own script tags carry `data-uc-allowed="true"`, Usercentrics' documented exemption from its blocker: keep it on every tag. Earlier: v1.3.78 (carousel slide videos, quiz single answer, section links from pop-ups, #793, 2026-12-16; v1.3.62 gallery canvas rows at natural width, centred, no lone last photo, #659, 2026-12-09; v1.3.60 empty /happenings Featured and Daily lists hidden from the site stylesheet, #655, 2026-12-08; v1.3.59 empty FAQ sections, #650; v1.3.53 D12 booking links; v1.3.52 moved layout CSS into the Layout Styles embed), written with `data_scripts_tool` > `set_site_freeform_code` (footer and head), staging published. The head no longer holds the history divider, FAQ chevron or story mobile style blocks. Bump the footer tag on every release, and the head tag when `site.css` changes.
- **Repo visibility:** public since 2026-10-20 (jsDelivr only serves public repos).

## GSAP comes from Webflow, not the footer

Since Webflow's GSAP 3.15 rewrite, Webflow loads GSAP itself on every published page: `gsap`, `ScrollTrigger` and `SplitText` from `cdn.prod.website-files.com/gsap/3.15.0/`, followed by an inline `gsap.registerPlugin(ScrollTrigger,SplitText)`. These tags sit before the site footer code, so the footer must not add its own GSAP tags (a second copy would replace the global and drop the registration). The site footer holds GSAP Draggable and InertiaPlugin (plugins Webflow does not load), Lenis, Swiper and the bundle.

## Site head (after the existing font-smoothing style)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.css">
```

## Site footer

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/Draggable.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/InertiaPlugin.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/Granite-Marketing/guild-hotel-webflow@v1.2.31/dist/index.js"></script>
```

Through the Data API this is `data_scripts_tool` > `set_site_freeform_code` (location `footer`), which writes the raw block; registered scripts are not used because the bundle (21 KB) is far over the 2,000-character inline cap. See `webflow-scripts-api.md`.

## Page code to remove once the site footer is in

- `🧱 site-nav` (`6ad769cad74aa30b7c564578`): empty the page **footer** block (CDN tags plus an inline navToggle copy). Keep the page head style (stand-in backgrounds for the nav check).

## Globals the modules use

`gsap`, `ScrollTrigger` (registered by the Lenis engine), `SplitText` (swiperSliders, scrollTextReveal, heroTextReveal), `Lenis`, `Swiper` (swiperSliders, offersSliderSplit, cardCarouselHeaderLeft). Every module has a selector-presence guard, so pages without its markup are unaffected.

## Button system CSS (Desktop-CTA-Buttons, 2026-11-12)

The F34 head block `<style data-button-hover>` is gone. Every chamfer button now follows `docs/reference/button-system.md`; its CSS (`docs/reference/site-head/button-system.css`, minified) lives in the `<style data-button-system>` HTML embed inside the Site Nav component, so the Designer shows it. `src/utils/buttonHover.ts` only adds the label roll markup.

## Site head: History divider (F50)

`<style data-history-divider>` after the button hover block. Source: `docs/reference/site-head/history-divider.css`.

## Site head: FAQ open chevron (M5)

`<style data-faq-chevron>` after the History divider block. Below 768px the open FAQ row's chevron points up; Webflow classes cannot style a child from the header's `is-active` state. Source: `docs/reference/site-head/faq-chevron.css`.

## Site head: story template mobile (audit D)

`<style data-story-mobile>` in Site Settings head, source `docs/reference/site-head/story-mobile.css`. Below 768px it hides the hero topic eyebrow on the story template and sizes the Small `image-inset-single` and Compact `split-image-text-light` variants to the Figma mobile mosaic. Variant classes cannot be styled through the Data API, so they live here.

## Designer-visible CSS

- Custom CSS the Designer must show goes in an HTML embed (`<style data-...>`) turned into a component and placed on every page that needs it. Head or bundle CSS is only for styles the Designer never needs (states of JS-built elements).
- Keep the readable source in `docs/reference/site-head/<name>.css`, paste the minified version after every change (`npx esbuild <file> --minify`), and note the component name in the file header. Site-wide layout CSS is the `<style data-layout-styles>` embed in Global Styles: after a change run `pnpm build` and paste `dist/layout-styles.css` into it.
- Scope rules that only make sense after a script ran to a class the module adds (`.is-canvas`, `is-staggered`), so the Designer keeps the plain layout. Behaviour a script adds needs a Designer stand-in.
- Before editing a site-head file, `grep <file> src/site.css src/layout-styles.css`: an unimported file reaches the site only by rewriting its head block, so a release alone shows no change.
