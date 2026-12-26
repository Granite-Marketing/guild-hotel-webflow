# Assumptions (hold the merge)

Product values the build chose so it could keep going. Stephen answers each question at merge time; a wrong guess is a follow-up, not a rerun. A row that needs a human to do something outside the repo (a Notion property, a Railway variable, a token scope, an n8n credential) starts its Assumption cell with `⚠️ ACTION:` and names the check that proves it (`check: <command>`); the pr gate lists those first on the PR and pushes them to Stephen. Prose (README, CLAUDE.md) never carries a hand step; the implement gate rejects it.

| # | Assumption | Why | Question for Stephen at merge |
|---|---|---|---|
| 1 | At the footer the round buttons themselves are hidden, not the privacy service's whole container the spec named. | On the live page, hiding the container broke keyboard focus in the privacy settings window, and the accessibility service ignores being hidden that way. What visitors see is what the spec asks. | Fine to keep it this way? |
| 2 | An accessibility menu already open when the footer arrives stays open and usable. | Closing it would take away something the visitor is using. | Should it stay open? |
| 3 | A visitor using only the keyboard has to scroll back above the footer to reach the accessibility button. | It follows from the rule that a hidden button cannot take focus. | Is that acceptable, or should the button stay reachable by keyboard? |
| 4 | The gallery hint fades over 0.4 seconds. Hovering, scrolling the page or choosing a category does not remove it; only a drag, a photo click, a zoom or an arrow key does. | The spec lists those four actions and leaves the fade length open. | Does that feel right once the hint is on the page? |
