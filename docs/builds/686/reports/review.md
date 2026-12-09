# Review, round 2 (delta)

- Verdict: ready. The one fixable issue from round 1 is fixed: an email shown inside a link that goes somewhere other than email (say Instagram) now keeps its text, so what the link says matches where it goes. A test covers it.
- No new problems in the fix. All 233 tests pass and the type check is clean.
- Still open, carried as residuals for merge: no test drives the form wiring itself (hidden fields, newsletter left alone, thank-you text on submit); the logic behind it is tested.
- Four small items also remain: a possible duplicate hidden field if the Designer adds one under another name; a "$" in a typed first name could garble the thank-you text; the reference docs still call this module /press only; and a later page carrying campaign tags replaces the first-visit tags.
- At merge, decide on that last item: keep the latest tags (current behaviour) or keep only the first visit's tags.
