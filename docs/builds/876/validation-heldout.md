head: 7be039d8413675720c94a8462a6de077f3248dd7
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| V37 module coverage (p, h1-h6, .orphan-free, [orphan-free]; skips child elements and [ignore-orphan]; text nodes not innerHTML; second run no-op; one word untouched) | heldout 1-orphans.mjs in real Chromium, 18 positive assertions | pass | |
| V37 runs before line-mask, SplitText, opticalAlign; line-masked heading reveals line by line | heldout 2-entry-order.sh (one call, line 110, before opticalAlign, scrollReveal, scriptReveal, offersSliderSplit); repo spec remove-orphans.spec.ts line-masked case passed (6 of 6) | pass | |
| V37 early return, one entry call | 1-orphans.mjs no-match page unchanged; entry call count = 1 | pass | |
| V37 live /rooms, /offers, Zuma, Garden Terrace at 1440 and 390 | needs a released bundle on the live site | unverifiable | Not observable before release |
| new tests fail before the change | factory test and visual fixture import src/utils/removeOrphans.ts, absent on base | pass | |

Also: pnpm check clean, build:check built. pnpm test:factory has 1 failure, the known "area notes and service notes are at most 4,000 bytes" (pre-existing).
