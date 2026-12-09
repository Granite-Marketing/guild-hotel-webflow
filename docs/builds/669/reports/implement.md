# Implement report, fix round 2

The trimmed main notes file (under 8,000 bytes, with the new "Where things live" section) is back on the branch now that your unlock covers it.
Everything else from the five tickets stays: old folders gone, 74-row clean-up table, service notes, area notes, decision records, the hook and its tests.
The two settings files under `.claude/` are still as on main: the build lock never opens that folder, so, as you answered, the runner copies the prepared versions in.
Until that copy happens, one factory check fails (the build settings still name the old lessons folder) and the service notes hook is off.
Typecheck, build check and preflight pass; 262 of 263 factory tests pass.
