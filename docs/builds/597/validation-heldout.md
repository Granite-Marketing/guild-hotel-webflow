head: 958686f29ac0bcb714fd3cdc0c021c9c969382ee
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| C4 smooth wheel-scroll over widget at 1440 and 390 | Live staging run needs proxied OpenTable plus the branch bundle; not rerun by the validator. The committed evidence shows 0 jumps, max step 15px/14px, all 92 of 92 wheels reached the page (old: 78, 5-6 jumps) | unverifiable | Not independently re-run; relies on docs/builds/597/c4-iframe-scroll-evidence.md |
| C4 widget clickable once scrolling stops | Held-out check: 'native' with velocity 0 leaves iframe value restored; repo test 4 passes; evidence shows elementFromPointIsIframe true, inline value empty | pass | |
| C4 covers late-added iframes and any page | Held-out: late iframe pushed after init gets 'none' then ''; 5 iframes all 'none' (5 of 5); default finder calls querySelectorAll('iframe') exactly once | pass | |
| C4 shared-module test: pause and restore; existing jitter tests green | Held-out pause/restore (['none','none'] then ['','auto']) pass 4 of 4; pnpm run test:factory 209 pass, 0 fail | pass | |
| C4 docs/solutions note | iframe-scroll-jitter-lenis-2026-12-08.md exists with cause and the line 'New embeds need nothing extra' | pass | |
| new tests fail before the change | tests/factory/iframe-scroll.test.mjs on base commit: 4 of 4 fail | pass | |
