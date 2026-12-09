# Fix, round 2

- Applied the one finding: an email address shown inside a link that goes somewhere other than email (for example a social link) is no longer relabelled as the outreach address, so what the link says matches where it goes.
- Addresses inside email links and plain-text addresses still become the outreach address with the page subject, as before.
- Added a test for the email-link check (web, relative, empty and "#" links stay untouched). Typecheck and all 233 factory tests pass.
- Nothing new for Stephen at merge. How often such links occur on the live site was not measured.
