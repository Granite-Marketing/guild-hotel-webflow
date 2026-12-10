## Question

The two prepared settings files still have not been copied in, and this build session is not allowed to do it or hand it to another session. Everything else is done and passing. **Who should copy them in?**

## Options

1. The runner copies them outside the build lock, then reruns the checks (recommended)
2. You copy them in from your own Guild Hotel session
3. Ship the build without them and do the two edits after merge

## Why this is a critical branch

Protected path (`.claude/**`). This session's Bash copy to `.claude/build.json` was denied by the build guard. Asking the idle peer session `guild-hotel-webflow-7e` to do it would launder a blocked write across sessions, so I did not. The answer "let a normal session outside the build lock copy in the two prepared files" needs a session the runner or Stephen starts.

Exact work: `cp docs/builds/669/notes/staged/build.json .claude/build.json && cp docs/builds/669/notes/staged/settings.json .claude/settings.json`, commit on `build/669-spec-turn-the-old-lesson-and-plan-docume`, then `pnpm test:factory` (expect 263/263; today 262/263, the one red is the old-folder mention in `.claude/build.json`).

## What decisions.md said

Row 272 (2026-12-08, build #448): same block on `.claude/settings.json`, applied by a session outside the guard. Row 265 (2026-12-07): the pipeline can never unlock that file itself.

## Answer (2026-12-09 13:36)

The runner copies them outside the build lock, then reruns the checks (recommended)
