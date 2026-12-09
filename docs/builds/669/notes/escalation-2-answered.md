## Question

Can I make the last two small edits to the repo's Claude settings files? Your earlier yes unlocked the main notes file, which is now trimmed and committed, but the pipeline is built so it can never pass a yes on to its settings files. One edit repoints a single line to the new notes, the other switches on the service notes helper, and one test fails until they land.

A yes unlocks `.claude/build.json` (one `dependencies` line) and `.claude/settings.json` (new, the hook registration only) for this build only.

## Options

1. Yes, unlock the two settings files and finish (recommended)
2. No, stop here and do those two edits in a follow-up build

## Why this is a critical branch

Protected paths under `.claude/` (guard rule `.claude/**`). The spec names both files, but spec_build.py drops `.claude/` paths from named paths and refuses them in `## Unlock`, so Stephen's 2026-12-09 answer unlocked only `CLAUDE.md`. The Edit and shell writes to `.claude/build.json` were denied this run. Without them: #673 "build.json differs only in the repointed entry" and the docs-cleanup test "no tracked file mentions an old folder" fail (`.claude/build.json mentions an old folder`, 262/263 pass), and #674's settings line fails, so the hook is never registered.

Ready contents: `docs/builds/669/notes/staged/build.json` (differs from main only in `docs/solutions/conventions/gsap-module-conventions.md` becoming `src/utils/CLAUDE.md`) and `docs/builds/669/notes/staged/settings.json` (only the `PreToolUse` matcher `*` entry running `scripts/service-notes-hook.mjs`). Copying both in is the whole remaining work.

## What decisions.md said

Row 272 (2026-12-08, build #448): same block on `.claude/settings.json`; Stephen unlocked it in chat for that build only. Row 265 (2026-12-07, #448): the pipeline can never unlock that file itself.

## Answer (2026-12-09 13:27)

Yes, unlock the two settings files and finish (recommended)
