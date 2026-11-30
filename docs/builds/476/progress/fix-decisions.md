## Round 1
- Fix both visual P1s in the capture spec only, no source change; alternatives: touch UI code; why: both findings ask for different captures, the code is unchanged by them; landed: docs/builds/476/visual/spec.json
- Push back on "not this branch's bundle"; alternatives: accept; why: capture.json `replaced` lists both jsDelivr assets swapped for .build-check; landed: docs/builds/476/review-response.md
- Use /dining `.button.is-chamfer.is-wide` as the wide-bar N38 target; alternatives: `.tab-pills-intro_tabs` (not on /dining); why: only wide chamfer element on /dining staging HTML; landed: spec.json
