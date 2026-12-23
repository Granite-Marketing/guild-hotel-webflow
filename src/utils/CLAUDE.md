# Runtime modules (src/utils)

Module list, init order and DOM contracts: `docs/reference/runtime-modules.md`. Engine choice: `docs/adr/0001-lenis-default-scroll-engine.md`.

## GSAP modules
- Overlays (modal, nav, drawer) call `smoothScroll.stop()` on open and `start()` in the close animation's `onComplete`, never earlier (earlier jumps the page).
- Hide with `autoAlpha`, never `opacity: 0` (stays clickable). Show and hide with classes, never inline `display`. Toggle only the non-default class.
- Scroll-aware theming: one ScrollTrigger per section, keep active ones in a `Set`, evaluate once in a debounced `requestAnimationFrame`. A class toggle per callback flashes.
- Responsive animation: keyed `gsap.matchMedia()`; a one-shot `matches` guard never tears down.
- SplitText: `overflow: hidden` on `self.lines`, never `mask: 'lines'` (wraps short phrases). Option is `type` with plural values; keep `autoSplit`. Checked by `tests/factory/gsap-module-rules.test.mjs`.
- Site footer is `.section_footer-links`, never the `footer` tag or `.footer` (the live footer has no `.footer` class; pop-ups and CTA wrappers use the tag); why: the header colour reads the footer; fix: select by `.section_footer-links` (#748).
- A clone shown over the page (recoloured header) snaps in and out; a fade exposes the original. Set its state before un-hiding.
- ScrollSmoother only: `normalizeScroll: { allowNestedScroll: true }`, plus the tap travel guard in `filterPanels.ts` (swipes open dropdowns otherwise).

## Scroll smoothness (Lenis moves the page on the main thread)
- Feed Lenis `document.timeline.currentTime`, never GSAP ticker time (uneven steps, page shakes at 60Hz).
- Nothing writes or styles `lenis-scrolling` or `lenis-smooth` on `<html>`. No `:has()` inside `:not()` or before a combinator in CSS live while scrolling. Iframes get `pointer-events: none` while scrolling (`lenisRootClass.ts`). Checked by `scroll-jitter.test.mjs`, `iframe-scroll.test.mjs`.
- No endless `requestAnimationFrame` loop that reads layout: wake on input, stop after a tail.
- `clearProps: 'transform'` after a zoom repaints the photo mid-scroll: set `will-change` at start, drop it when out of view.
- Never make one SplitText per block at init (60 to 80 blocks froze scroll for seconds): split near-screen text, the rest on approach or one per idle callback. Measure every word before building tweens.
- A font arriving after init (Google Maps adds Roboto) re-splits every block: block it, as `map.ts` does.
- Late images shift ScrollTrigger positions: `data-eager` on images above or in animated sections, `fetchpriority="high"` on the LCP image. CSS injected from the bundle cannot fix layout shift; reserve space with `aspect-ratio` in the Designer.
- Never call `ScrollTrigger.refresh()` mid-scroll; use `refresh(true)` layers (`scrollTriggerRefresh.ts`).

## Reveals and panels
- Drive reveals from the scrubbed timeline's time, not raw scroll progress. Give each snapped panel a dwell at least as long as its reveal, and a 0.1s settle before `play()`.
- "Too fast" or "too sensitive" on a scrub: make it a timed timeline (`toggleActions: 'play none none reverse'`), do not retune the scrub.
- Stacked text panels never tween `autoAlpha` together (ghosted doubles): mask the outgoing out, swap, mask the incoming in, `progress(1).kill()` the old timeline first. Crossfade media by fading the incoming over an opaque outgoing.
- Full-screen sizes on phones: `window.innerHeight` is stale while `ignoreMobileResize` is on. Measure a `100vh` probe and cover the tallest candidate.
- Visual fixtures sit outside `tsc`, so a module option removed from `src/` stays silently accepted by the fixture and its spec keeps testing the old behaviour; why: #718 failed four tests for exactly this after 17 Nov dropped `dockFromLoad`; fix: when removing or renaming a module option, grep `tests/visual/fixtures/` for it and share live constants through an exported value (#718)
- `packRows` in `galleryCanvas.ts` must keep every row inside the overview width, including the lone-photo tidy-up; why: #666 let rows run past twice the window so zoom-out no longer showed the whole board, and a rebalance can break it again; fix: pass `maxWidth` into every merge or borrow check and keep `tests/factory/gallery-canvas-pack-rows.test.mjs` green (#661)
- `anchorScrollOptions` in `lenisGsap.ts` is shared by every anchor-style jump, so changing its duration cap also changes subnav tab jumps (0.5s to 0.8s in #843); why: the E3 fix capped it at 0.8s and the review found subnav moved with it; fix: before touching the shared cap run `pnpm where-used` on `lenisGsap` and keep `tests/visual/anchor-arrival.spec.ts` plus the subnav tests green (#830)
