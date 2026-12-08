# Review response, fix round 1

- P2 #1 (tests/visual/rooms-quiz-table.spec.ts, alternates unchecked): applied as suggested. Every one of the 100 rows now asserts the full picks list (room and box) equals the main room plus the alternate parsed from the client JSON; a parser self-check covers each text shape and throws on an unknown room name. All 103 tests pass, so the shipped table matches the client's alternates exactly. No pushbacks.
