# Review response: build 476, visual round 1

Both P1 findings were capture-configuration gaps, not code defects. No source file changed; the fix is the capture spec (`docs/builds/476/visual/spec.json`).

## Applied
- P1 N38 shapes unresolvable in downscaled full-page stills: added viewport frames (1440x900 and 390x844, native resolution, no downscale) scrolled to each target: the home filled hero CTA (`.hero-fullbleed-centered_button`), the /meetings "submit your request" input, and the /dining wide chamfer bar (`.button.is-chamfer.is-wide`), each with a `measure` probe for its box.
- P1 motion items need frames with measure selectors: added timed frames with probes for N33 hero order (/ and /history: photo, nav, heading opacity at 0 to 3000ms), N1 venue rows (`[data-media-tabs-tab].is-active` at 500/3500/6800ms), N3 image carousel on / and /dining/dining-zuma (swiper wrapper transform and active slide), N13 map-feature script heading (0/400/1000/2000/4000ms), N16 caption index vs caption (/meetings and /dining/dining-zuma), N2 footer newsletter (0 to 3000ms), N24 canvas controls in view on /arts and /gallery (`outsideViewportPx`).
- P2 N13 and P2 N2 (listed in the artefact, not in the gate feedback) are covered by the same frames at no extra cost.

## Pushed back
- P1 "capture base is the live staging site, so it shows the published bundle": not correct. The visual manifest swaps both jsDelivr assets for this branch's build (`.build-check/index.js`, `.build-check/site.css`); `capture.json` records `replaced` for `@v1.3.32/dist/index.js` and `site.css`. The stills already ran this branch's code; what was missing was frames, now added.
- One true limit the reviewer should know: the N38 submit-input rule and the N24/N31 canvas CSS live in Designer embeds (button-system.css, gallery-canvas.css), not in the swapped files, so the /meetings submit frame and the /arts and /gallery canvas frames show the published embed until ASSUMPTIONS rows 1 and 2 are done. The home CTA and /dining bar are anchor buttons whose 7px corners come from the bundle's inline svg, so those two frames do judge N38.
- Not capturable with this tool (no click or hover step in a spec): pop-ups (N22, N25, N28, N29, N35, N36), hover (N31), sub-nav open motion (N26), scroll steadiness (N37; evidence is `scripts/perf-scroll.mjs` and `tests/factory/scroll-jitter.test.mjs`). These stay "not judged" visually and rest on validation.
