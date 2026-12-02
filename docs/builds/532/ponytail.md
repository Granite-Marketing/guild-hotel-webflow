verdict: ship

What this change does: Round of site fixes (D1 to D9). Room amenity rows and newsletter fields fade in cleanly, the Arts filter menu stops flickering, hexagon buttons are drawn in whole device pixels, video heroes dissolve in without the photo showing, the three sliders auto-advance every 3s on desktop too (pausing on hover, touch or arrow click), and Arts and Gallery items can play a video.

Must fix: none found.

Should fix:
1. Newsletter fix hides a possible challenge box (`docs/reference/site-head/newsletter-turnstile.css`)
   - What this is: Any direct child `div` of the newsletter form is moved out of the layout to stop a 24px jump.
   - Problem: If Webflow or Turnstile ever adds another real `div` inside that form, it will be moved under the form too. Today that only holds the empty widget box.
   - If we skip it: Low risk now. Worth a look if the form markup changes.
2. Video hero waits on a promise with no error path (`src/utils/mediaVideo.ts`, `dissolveHeroVideo`)
   - What this is: The video fades in when `ready` resolves, or after 6s the photo comes back.
   - Problem: If `ready` rejects, nothing is logged. The 6s timer still saves the page, so the result is a 6s wait, not a broken page.
   - If we skip it: A blocked video costs about 6s of empty hero before the photo returns, and the nav waits up to 1.5s.
3. Gallery video lightbox has no browser proof in the diff (`src/utils/galleryLightbox.ts`)
   - What this is: Gallery items with `data-video-src` hand Webflow's lightbox ready-made `<video>` html.
   - Problem: Tests cover the item shape, but whether Webflow's lightbox actually plays it is only checked by the builder's own run. The spec asks for a fallback note if it does not play.
   - If we skip it: A gallery video could open an empty box on the live site.

Nice to have:
4. `redrawAllOnZoom` re-observes every button on every window resize (`src/utils/buttonHover.ts`). Fine at this page size; a debounce would calm it.

Lean: no lines worth cutting. Tests added for each feature; old phones-only tests were updated.
Verdict: Ship. Glance at 3 on the staging gallery before merge.
Not checked: live behaviour in a browser (frames, zoom); judged from the diff, init order (mediaVideo runs before heroImageScale, which the hero logic needs) and tests only.
