# Review, round 2 (delta)

- Both serious problems from round 1 are fixed and tested: the press script now finds "at the Guild" as the first match, and the apply step refuses to overwrite a paragraph that changed since the sheet was made.
- Also fixed: request timeouts, a failed write no longer loses the run or blocks a later publish, the sheet is saved row by row, dates like "Dec. 5" no longer cut sentences, headings are ignored, more accented characters decode, and the no-flag run is now proven read-only by a test. All 30 script tests pass.
- Still open, none blocking: the sticky Book button decides phone vs desktop once at page load, so rotating a tablet past 992px keeps it (P2, needs a code change by hand); a few small script edge cases (odd character codes, "U.S." splitting, 401/451 not retried through Zyte, a missing test) are P3.
- Open product call for Stephen at merge: when the first sentence naming the Guild is over 30 words, the script proposes the next one instead; the sheet says so on that row.
- Verdict: ready.
