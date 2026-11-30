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
