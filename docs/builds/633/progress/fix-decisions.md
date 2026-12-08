# fix decisions

## Round 1
- Assert full picks equality per row with the alternate parsed from the JSON (name to id via rooms; "with a high-floor request", "Two Xs", "plus", none-cases); alternatives: assert only that alternates are known rooms; why: the finding asks for the exact list and boxes; landed: tests/visual/rooms-quiz-table.spec.ts, ac90923
- Parser throws on an unknown room name and has its own self-check including the throwing branch; alternatives: silently skip unknowns; why: a skipped name would hide a mismatch; landed: same commit
