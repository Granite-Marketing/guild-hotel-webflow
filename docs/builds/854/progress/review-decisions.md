# Review decisions

## Round 1
- ce-code-review cross-model peer skipped, in-process adversarial on Sonnet instead; alternatives: codex peer route; why: unattended build, client code egress to another provider not sanctioned by Stephen and the build guard limits review agents to Sonnet; landed: docs/builds/854/review/ce-code-review.json coverage
- Nav-delay assertion change rated P1; alternatives: P2; why: the issue pins "the nav ... assertions stay" and the change loosens one outside the approved list (#414 rule), even though behaviour is correct today; landed: docs/builds/854/review.md #1
- Reduced-motion caption rated P2 (effect user), not P1; alternatives: P1; why: the Done-when fixtures run default motion and the overlap was validated by reading, not measured; landed: docs/builds/854/review.md #2
- "zoom is the three buttons only" in runtime-modules.md not flagged; why: it counts the minus, zoom and plus buttons, not zoom steps; landed: n/a

## Round 2
- Verdict ready with P3 #4-#8 carried as unresolved; alternatives: fix-first; why: P1 #1, P2 #2, P2 #3 resolved with passing tests, P3s are untouched leftovers; landed: docs/builds/854/review.md
