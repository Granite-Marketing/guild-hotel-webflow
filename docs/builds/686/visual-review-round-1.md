head: 52b1048eec12ccff797572765e1a8906f4e6ced6
round: 1

## Actionable findings
- P1 #1 /press phone+desktop press-phone.png, press-desktop.png: no email address is visible and no mailto link is keyboard-reachable ("not reachable by keyboard" in capture.json), but the Done-when says the press address, plain text today, becomes an outreach@oramhotels.com link. fix: confirm the press address exists on the page and is turned into a mailto link with the page subject; the capture did not show it.
- P2 #2 all routes: capture ran against the deployed Webflow site (base the-guild-hotel-c34e71.webflow.io), not a build of this branch, so the diff in src/utils/emailLinks.ts is not what was screenshotted. Link hrefs, the subject, hidden fields (page URL, UTMs) and the "Thanks, [First name]" text cannot be seen in a still; /contact, /guidelines and /legal-corporate/legal show outreach@oramhotels.com as underlined text, which is as far as the screenshots go. fix: verify hrefs and form behaviour with the module tests or on a deployed build.
- P3 #3 /contact desktop contact-desktop.png: map area is a grey broken-image placeholder (likely the live site, not this diff). fix: none for this build.

## Not captured
- none

## Kept local
- none

## References
- F6 f4-contact-page-emails.webp vs contact-desktop.png, contact-desktop-focus-1.png: match (the three addresses all read outreach@oramhotels.com and the first is a focusable link; the href subject is not visible, see finding #2)
- F7 f5-email-how-every-form-works.png vs contact-desktop.png, contact-phone.png: judged by newer words: Done-when F7 lines (sketch is words only; hidden fields and success text are not visible in a still, finding #2)

## Verdict
fix-first

- contact-phone.png: fine, no overflow
- contact-desktop.png: fine, see #3
- contact-phone-focus-1.png: fine, focus ring on the email link
- contact-desktop-focus-1.png: fine, focus ring on the email link
- press-phone.png: see #1
- press-desktop.png: see #1
- guidelines-phone.png: fine
- guidelines-desktop.png: fine
- guidelines-phone-focus-1.png: fine, focus ring on the email link
- guidelines-desktop-focus-1.png: fine, focus ring on the email link
- legal-corporate-legal-phone.png: fine, no overflow
- legal-corporate-legal-desktop.png: fine
- legal-corporate-legal-phone-focus-1.png: fine, focus ring on the email link
- legal-corporate-legal-desktop-focus-1.png: fine, focus ring on the email link
