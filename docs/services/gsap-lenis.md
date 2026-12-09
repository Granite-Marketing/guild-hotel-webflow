Match: gsap, scrolltrigger, lenis, scrollsmoother, splittext, smooth-content, normalizescroll
# GSAP, Lenis and ScrollSmoother

Lenis is the default engine; ScrollSmoother is an opt-in swap (`docs/reference/runtime-modules.md`).

## GSAP
- Scrubbed timelines: never let two tweens share a property on one target. A `fromTo` with `immediateRender: false` records the pre-state on first render, and reversing below its start restores that (for `clipPath` it was `none`, so a masked layer showed unmasked). Split by property, `gsap.set` the rest state first, use `immediateRender: true` on the tween that owns the visual state, keep `invalidateOnRefresh: true`. Test reversals (scroll 0.5, 0.32, 0.38), not one forward pass.
- `yPercent` does nothing when the rest position comes from Designer Move (CSS `translate`): GSAP writes `transform` and the two compose or GSAP stores pixels. Put the rest state on `transform` in Custom properties with `translate: none`, `gsap.set(el, { y: 0, yPercent: 115 })`, `invalidateOnRefresh: true`, and wrap the setup in `gsap.matchMedia` so inline styles clear on resize.

## Lenis
- Webflow sets `html { height: 100% }` and we do not load Lenis CSS, so the default `content: document.documentElement` goes stale as lazy images, pin spacers and CMS content grow: wheel scroll stops short of the footer. Create Lenis with `content: document.body` and call `lenis.resize()` from ScrollTrigger's `refresh` event, never from a scroll handler. Do not add `.lenis-stopped { overflow: clip }`.
- A dialog with its own Lenis (wrapper = content = a fixed dialog) never resizes: observe its children with a `ResizeObserver` calling `resize()`, and make its lazy images eager before `is-open`.
- Stop Lenis (`lenis.stop()`) on modal open and start on close; `data-lenis-prevent` on the dialog lets wheel and touch bypass it. Do not also lock the body.

## Webflow.js anchors
- Webflow.js scrolls same-page `href="#id"` links itself (clear of the fixed nav, pushing the hash) from a document click handler registered before ours, after our scroll ends. `preventDefault()` does not stop it; it lands one nav height off. Stop propagation on the element, or in a capture-phase document listener that does the whole job. Or use `href="#"` plus a data attribute (modal triggers).
- Diagnose by logging `scrollY` per frame: a correct landing then a late jump of the nav height, and the hash in the URL, means two scrollers ran.

## ScrollSmoother (only when opted in)
- It puts `transform` on `#smooth-content`, which becomes the containing block for `position: fixed` descendants. Dialogs and fixed overlays must sit outside it, as siblings inside `page-wrapper`; never reparent at runtime. CSS `position: sticky` and fixed also misbehave inside: use `[data-pin]` (`docs/reference/scroll-pin.md`).
- Pause the smoother on modal open. Never combine `smoother.paused(true)` with `body.style.top = -scrollY` or a `position: fixed` body class: under `normalizeScroll` `scrollY` is the smoother's value and the offset double-shifts.
- Defer focus until the open transition ends (computed `transitionDuration` + delay + 50ms), then `focus({ preventScroll: true })`; focusing mid-slide makes the page jump to the trigger.
- Inside its fixed wrapper `offsetParent` is `null`: test visibility with `getClientRects().length`.
