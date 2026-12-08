## Summary

The rooms quiz now shows the client's own result for each of the 100 answer sets: the main room first, then the alternate. It no longer waits for CMS Nest or room tags, and the closest and empty lines are gone. Cards that need several rooms get the corner box ("2x Rooms", "3x Rooms", "High floor"), the 5+ line shows only for 5+ guests, the four accessible rooms never show, and Back to the quiz clears it all. Rooms pages also get the sticky booking button (Q8).

## Go through with Stephen before merge

1. Until "Elevator proximity" is renamed "Best value" in the CMS, the old option gives the best value results. Keep this fallback after the rename, or remove it once "Best value" is live?
2. Shown cards are moved to the end of the list in the client table's order, so the main room always comes first. Is it fine that card order comes from the table, not the CMS?

## Known residuals

- P3 `docs/reference/where-used.md:126`: index still lists the removed quiz attributes.
- P3 `src/utils/roomsQuiz.ts:178`: a table room with no card on the page is dropped silently.
- Staged for your decision: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/652

## Follow-ups filed

https://github.com/Granite-Marketing/guild-hotel-webflow/issues/652

## Visual review

Visual capture: 2 of 2 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/rooms` | 390 | ok | `rooms-phone.png` (local) |
| `/rooms` | 1440 | P2 | `rooms-desktop.png` (local) |
| `/neighborhood` | 390 | ok | `neighborhood-phone.png` (local) |
| `/neighborhood` | 1440 | ok | `neighborhood-desktop.png` (local) |

**Findings:** P2 #1 /rooms desktop rooms-desktop.png Done-when result states not judged: the capture loads the deployed staging site (not this branch) and shows only quiz step 1 (01/03 "Who's checking in?"), so Cozy King order, 2x Rooms / High floor boxes, the 5+ line and Back to the quiz were never on screen. fix: none for the code; judge these from tests/visual/rooms-quiz*.spec.ts and again after the staging footer URL moves to this build.

**Not captured:** none (result states of /rooms need answers clicked; the capture tool cannot click, so they are not judged)

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-2` of this build.

## How it was validated

12 Done-when lines checked, all pass, held-out verdict pass. The held-out check compares all 100 table keys with the client's table. Typecheck clean, preflight green, build check green. Quiz Playwright specs: 125 pass, 1 fail (focus on step 2) that also fails on main. New tests fail on the old code (16 fail).

## Post-deploy monitoring

After the staging footer URL moves to this build, click through the quiz on /rooms at 390 and 1440. The count boxes and 5+ line need their Designer elements to appear; the Q3 rename and Q4 guest counts in the CMS are not part of this PR.

Closes #633
Closes #634

🤖 Generated with [Claude Code](https://claude.com/claude-code)
