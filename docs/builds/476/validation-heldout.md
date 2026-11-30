head: d0a66cd385b6e3fd4a11f3d3dc135daaa1875950
verdict: pass
attempt: 3

Known-red on base 00fd9c7: none (158/158 factory, build:check ok on HEAD). No `jobs` validate command in the manifest, so on-page behaviour is checked at source and pure-function level (16/16 held-out (re-run on current HEAD; the only commit since attempt 2 touches docs only) tests pass).

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| N1 venue rows advance 3s <768, touch pauses | 3s interval, tabs commit next index, mobile query, pointer events | pass | |
| N2 newsletter fade once (taste) | no diff touches newsletter or footer | unverifiable | No code change in the diff; needs timed frames on staging |
| N3 image carousel 3s, pause on swipe | slider autoAdvance wraps with cleanup | pass | |
| N16 caption number rises with caption | caption-index selector joins line words | pass | |
| N13 script g descender | HIDDEN/SHOWN bottom inset -60% | pass | |
| N22 venue pop-up carousel 3s | autoplay 3000, disableOnInteraction false, tied to is-open | pass | |
| N25 sticky back bar on art pop-ups at 390 | sticky rule in max-width 767 on is-art-piece | pass | |
| N28 back arrow centred | offsets 2px / 1px | pass | within-1px not measured |
| N36 Book a table back text | label lift -1.2px | pass | within-1px not measured |
| N29 art piece to artist in place | swapInPlace on open and close, stack kept, transitions off | pass | |
| N24 canvas fills visible height | 100svh then 100dvh at phone | pass | camera re-fit not exercised |
| N26 Filter by sub-nav motion (taste) | no diff touches the sub-nav animation | unverifiable | No code change; needs timed frame comparison |
| N31 hand pointer on gallery | cursor:pointer on item a and img | pass | |
| N33 hero order photo, nav, copy | constants 0.9/0.7/1.1, prehide CSS, delayed copy | pass | frame timing not measured |
| N37 smooth scroll jitter | lenis root class reduced to lenis/lenis-stopped and wired; :has([data-underline]) rule replaced by marker attribute | pass | frame steadiness not measured |
| N38 hexagon shapes 7px | buttonArt octagon 7,0 / 0,7 / 193,0 / 200,41; 7px at width 400; CSS mask rule | pass | hover animation visuals not exercised |
| N35 Book a table hover swap, keep last | restoresDefaultOnLeave true/false, venue dialog wired | pass | |
| new tests fail before the change | 6 new factory test files run on base 00fd9c7 | pass | all 6 exit 1 on old code; none vacuous |
