# Two-axis review, round 1 (two Sonnet readers, source reading only; lightly condensed)

## Standards
No hard violations. Three judgement calls:
1. `src/utils/footerFloatingButtons.ts:39` hides with a Web Animation, not `autoAlpha` (`src/utils/CLAUDE.md`: "Hide with `autoAlpha`, never `opacity: 0` (stays clickable)"). It also sets `visibility: hidden` and `inert`, so the rule's concern is covered, and the reason is documented. Acceptable.
2. `src/utils/navTheme.ts:47` `DARK_COLOR` now holds army green; comments explain that "dark" names the nav variant. Rename optional.
3. `src/utils/galleryCanvas.ts` hint block repeats what `gallery-canvas.css` does. No rule forbids it; likely a fallback until the CSS is pasted.
Not run: tests, tsc, any check of the Webflow embed.

## Spec
(a) Missing or partial: none. (b) Scope creep: none. (c) Looks wrong: nothing confirmed.
One unverified risk: `src/utils/footerFloatingButtons.ts:55-57` watches direct children only, so a button drawn inside a wrapper in a service's shadow root would be missed when settings close, or on a late load, at the footer.
Every Done-when line judged met from source; SW-01 on /meetings left to a live check.

Summary: Standards 0 hard, 3 judgement calls; Spec 0 findings, 1 risk. Worst: that risk, which the lead then checked on staging and did not find (see review.md, Spec).
