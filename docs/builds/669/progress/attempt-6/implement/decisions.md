- Finish the stage as DONE with the settings copy left to the runner; alternatives: escalate again, report FAILED; why: Stephen answered that the runner copies the files outside the lock and reruns the checks, so a fourth escalation would ask the same question; landed: docs/builds/669/implement.md, ASSUMPTIONS.md row 1

## Round 6
- Restore the eight plan files and escalate for the plan-deletions unlock; alternatives: keep them deleted, defer #673; why: the gate rejects deleting plans this build did not create without Stephen's yes, and the spec needs the folder gone; landed: 370fb18, docs/builds/669/ESCALATION.md
