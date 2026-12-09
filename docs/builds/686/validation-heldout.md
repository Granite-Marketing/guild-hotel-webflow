head: ccda53edbe21cf06833460a83ddc1545cb9bc70c
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| F6 every address on /contact /press /guidelines /legal-corporate/legal is a mailto outreach link with page subject (390 wide, plain text included) | 1-dom (Playwright, bundled module): 4 links per page, exact hrefs, text | pass | |
| F6 existing and other-address mailto links rewritten with subject | 1-dom: both rewritten, 4 identical hrefs per page | pass | |
| F7 kept forms get Page URL + utm hidden fields, UTMs carried across pages, empty when none | 1-dom: hidden field values on /contact, carried to /press, empty on fresh visit | pass | |
| F7 success text with and without first name | 1-dom: "Thanks, Ada. ..." and "Thanks. ..." | pass | |
| F7 newsletter form: no hidden fields, text unchanged | 1-dom: 0 hidden inputs on Newsletter and Email Form; text unchanged | pass | |
| Module tests beside factory tests; existing tests and typecheck green | test:factory 233 pass 0 fail; tsc clean | pass | |
| new tests fail before the change | email-links.test.mjs on base commit: not ok | pass | |
