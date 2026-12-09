head: ccda53edbe21cf06833460a83ddc1545cb9bc70c
round: 2

## Actionable findings
- P2 #1 /press phone+desktop press-phone.png, press-desktop.png: the page is very long (54157px at 1440, 32996px at 390) and no email address is legible in the shot; capture.json says the mailto selector is "not reachable by keyboard", so a press address link is not shown. The Done-when names the press address; the page HTML only carries one hidden-looking mailto (subject Guild Contact Email). fix: confirm the press page shows an address as text or link and that it gets the Press subject; add a wait or a focus selector for it.
- P2 #2 all routes: capture used the deployed Webflow site with this branch's bundle swapped in, so link hrefs, subject, hidden fields (Page URL, UTMs) and the "Thanks, [First name]" text are not visible in a still. /contact shows all three addresses as outreach@oramhotels.com links. fix: rely on the module tests for href and form behaviour.
- P3 #3 /contact desktop contact-desktop.png: map area is a grey broken-image placeholder (maps host blocked by capture, not this diff). fix: none.

## Not captured
- none

## Kept local
- none

## References
- F6 f4-contact-page-emails.webp vs contact-desktop.png, contact-desktop-focus-1.png, contact-phone.png: match (info@, sales@, billing@ now all read outreach@oramhotels.com, underlined, first one keyboard-focused with a visible cursor ring)
- F7 f5-email-how-every-form-works.png vs contact-desktop.png, contact-phone.png: judged by newer words: Done-when F7 lines (sketch is words only; hidden fields and success text are not visible in a still, finding #2)

## Verdict
- contact-phone.png: fine
- contact-phone-focus-1.png: fine
- contact-desktop.png: fine (P3 map placeholder)
- contact-desktop-focus-1.png: fine
- press-phone.png: see finding #1
- press-desktop.png: see finding #1
- guidelines-phone.png: fine
- guidelines-phone-focus-1.png: fine
- guidelines-desktop.png: fine (address in process text is an underlined outreach link)
- guidelines-desktop-focus-1.png: fine
- legal-corporate-legal-phone.png: fine
- legal-corporate-legal-phone-focus-1.png: fine
- legal-corporate-legal-desktop.png: fine
- legal-corporate-legal-desktop-focus-1.png: fine
- No overflow (0px) and no console errors on any route.

ready
