head: 0412d1a220cba626e36d1580cb3987c96333cdb5
verdict: pass
attempt: 1
revalidated on final head after fix(review) commit: static 8 ok, held-out Playwright 3/3, check ok, build:check ok, factory 295 pass / 1 fail (known), 8 builder visual spec files 92 pass plus 2 scroll-enlarge-snap fails that pass on rerun (load flake, also flaky on base); room-caption spec fails 4/4 on base, hero-load-order fails on base

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| #855 V9 photo opacity 1 at first paint and throughout, scale 1.12 to 1 (390, 1440) | held-out Playwright h1: opacity before bundle = 1, 22 samples over 2.2s all 1, zoom 1.12 then 1; plus builder hero specs | pass | |
| #855 V9 nav fades after photo, heading after, same delays | builder hero-on-load spec (nav fade, 390 and 1440) green | pass | |
| #855 V9 video heroes with poster unchanged, failsafe still scales photo | prehide CSS keeps failsafe keyframe (static check); builder factory + hero-on-load failsafe cases green | pass | |
| #855 pinned test changes assert opacity 1 | hero-image-scale, hero-on-load, hero-load-order green on new code, fail on old | pass | |
| #855 runtime notes say photo no longer fades | grep V9 in runtime-modules.md | pass | |
| #855 check, build, test:factory | check ok, build:check ok, factory 295 pass / 1 fail (known area-notes size test) | pass | |
| #856 V6 clearance no longer adds 3.25rem while docked; toolbar and /history rule stay | static check: lift rule removed, toolbar and history rules present | pass | |
| #856 V6 room fixture 390 and 1440: caption hidden at full size, reveals after short scroll, clear of button | room-caption spec (4 cases) green, fail on old code | pass | |
| #856 V6 caption padding equals section padding | room-caption padding cases green | pass | |
| #856 V6 hexagon venue sections keep copy reveal | room-caption desktop venue case + scroll-enlarge-snap spec green on new code | pass | |
| #856 header records 23 Dec replaced 16 Dec lift | grep in floating-bar-clearance.css | pass | |
| #856 check/build/factory | as above | pass | |
| #857 V16 7-tab wide bar compact at 1440 and 991 | tab-dropdown V16 cases green, fail on old | pass | |
| #857 V16 bars <=800px keep row | same spec (795, 710, 691, 481 fixtures) green | pass | |
| #857 V16 resize switches without reload; <768 as today | resize case and existing phone cases green | pass | |
| #857 gallery canvas tag bar unchanged | tab-dropdown-canvas-open factory test in 295 passing | pass | |
| #857 spec gains wide-bar cases | diff adds 77 lines to tab-dropdown.spec.ts | pass | |
| #857 check/build/factory | as above | pass | |
| #858 V15 map tab active under bar, fade after map (390, 1440) | sticky-tabs neighborhood cases green, fail on old | pass | |
| #858 clicking map lands under nav | sticky-tabs click case green | pass | |
| #858 happenings/blog/press unchanged | sticky-tabs 3 cases at both widths green (also green on old: regression guards) | pass | |
| #858 test added | tests/visual/sticky-tabs.spec.ts new | pass | |
| #858 check/build/factory | as above | pass | |
| #859 V27 shuffled order, no run >3, lightbox follows, tabs filter (1440, 390) | gallery-canvas order cases green, fail on old | pass | |
| #859 V28 edges clear nav and bars at every zoom (1440, 991, 390) | gallery-canvas edges cases green, fail on old | pass | |
| #859 V29 four zoom steps, labels, dim at ends | zoom steps spec green; ZOOM_STEPS = [0.33, 0.5, 1, 1.6] | pass | |
| #859 pinned zoom steps test moved to four, rest green | gallery-canvas spec all green | pass | |
| #859 check/build/factory | as above | pass | |
| #860 V21 hover shows own photo at 1440; no data-hover-image-src | held-out h1: each of the items shows its own src, all distinct; frame count 1 | pass | |
| #860 V21 390 no floating photo | held-out h1: frame visibility hidden at 390 | pass | |
| #860 V22 frame created without shared figure; old figure not shown | held-out h1: legacy figure count 0, frame count 1; builder spec green | pass | |
| #860 reduced motion and touch as today | module early-returns on !canHover or reduced motion (diff read); not exercised in held-out | unverifiable | covered only by diff reading |
| #860 module header and notes describe contract | grep in hoverFollowImage.ts and runtime-modules.md | pass | |
| #860 check/build/factory | as above | pass | |
| new tests fail before the change | ran changed specs and fixtures on base: 33 failures incl. all V9, V6, V16, V15 map, V21/V22, V27/V28/V29 cases | pass | passing-on-old tests are regression guards (happenings/blog/press, phone tab cases); scroll-enlarge-snap and media-video failures on base came from swapping in the new fixtures dir, not from this build |
