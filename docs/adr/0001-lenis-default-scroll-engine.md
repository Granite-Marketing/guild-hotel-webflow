# 0001 Lenis is the default scroll engine, ScrollSmoother is opt-in

## Status

Accepted. Still true in `src/utils/smoothScroll.ts`, which exports the Lenis engine from `src/utils/lenisGsap.ts`.

## Context

Lenis moves the page on its own and keeps its own cache of scroll height and position, while ScrollTrigger keeps a second cache of trigger positions and pin spacers. Whenever the document changes shape (pin spacers inserted, lazy images, font swaps, CMS hydration) the two disagree for a while. On a pin-heavy starter project this showed up as stuck pins, premature animations on iOS and, with a bare `ScrollTrigger.refresh()` during momentum, a full scroll lock.

GSAP ScrollSmoother shares ScrollTrigger's own scroll model, so that drift cannot happen. It has a structural cost: it wraps the page in `#smooth-wrapper` and `#smooth-content` and applies a `transform` to the content, so every `position: fixed` or `position: sticky` element inside it (nav, modals, the Webflow badge) stops being viewport-relative. Using it means restructuring each Designer page, keeping overlays outside `#smooth-content`, and skipping it on touch devices because `normalizeScroll` made iOS scrolling choppy.

## Decision

Lenis stays the default engine. Every module reaches the engine only through the `smoothScroll` facade, so a project that needs ScrollSmoother changes one export line and follows the swap checklist in `docs/reference/runtime-modules.md`. Native scroll is the right choice when the brief does not ask for smoothed inertia.

Lenis drift is handled in code instead of by changing engine: the engine-neutral refresh layers (`refresh(true)` on ResizeObserver, `load`, per-image load and bfcache `pageshow`), `lenis.resize()` after refresh with `content: document.body`, never combining Lenis with `normalizeScroll`, Lenis frame time from `document.timeline.currentTime`, and a quiet `<html>` class.

## Consequences

- Pinned sections need function-based `end` values and `invalidateOnRefresh`, and late images need `data-eager`, because Lenis can still hold a stale limit.
- A project with many pins and no use for fixed or sticky elements inside the content can pick ScrollSmoother and drop most of those workarounds. Its extra work is the Designer restructure, `[data-pin]` in place of CSS fixed or sticky, a touch fallback (`ScrollTrigger.isTouch === 1` skips creation) and observing `#smooth-content` instead of `body`.
- If the same fixed or sticky elements are needed under ScrollSmoother on several components, a `[data-stick-viewport]` utility that reparents them into `#smooth-wrapper` was sketched but not built; restructuring the Designer template is the alternative.
- Rules for working inside either engine: `src/utils/CLAUDE.md`.

Source: the lesson scrollsmoother-vs-lenis-cache-divergence.md (removed in the December 2026 clean-up, kept in git history)
