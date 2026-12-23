## Round 1
- ce-code-review ran focused with a local Sonnet adversarial reviewer instead of a cross-model peer; alternatives: codex peer; why: stage pins helpers to Sonnet and client code stays local; landed: docs/builds/830/review/ce-code-review.json
- Subnav speed change graded P2 (effect user), not P1; alternatives: P1 as a Done-when miss; why: subnav keeps its own click handling and tests stay green, only its shared duration changed, which the code comment ties to E3; Stephen confirms at merge; landed: docs/builds/830/review.md
- Stale runtime-modules.md:1542 doc graded P3 internal, manual; alternatives: safe_auto; why: the line is outside the diff's touched lines; landed: docs/builds/830/review.md
