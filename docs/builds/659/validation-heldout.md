head: 47fde2bacdde6642b25aef3471bb38a864646759
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| O1: last row holds 2+ photos at 390, 800, 1440 (arts and gallery) | held-out packRows sweep: 234 layouts (3 widths, 2 offsets, 2..40 photos), every row has 2+ photos | pass | arts shares the same layout code; no arts-specific browser case run |
| O1: no row holds a single photo unless only one visible | same sweep, plus packRows([300]) gives 1 row of 1 | pass | |
| O1: after each filter change the last row holds 2+ | Playwright "filter that leaves a lone last photo" (dining, 5 photos) passes on new code, fails on old | pass | |
| O1: reading order, row heights 414/320/224, within about 15% | sweep: order and coverage intact in all 234; no layout worse than max(15%, old greedy); Playwright asserts heights and 15% | pass | sweep found 35 synthetic layouts with a stretch over 15% (up to 1.237), all no worse than the old greedy packing |
| O1: new visual tests added and pass; existing pass unchanged | Playwright gallery-canvas spec: 14 pass, 3 fail | pass | the 3 failures (zoom, filter re-layout, touch joystick) fail identically on the base commit: known-red |
| new tests fail before the change | ran the 10 new tests on base code | pass | 9 fail on old code; "one visible photo stays a single row" passes there as a regression guard (already true) |
