# Two-axis review, build 476, round 1 (head d0a66cd)

## Standards
Hard:
1. docs/reference/site-head/reveal-prehide.css:15 `html.w-mod-js:not(.reveal-ready):has(.hero-fullbleed-centered_figure) [data-nav="header"]` is a :has() before a descendant combinator, the exact shape this branch's own rule bans (docs/solutions/integration-issues/smooth-scroll-jitter-has-invalidation-2026-11-30.md, Rules). Live only before reveal-ready, but contradicts the N37 fix; use a marker class instead.
2. docs/reference/site-head/modal-bar-align.css:18 `top:-1.2px` (and the N28 `top:2px/1px` above) are measured sub-pixel nudges (designer-visible-css-embed-component.md rule 1: classes first). `.image-bg` scope may reach other dialogs.
3. gallery-canvas.css ~line 343 `100dvh` after `100svh`: the svh rule is for heroes, so arguably out of scope; judgement call.
Judgement:
4. heroImageScale.ts:59 and reveal-prehide.css:15 hold the nav at opacity 0 with no visibility:hidden, so it stays clickable/focusable while invisible (gsap-module-conventions rule 3 spirit: autoAlpha).
5. hoverImageSwap.ts prepareVenueSwap writes inline position/opacity/visibility on runtime clones (rule 5 prefers classes); limited impact as clones never appear in the Designer.
Clean: no em dashes; new helpers are called from existing Webflow.push modules; new solutions doc has frontmatter; swapInPlace uses autoAlpha and clearProps.

## Spec
(a) Missing or partial
- N2 (investigate, taste) and N26 (taste): no code and no committed closure record ("Each item closes as: proven (with what was checked), not done (with the reason), not reproduced, or differs"). review-response.md:13 says N26 sub-nav motion is "not capturable". Closure may live in untracked builder artefacts this reviewer may not read.
- N38 "and the sub-nav base": diff adds only the submit-input path; button-system.md says the sub-nav bars already clip to the same 7px chamfer in the Designer (consistent with "fix only what fails"), but no proof recorded.
- N24 /gallery: shared selector covers it; the "galleryCanvas re-fits the camera when only the height changes" claim rests on existing ResizeObserver code, not verified.
- N3 /dining/* and N16 every mosaic page: wiring is page-agnostic (attribute/selector driven); page presence not verified in code.
(b) Scope creep: none beyond what items need; prepareVenueSwap hard-codes #book-table markup; nav pre-hide affects every hero page (needed for N33).
(c) Looks wrong or risky
- N33: nav fade starts at 0.7s while the photo fade runs to 0.9s, so the order overlaps rather than strictly sequential (likely intended).
- N36 `.image-bg` scope; N31 pointer rule may override the canvas grab cursor over photos.
Delivery: button-system.css (N38 inputs) and gallery-canvas.css (N24, N31) are Designer-embed files, not bundled into dist/site.css; those items only show on staging after the embed is re-pasted. modal-bar-align, reveal-prehide, underline-hover, mobile-variant-overrides are bundled.

Summary: Standards 5 (2 hard worth fixing), Spec 4 partial/unrecorded; worst: N2/N26 have no committed closure evidence.
