# Two-axis review (b4a3083...b528de2)

## Standards
No hard violations. No em or en dashes in added lines. Judgement calls only:
- `found` in `checkPage` (staging-check.mjs) could be `collectedErrors`. Nit.
- The run-it instruction sits in four docs: slightly repetitive, within the "goes where it will be read" rule.
- The two moved lesson files are outside #736 but follow "Record learnings".
- The script is read-only, so the dry-run and `--apply` rule does not apply.

## Spec
(a) Missing or partial: none. All five Done-when lines are implemented.
(b) Not asked for: failures for HTTP 400 and above, failed loads and redirects; validation of the ignore list; four parallel workers; `--base` and `--ignore`; `openAndSettle` pulled out of `loadPageElements`; commit b528de2 moves two lesson files.
(c) Looks wrong: none confirmed. The helper doubted three things; the lead checked two:
- "Turnstile ignore entries look suspect": both messages were seen on staging with type `error` in this review.
- "`webError.location()` may not exist": it exists in the installed version and returned a location in a live probe.
- The `MUTATION` comments claim runs the diff cannot prove. Not checked.

Summary: Standards 0 violations; Spec 0 gaps, unrequested extras noted. Worst issue: none.
