head: b68d94af2bd8e31fbe9e3470f03111865c0a63c2
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| #707 GM1 390 hidden at top, docks bottom-centre after scroll, hero button stays in hero | Playwright on fixture: hidden at 0 and 300, shown at 1200, position fixed, centre within 3px, bottom gap under 80px, hero button inside section_hero | pass | |
| #707 GM1 390 tap opens booking menu | click docked button, #book has is-open and text "Stay, table, event, appointment" | pass | |
| #707 GM1 390 hides at CTA/footer, returns on scroll up | scroll to CTA: hidden; back up: shown; page end: hidden; back: shown | pass | |
| #707 GM1 1440 no sticky Book | shown false at 0, 900, 1500, 2500 | pass | |
| #707 GM1 (taste) scroll distance | taste item, not mechanically checkable; implementation uses first-section height | unverifiable | taste |
| #707 existing sticky CTA tests green; new test covers show/hide/desktop-absent | sticky-cta-m21 and new sticky-book spec pass; sticky-cta.spec has 4 failures that fail identically on base (known-red) | pass | |
| #707 no console errors on / | console and pageerror count on fixture is 0 (fixture only, not the live /) | pass | |
| #708 PR1 no flags: reads CMS, writes sheet, changes nothing | mocked CMS client issues only GET; no-token CLI says WEBFLOW_API_TOKEN is not set | pass | |
| #708 PR1 sentence verbatim, first naming Guild | reviewRowFor returns exact S1 which is a substring of the HTML | pass | |
| #708 PR1 already-a-sentence item not listed | selectEligibleItems returns only ['a'] | pass | |
| #708 PR1 blocked page retried via Zyte; no key lists item | one zyte call; reason matches "Zyte key is missing", empty proposal | pass | |
| #708 PR1 dead link listed with reason | 404 gives status dead, reason matches 404, empty proposal | pass | |
| #708 PR1 apply only approved; publish only with flag | updates ['b'] only, publish 0 without flag, 1 with flag | pass | |
| new tests fail before the change | press test and sticky-book spec run on base: press fails (module missing), all 8 sticky-book tests fail | pass | |
