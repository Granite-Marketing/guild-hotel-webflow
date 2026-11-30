head: 31665d77438ef30e7bc2b81370156f709fa885a9
round: 1

## Actionable findings
- P1 #482 /meetings,/,/dining desktop+phone meetings-desktop.png:- N38 chamfer shape could not be compared to the targets: capture is a single full-page shot downscaled to about 200-570px wide and my shell was blocked from cropping the capture folder, so the 7px button and sub-nav corners are not resolvable; the three targets and the bug image have no usable pair. fix: add `frames`/focus-style crops (clip around "Submit your request", the home filled CTA and the /dining sub-nav) to spec.json and capture again.
- P1 all routes both viewports: capture base is the live staging site (https://the-guild-hotel-c34e71.webflow.io), so it shows the published bundle, not this branch's build; no Done-when line (N1, N3, N13, N16, N22, N25 to N29, N33, N35, N37) can be credited from these stills. fix: capture with the branch bundle swapped in, or against a preview that loads `dist/index.js` from this branch, and add `frames` with `measure` selectors for motion items.
- P2 #478 /, /dining, /rooms, /neighborhood desktop+phone home-desktop.png:- the script heading "The Neighborhood" is cut to "The Neigh" and "A room for eve" / "First Sips, Small Bites, as" are cut mid-word in the stills; probably a mid-reveal frame, but it is exactly N13's symptom and is unproven either way. fix: frame capture of the heading at 0/400/1000/2000 ms and at the end state, checking the g descender.
- P2 /dining, /rooms phone dining-phone.png:- the last FAQ row and the footer newsletter script ("Be", "Si") look clipped or mid-animation at the bottom of the phone stills; likely mid-reveal, relates to N2. fix: timed frames of the footer newsletter at 390.

## Not captured
- Pop-ups (/meetings venue, /arts artwork and artist, Book a table), /dining/* subpages, /legal-corporate/*, /rooms/*: not in spec; stills cannot open pop-ups and no seeded interaction exists. Not judged.
- Auto-advance, hover, smooth-scroll, sub-nav motion (N1, N3, N22, N26, N31, N35, N37): motion, no frames taken. Not judged.

## Kept local
- none

## References
- N38 n38-omar-cta-hexagon-edges.webp vs meetings-desktop.png: differs (finding 1: no usable pair)
- N38 cta-outline.svg vs meetings-desktop.png, meetings-phone.png: differs (finding 1: no usable pair)
- N38 cta-fill.svg vs home-desktop.png, home-phone.png: differs (finding 1: no usable pair)
- N38 sub-nav-base.svg vs dining-desktop.png, dining-phone.png: differs (finding 1: no usable pair)

## Verdict
- home-desktop.png: no overflow, no console errors; hero, sections in order; not judged for Done-when items
- home-phone.png: fine at layout level, no overflow
- dining-desktop.png: layout fine; mid-reveal artefacts noted above
- dining-phone.png: layout fine; clipped footer script noted above
- meetings-desktop.png: fine at layout level
- meetings-phone.png: fine at layout level
- history-desktop.png: fine at layout level (large empty gap near bottom is lazy-loaded imagery in a full-page still)
- history-phone.png: fine at layout level
- neighborhood-desktop.png: fine at layout level
- neighborhood-phone.png: fine at layout level
- rooms-desktop.png: layout fine; "A room for eve" cut noted above
- rooms-phone.png: layout fine
- arts-desktop.png: fine at layout level; sticky pop-up items not judged
- arts-phone.png: fine at layout level; canvas height (N24) not judged
- gallery-desktop.png: fine at layout level
- gallery-phone.png: fine at layout level; canvas height not judged

fix-first
