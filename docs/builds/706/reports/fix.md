# Fix stage (round 2 review findings)

- Applied all nine listed findings to the press excerpt script; nothing pushed back. Commit b68d94a.
- Matching: "at the Guild" (lowercase "the") and every artist programme phrasing now count; headings and captions are no longer read as sentences; "Dec. 5" style dates no longer cut a sentence; fragments under 4 words are never proposed.
- Safety on apply: a row is skipped if the card paragraph changed since the sheet was made; a failed write no longer loses the others, and publishing waits until a rerun succeeds.
- Robustness: every web request now times out; the review sheet is written row by row so a crash keeps finished rows.
- Tests: 30 pass, including the no-flag run changing nothing in the CMS and --publish refused without --apply. Typecheck and preflight clean.
- At merge: new assumption row 7 (4-word minimum; any capital-G "Guild" counts, reviewed in the sheet). Stickycta finding #12 was not in this round's list and stays a residual.
