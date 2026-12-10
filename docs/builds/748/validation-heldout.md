head: 381264d915194a738b53643289335124b5a5b66a
verdict: pass
attempt: 1

Known-red on base: none observed (typecheck, 291 factory tests pass on HEAD; base not separately failing).

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| #749 NV1 gap dark, cream only across photo | held-out Playwright fixture at 1440: clone rows [[0,90]] over gap; photo case clone starts at 0 | pass | |
| #749 NV1 /blog, /happenings, /wellness-events, /press | same gap fixture (live pages need staging; visual stage) | pass (fixture only) | |
| #749 NV1 /history and 390 unchanged | not mechanically checkable here; existing nav-theme specs green (30/30 incl. 390-agnostic cases) | unverifiable | live before/after needs staging |
| #749 new fixture fails before, passes after; dark page keeps cream | new nav-theme specs: 3 fail on base, dark-page-gap spec passes both (regression guard, already true) | pass | |
| #749 existing nav tests green | 30 passed in nav-theme, line-mask, focus-tilt specs; pnpm check clean | pass | |
| #750 LA1 underline width 0 before reveal, full after | held-out: width 0 before play, 100% after | pass | |
| #750 LA1 hover/resize/reduced motion/night | new specs pass at HEAD (hover, resize x3, reduced motion, night colour) | pass | |
| #750 LA1 pages /contact etc. | fixture-level only | pass (fixture only) | |
| #750 new masked-paragraph test fails on old code | 7 LA1 specs fail on base | pass | |
| #750 existing line mask tests green | line-mask-lazy-split existing specs pass | pass | |
| #751 PK1 Marriott offer link new tab; header Book now unchanged | held-out: offer link target=_blank rel noopener; reservation link and ordinary link target null | pass | |
| #751 new fixture test fails on old code | Marriott offer spec fails on base (toHaveAttribute) | pass | |
| #751 existing directions tests green | focus-tilt-directions specs pass | pass | |
| #752 RM1 WebKit captures saved, before/after | evidence webp files present and non-empty; notes list 10+ room pages | pass | |
| #752 RM1 Chromium 393 and 1440 button visible while pinned, hidden at footer | held-out Playwright on sticky-cta-enlarge fixture, both widths | pass | |
| #752 RM1 WebKit test fails before, passes after; default run unchanged | WebKit not installed on this machine (launch fails), cannot run; default run lists 0 webkit tests, config gated on WEBKIT | unverifiable | browserType.launch failed: no WebKit binary |
| #752 existing sticky button tests green | factory suite 291 pass, 0 fail | pass | |
| new tests fail before the change | ran changed spec files on base: 11 fail; passing ones are guards (dark-page gap, LA1 hover, reduced motion, night colour, PK1 other links) which describe behaviour already right | pass | |
