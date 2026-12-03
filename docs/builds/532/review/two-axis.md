# Two-axis review, build 532, round 1 (base 42baec1, head adcbc67)

## Standards
No hard violations of CLAUDE.md or the GSAP and embed conventions. One hard documentation violation, four judgement calls.

Hard: `docs/reference/runtime-modules.md` is stale. mediaTabs (~L1297-1300) still says "Below 768px the rows step through... Desktop is unchanged" while code auto-advances at every width with a hover pause; autoAdvance `hoverElement` not documented; offersSliderSplit (L1409+) has no auto-play note; heroImageScale/mediaVideo sections say nothing about the D6 contract (`data-video-hero`, `hero-video-shown`, 1.5s nav wait, 6s give-up), and "photo dissolves, then nav" is now wrong for video heroes. button-system.md was updated for D5.

Judgement calls:
2. gsap-module-conventions rule 3 (autoAlpha not opacity): heroImageScale.ts nav.style.opacity='0' up to 1.5s, nav clickable while invisible; mediaVideo.ts video opacity. WAAPI not GSAP, so arguably out of scope.
3. Rule 5 (classes not inline styles): inline style.opacity for nav hold and video hide; photo hide already uses an attribute-keyed CSS rule. Weak (not display).
4. designer-visible-css-embed: tabDropdown.ts STYLES adds layout rule; scoped to live-only canvas, follows file pattern; acceptable.
5. newsletter-turnstile.css position:relative on a Designer class via runtime site.css; harmless.

Checked OK: module pattern and init order (mediaVideo L143 before heroImageScale L189), naming, no window helpers, tests carry MUTATION notes, no em dashes.

## Spec
(a) Missing or partial
- D8 "pausing on touch or arrow click": bindAutoAdvance on `slider` only listens for pointer events; keyboard activation of an arrow does not pause; mouse click restarts a full interval (acceptable reading). No arrow test.
- D8 "every page that uses it": generic on `[data-offers-slider]`; no per-page evidence in the diff.
- D7 "in its pop-up" on /arts: nothing targets the pop-up; works only if the Designer puts `data-video-src` on the modal image frame.
- D7 gallery lightbox handles only `kind === 'file'`; YouTube/Vimeo fall back to the photo (allowed if reported).
- D5 variant list and pages checked belong to the report, not code.
(b) Not asked for
- tabDropdown `[data-gallery-canvas]` rule also applies to /gallery, the reference menu ("matching the Gallery filter menu"); could change the Gallery menu.
- buttonHover global window resize listener re-observes all buttons.
- 1.5s nav hold and 6s give-up that removes the video.
(c) Possibly wrong
- offersSliderSplit.ts:211 `swiper.slideTo(swiper.activeIndex + 1)` on loop:true; slideNext() is the safe call (runs loopFix). Verify.
- D6 ordering looks safe; give-up path pops the photo in with no fade.
- D2 selector matches /arts section per webflow-ids; filter bar inside it unconfirmed.
- D9 `> div` absolute rule broader than the Turnstile widget.
- D1 assumes dividers sit on each li.

Summary: Standards 1 hard + 4 judgement; Spec 5 partial/unproven, 3 unrequested, 5 risks. Worst: Offers auto-play may stall on a loop Swiper (unverified), and stale runtime-modules.md.
