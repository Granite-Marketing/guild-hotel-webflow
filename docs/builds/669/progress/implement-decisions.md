## Round 2
- Apply the prepared router CLAUDE.md through the Write tool; alternatives: keep it reverted; why: CLAUDE.md is in named_paths (unlocked) and the guard allowed the edit; landed: f29c394
- Leave .claude/build.json and .claude/settings.json untouched; alternatives: copy via shell, escalate again; why: guard denies .claude/** and a shell copy would work around it; Stephen already answered that the runner copies them; landed: ASSUMPTIONS row 1
