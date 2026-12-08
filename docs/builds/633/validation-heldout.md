head: ac90923ba4d87ff66f304998af2c2d0d1216c463
verdict: pass
attempt: 1

Known-red on base (55aef6d): rooms-quiz.spec.ts "clicking an option marks it pressed, shows step 2 and focuses its question" (focus assertion) fails there and on HEAD; not counted.

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| Q1 two guests/business/best value: Cozy King then Guild Double | held-out table check (named examples) plus repo Playwright Q1 at 390 and 1440 | pass | |
| Q1 3-4 guests/business/best value: Guild Double only, full width | held-out table check (exactly 1 pick) plus repo Playwright full-width test | pass | |
| Q1 all 100 combinations resolve to at least one known room | held-out check: 100 keys, each equals client JSON expectation | pass | |
| Q1 no CMS Nest wait, no closest/empty lines | repo Playwright (fails on old code, passes on HEAD) | pass | |
| Q2 accessible rooms never show | held-out: none of 4 accessible slugs in any of 100 results; repo Playwright | pass | |
| Q5 3-4/couples/street view: "2x Rooms" on City Level Loft, none on Loft Suite | held-out box values plus repo Playwright | pass | |
| Q5 5+/family/courtyard: "3x Rooms" | held-out named example plus repo Playwright | pass | |
| Q6 5+ line only for 5+ | repo Playwright (not held-out; DOM only) | pass | |
| Q7 below ground + high-floor Cozy King: "High floor" | held-out 100-combo expectation plus repo Playwright | pass | |
| Q7 Two Cozy Kings 2x, plus both cards, Room block/Two or more add none | held-out 100-combo expectation plus repo Playwright | pass | |
| Back to the quiz clears answers, boxes, 5+ line | repo Playwright AE3 | pass | |
| Existing tests updated; typecheck and rest green | pnpm check clean; rooms-quiz specs 125 pass, 1 known-red | pass | |
| new tests fail before the change | new spec on old code: 16 fail (incl. table spec, import missing); 7 pass | pass | the 7 that pass are step/back/pressed navigation guards, already true before |
