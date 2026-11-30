# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | ⚠️ ACTION: paste the re-minified `gallery-canvas.css` into the "Gallery Canvas Styles" embed on /gallery and /arts in the Designer session (N24, N31); check: `curl -s https://the-guild-hotel-c34e71.webflow.io/gallery \| grep -c '100dvh'` prints 1 or more | This CSS ships as a Designer embed, not in the bundle, so staging shows the fix only after the embed is updated | Paste it in the same Designer session as this round's designer tickets? |
| 2 | ⚠️ ACTION: paste the re-minified `button-system.css` into the "Button Styles" embed inside Site Nav (N38 submit inputs); check: `curl -s https://the-guild-hotel-c34e71.webflow.io/meetings \| grep -c 'btn-art-mask'` prints 1 or more | Same: a Designer embed, not the bundle | Same session? |
| 3 | Hero load timing: photo dissolves over 0.9s, nav fades in at 0.7s over 0.5s, heading and text start at 1.1s (N33). The photo is now hidden until the script runs (about 1s of dark first) | Spec gave the order, not the timings; the old "hero never fades" rule (M23) is overridden by N33, so two existing hero visual tests were updated to expect the dissolve | Happy with these timings and the brief dark start? |
| 4 | Auto-advance is 3s, only while the carousel is on screen, restarts a full 3s after a swipe, and is off for visitors who ask for reduced motion (N1, N3, N22) | Spec gives 3s and pause on touch; the rest are product choices | OK? |
| 5 | Art piece to artist swap fades and lifts the artist in over 0.7s (N29) | No timing given | OK? |
| 6 | Book a table hover image uses each venue row's own photo, crossfading over 0.6s, and keeps the last venue after the pop-up closes and reopens (N35) | Reuses existing markup, no CMS field needed | Want a separate larger photo per venue instead? |
| 7 | Script headings' reveal clip now leaves more room below the text, site-wide (N13) | The descender of the g was clipped by about 1px; widening the bottom only affects that edge | OK? |
