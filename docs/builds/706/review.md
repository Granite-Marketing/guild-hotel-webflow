head: b68d94af2bd8e31fbe9e3470f03111865c0a63c2
round: 2

## Actionable findings
- P2 #12 src/utils/stickyCta.ts:62 phoneOnly still decides the 992px cut once at init; the delta does not touch stickyCta.ts, so a tablet rotated or a window widened past 992px keeps the docked button (autofix: manual) fix: always wire the trigger for phoneOnly and gate showing on a live matchMedia('(min-width: 992px)') with a change listener (or gsap.matchMedia); add a resize-after-load case to tests/visual/sticky-book.spec.ts.
- P3 #14 scripts/api/webflow/press-excerpts.mjs:69 String.fromCodePoint still throws on &#99999999; (reproduced: "Invalid code point 99999999"), aborting the run; the incremental sheet now keeps earlier rows, but the remaining items are never listed (autofix: gated_auto) fix: return the match unchanged above 0x10FFFF or for surrogates, and wrap fetchArticle/reviewRowFor in runReview (:282-283) in try/catch that lists the item with the error.
- P3 #16 scripts/api/webflow/press-excerpts.mjs:112 Dotted abbreviations still split: splitSentences("...in the U.S. It opened at 9 a.m. Monday.") returns "It opened at 9 a.m." and "Monday." because the last-token test /^[^.!?]*\.$/ rejects inner periods (autofix: gated_auto) fix: relax the token test to /^(?:[A-Za-z]\.)*[A-Za-z]+\.$/ and add the U.S./a.m. case to the splitter test.
- P3 #17 tests/scripts/press-excerpts.test.mjs:501 The 404 sheet row is now tested through runReview, but a blocked page with no Zyte key is still never asserted as a sheet row (autofix: gated_auto) fix: add an item whose fetch returns 429 to the runReview test and assert empty proposed_sentence plus the missing-key reason.
- P3 #18 scripts/api/webflow/press-excerpts.mjs:151 BLOCK_STATUSES is still 403/429/503; 401 and 451 are labelled "Dead link" and never tried through Zyte, and 5xx is called dead (autofix: gated_auto) fix: add 401 and 451 to BLOCK_STATUSES and label other non-ok statuses "Fetch failed: HTTP n" rather than dead.
- P3 #19 scripts/api/webflow/press-excerpts.mjs:136 A first matching sentence over 30 words is still skipped for a later one; product call, the reason text discloses it (autofix: advisory) fix: confirm with Stephen, or list the long first match with its word count instead of substituting.

## Previous round
- #5 resolved: NAMES_GUILD_CASED is /\b[Tt]he Guild\b/... and NAMES_ARTIST_PROGRAMME covers straight and curly possessives, residency and program(me)s (press-excerpts.mjs:119-124); tested at test:422-447, including negatives.
- #7 resolved: applySheet skips "paragraph changed since the sheet was made" when the normalised live paragraph differs from row.outlet (press-excerpts.mjs:184); row.outlet is the live paragraph at review time (:207); tested at test:371.
- #1 resolved: AbortSignal.timeout on the article fetch (:181), Zyte POST (:163) and every Webflow call (:300); timeout surfaces as an error reason (test:485).
- #2 resolved: per-row try/catch into failed, publish withheld when any write failed, rows already equal to the sentence count as staged and publish on rerun (:189-199); tested at test:387-418.
- #10 resolved: runReview writes the header first and appends each row inside try/finally (:209-229); tested at test:519.
- #4 resolved: month abbreviations, approx, etc, est added (:102) and MIN_WORDS = 4 filter (:115); date-abbrev.html fixture tested at test:451-466.
- #6 resolved: h1-h6 and figcaption are stripped (:75); heading-first.html tested at test:468.
- #11 resolved: NAMED_ENTITIES extended with case-sensitive lookup first, and an undecoded entity is flagged in the reason (:52-58, :125); tested at test:476.
- #12 unresolved: delta does not touch src/utils/stickyCta.ts or tests/visual.
- #9 resolved: runReview and parseCliArgs exported; test:501 proves zero updates and zero publishes with the sheet written; test:531 covers the --publish guard.
- #14 unresolved: fromCodePoint unguarded at :69-70 and the per-item loop has no try/catch (reproduced).
- #16 unresolved: last-token test unchanged at :112 (reproduced with "U.S." and "a.m.").
- #17 unresolved (partly addressed): 404 row covered at test:501-516; blocked-without-key row still untested.
- #18 unresolved: BLOCK_STATUSES unchanged at :151.
- #19 unresolved: substitution behaviour unchanged (advisory, product call).

## Spec
none. The delta strengthens the #708 lines (first sentence naming the Guild now matches "at the Guild"; no-flag run proven read-only; apply writes approved rows only, publish flag guarded). The #707 lines are untouched by the delta; #12 still limits "never shows at desktop widths" to pages loaded at 992px or wider. All 30 tests in tests/scripts/press-excerpts.test.mjs pass. The edits to existing apply tests only add the outlet column the new check needs; no assertion was loosened.

## Standards
none. No new dependency, no em dashes in new copy, dry run stays the default, no hand steps.

## Verdict
ready: both P1s from round 1 are resolved with tests and the delta introduces no regression; what remains is one P2 (manual, sticky Book resize) and P3 hardening.
