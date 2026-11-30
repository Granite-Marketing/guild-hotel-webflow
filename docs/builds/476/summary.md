## ⚠️ Action required before merge

- Paste the re-minified Gallery Canvas CSS into the "Gallery Canvas Styles" embed on /gallery and /arts in the Designer (N24, N31). Check: \`curl -s https://the-guild-hotel-c34e71.webflow.io/gallery | grep -c '100dvh'\` prints 1 or more.
- Paste the re-minified Button Styles CSS into the "Button Styles" embed inside Site Nav (N38 submit buttons). Check: \`curl -s https://the-guild-hotel-c34e71.webflow.io/meetings | grep -c 'btn-art-mask'\` prints 1 or more.

## Summary

**What was built:** Omar's 28 Nov feedback: auto-advancing carousels and venue rows on phones, caption numbers and script-heading descenders, pop-up fixes (pinned back bar, centred labels, art to artist swap), Arts/Gallery canvas height, filter and cursor fixes, hero load order, smooth-scroll jitter fix, new hexagon button shapes, and Book a table hover photos.

## Go through with Stephen before merge

1. Hero load timing (photo 0.9s, nav at 0.7s, text at 1.1s, brief dark start): happy with it?
2. Carousels advance every 3s only while on screen, restart 3s after a swipe, off for reduced motion: OK?
3. Art to artist swap fades over 0.7s: OK?
4. Book a table hover uses each venue row's own photo (0.6s crossfade): want a separate larger photo per venue instead?
5. Script heading reveal now leaves more room below, site-wide: OK?
6. N2 (newsletter fade) and N26 (Filter by motion) are unverifiable here: no code change, need timed frames on staging. Confirm by eye.

## Known residuals

Ten review findings (P2 and P3, mainly eager Book a table image loading, no test for the art/artist swap, a :has() nav rule, and N2/N26 closure) are staged in [#495](https://github.com/Granite-Marketing/guild-hotel-webflow/issues/495) for your decision.

## Follow-ups filed

[#495](https://github.com/Granite-Marketing/guild-hotel-webflow/issues/495)

## Visual review

Visual capture: 8 of 8 pages captured, visual round 1 of 2. Verdict: fix-first.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | P2 | `home-phone.png` (local) |
| `/` | 1440 | P2 | `home-desktop.png` (local) |
| `/dining` | 390 | P1 | `dining-phone.png` (local) |
| `/dining` | 1440 | P1 | `dining-desktop.png` (local) |
| `/history` | 390 | ok | `history-phone.png` (local) |
| `/history` | 1440 | ok | `history-desktop.png` (local) |
| `/meetings` | 390 | ok | `meetings-phone.png` (local) |
| `/meetings` | 1440 | ok | `meetings-desktop.png` (local) |
| `/neighborhood` | 390 | P2 | `neighborhood-phone.png` (local) |
| `/neighborhood` | 1440 | P2 | `neighborhood-desktop.png` (local) |
| `/rooms` | 390 | P2 | `rooms-phone.png` (local) |
| `/rooms` | 1440 | ok | `rooms-desktop.png` (local) |
| `/arts` | 390 | ok | `arts-phone.png` (local) |
| `/arts` | 1440 | ok | `arts-desktop.png` (local) |
| `/gallery` | 390 | ok | `gallery-phone.png` (local) |
| `/gallery` | 1440 | ok | `gallery-desktop.png` (local) |

**Findings:** P1 #482 /meetings,/,/dining desktop+phone meetings-desktop.png:- N38 chamfer shape could not be compared to the targets: capture is a single full-page shot downscaled to about 200-570px wide and my shell was blocked from cropping the capture folder, so the 7px button and sub-nav corners are not resolvable; the three targets and the bug image have no usable pair. fix: add `frames`/focus-style crops (clip around "Submit your request", the home filled CTA and the /dining sub-nav) to spec.json and capture again.; P1 all routes both viewports: capture base is the live staging site (https://the-guild-hotel-c34e71.webflow.io), so it shows the published bundle, not this branch's build; no Done-when line (N1, N3, N13, N16, N22, N25 to N29, N33, N35, N37) can be credited from these stills. fix: capture with the branch bundle swapped in, or against a preview that loads `dist/index.js` from this branch, and add `frames` with `measure` selectors for motion items.; P2 #478 /, /dining, /rooms, /neighborhood desktop+phone home-desktop.png:- the script heading "The Neighborhood" is cut to "The Neigh" and "A room for eve" / "First Sips, Small Bites, as" are cut mid-word in the stills; probably a mid-reveal frame, but it is exactly N13's symptom and is unproven either way. fix: frame capture of the heading at 0/400/1000/2000 ms and at the end state, checking the g descender.; P2 /dining, /rooms phone dining-phone.png:- the last FAQ row and the footer newsletter script ("Be", "Si") look clipped or mid-animation at the bottom of the phone stills; likely mid-reveal, relates to N2. fix: timed frames of the footer newsletter at 390.

**Not captured:** Pop-ups (/meetings venue, /arts artwork and artist, Book a table), /dining/* subpages, /legal-corporate/*, /rooms/*: not in spec; stills cannot open pop-ups and no seeded interaction exists. Not judged.; Auto-advance, hover, smooth-scroll, sub-nav motion (N1, N3, N22, N26, N31, N35, N37): motion, no frames taken. Not judged.

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-1` of this build.

## How it was validated

Held-out: 16 of 18 Done-when lines pass, 2 unverifiable, 0 fail. The repo's 158 factory tests and the build check pass; 6 new tests fail on the old code.

## Post-deploy monitoring

After the embeds are pasted, check on staging: hero load order, Book a table hover, and /arts and /gallery canvas height on a phone.

Closes #476
Closes #477
Closes #478
Closes #479
Closes #480
Closes #481
Closes #482
Closes #483

🤖 Generated with [Claude Code](https://claude.com/claude-code)
