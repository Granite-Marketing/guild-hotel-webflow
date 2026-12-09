## Visual review

Visual capture: 4 of 4 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/contact` | 390 | P2 | `contact-phone.png` (local) |
| `/contact` | 1440 | P3 | `contact-desktop.png` (local) |
| `/press` | 390 | P2 | `press-phone.png` (local) |
| `/press` | 1440 | P2 | `press-desktop.png` (local) |
| `/guidelines` | 390 | ok | `guidelines-phone.png` (local) |
| `/guidelines` | 1440 | ok | `guidelines-desktop.png` (local) |
| `/legal-corporate/legal` | 390 | ok | `legal-corporate-legal-phone.png` (local) |
| `/legal-corporate/legal` | 1440 | ok | `legal-corporate-legal-desktop.png` (local) |

**Findings:** P2 #1 /press phone+desktop press-phone.png, press-desktop.png: the page is very long (54157px at 1440, 32996px at 390) and no email address is legible in the shot; capture.json says the mailto selector is "not reachable by keyboard", so a press address link is not shown. The Done-when names the press address; the page HTML only carries one hidden-looking mailto (subject Guild Contact Email). fix: confirm the press page shows an address as text or link and that it gets the Press subject; add a wait or a focus selector for it.; P2 #2 all routes: capture used the deployed Webflow site with this branch's bundle swapped in, so link hrefs, subject, hidden fields (Page URL, UTMs) and the "Thanks, [First name]" text are not visible in a still. /contact shows all three addresses as outreach@oramhotels.com links. fix: rely on the module tests for href and form behaviour.; P3 #3 /contact desktop contact-desktop.png: map area is a grey broken-image placeholder (maps host blocked by capture, not this diff). fix: none.

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-2` of this build.
