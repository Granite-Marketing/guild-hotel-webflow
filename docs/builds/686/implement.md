status: complete

- #687 (F6, F7): src/utils/emailLinks.ts rewritten (outreach links with page subject on every page, hidden Page URL and UTM fields on the three kept forms, first-name thanks); commit 52b1048 (built directly on the integration branch); tests added: tests/factory/email-links.test.mjs (14 tests).

Red runs: the new test file failed before the module existed (1 file-level failure, missing exports). Mutation runs, each seen red then restored: isKeptForm returning true (test 7 red), ignoring stored UTMs (test 8 red), dropping the ".domain" part of the address pattern (test 6 red).

Staging check (build bundle swapped in for the live one, headless, 390 and 1440): /contact, /press, /guidelines, /legal-corporate/legal show only outreach@oramhotels.com, every address is a mailto with the page subject; Press, Contact and Photoshoot forms carry Page URL and UTMs from the /press landing; the legal form and the newsletter get no hidden fields; thanks text reads "Thanks, Ana. ..." and "Thanks. ..."; newsletter success text unchanged; no overflow.

Checks: node scripts/build-preflight.mjs packages && pnpm check green; pnpm test:factory 232 pass. No eslint config or prettier binary in the repo; lines kept to the .prettierrc style by hand.

Assumptions: docs/builds/686/ASSUMPTIONS.md rows 1 to 4.
