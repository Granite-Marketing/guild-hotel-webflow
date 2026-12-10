verdict: ship

What this change does: It deletes the old lessons, plans and brainstorms folders (74 files) and moves their content into short area notes, service notes, reference rules and three decision records. It adds a clean-up table, a check test, and a hook that gives a session the matching service notes once, before a tool call. Only comments change in `src/`.

Checked: `pnpm test:factory` passes (263 of 263). `CLAUDE.md` is 7,978 bytes (limit 8,000). The old folders are gone. `.claude/build.json` changes only the repointed dependency. `.claude/settings.json` holds only the hook registration. `src/` changes are comments only.

Must fix: none.

Should fix: none.

Nice to have:
1. **Hook starts Node on every tool call** (`.claude/settings.json`, matcher `*`)
   - What this is: The hook registration runs for every tool the session uses.
   - Problem: Each call pays a small Node start-up cost, even when nothing matches.
   - Fix: Leave it. Narrowing the matcher would miss Bash calls that touch a service.
   - If we skip it: Nothing breaks; a few tens of milliseconds per step.
2. **Redundant branch in `parseTerm`** (`scripts/service-notes-hook.mjs:L27-32`)
   - What this is: It strips backticks from a term.
   - Problem: The `if` branch and the fallback `replace` give the same result for normal input.
   - Fix: Keep only the `replace(...).trim().toLowerCase()` line.
   - If we skip it: Nothing; about 4 lines of extra code.

Verdict: Ship.
Lean: -4 lines possible.
Not checked: I did not read every moved lesson against its old text, so a lost rule would not show here. I did not run a live Claude session to see the hook fire.
