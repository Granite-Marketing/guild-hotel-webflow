# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | D1: the numbered room rows are a Webflow rich-text list, so they fade in through a code selector on the existing list class, not a Designer attribute. | Rich-text children cannot carry an attribute in the Designer. | Is a code-side selector fine here? |
| 2 | D9: the Cloudflare check box Webflow adds to the newsletter form is taken out of the layout, so a challenge (rare) shows just under the form instead of pushing it down. | This was the real cause of the 24px jump mid-fade. | Fine, or should the form keep space for it? |
| 3 | D5: at browser zoom the button outline rounds to whole screen pixels (about 1px at any zoom). | The only way the angled edges stay even. | Is a roughly 1px outline at any zoom right? |
| 4 | D6: on a video hero the nav waits for the video dissolve (at most 1.5s); the hero text keeps its usual timer. | Holding the text too meant changing the shared reveal timing. | Should the hero text also wait for the video? |
| 5 | D6: if the video has not played after 6s the photo comes back. | Better than an empty hero. | Is 6s right? |
| 6 | D7: on /gallery a video item also plays in its grid tile, as on /arts. | Same shared video code, no extra work. | Or a still photo in the tile, video only in the lightbox? |
