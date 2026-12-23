# review decisions
- cross-model peer skipped, local adversarial-reviewer on sonnet used; alternatives: codex peer; why: review stage requires every helper on sonnet; landed: review/ce-code-review.json coverage
- ce-code-review depth focused; alternatives: lite, full; why: shared splitRegistry change can fail silently on other pages, no auth/money boundary; landed: same
- verdict fix-first with 3 P2 + 1 P3; alternatives: ready with P2s as follow-ups; why: P2s touch live Done-when risk; landed: docs/builds/876/review.md
