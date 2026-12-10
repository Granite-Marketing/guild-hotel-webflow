head: ccda53edbe21cf06833460a83ddc1545cb9bc70c
round: 2

## Actionable findings
- P2 #2 tests/factory/email-links.test.mjs:1 DOM wiring still untested: no test proves a kept form gains "Page URL" and the utm_ inputs, the newsletter form gains none, or submit writes the thanks text (autofix: manual) fix: export the per-form step taking form, location and storage, and test it with a minimal fake form object
- P3 #3 src/utils/emailLinks.ts:128 setField finds an existing input by `name` only, so a Designer hidden field with a different name but matching data-name is duplicated (autofix: gated_auto) fix: query `input[data-name="${name}"], input[name="${name}"]`
- P3 #4 src/utils/emailLinks.ts:91 Typed first name is a String.replace replacement string, so `$&` or `$'` in a name expands (autofix: gated_auto) fix: `template.replace(FIRST_NAME_TOKEN, () => name)`
- P3 #5 docs/reference/webflow-ids.md:634 Reference docs still describe emailLinks.ts as the /press-only hook; no where-used / runtime-modules entry for a now sitewide module (autofix: manual) fix: update the row and add emailLinks as a sitewide module
- P3 #6 src/utils/emailLinks.ts:72 A later page carrying any utm_ value replaces the stored landing UTMs (spec says landing URL) (autofix: advisory) fix: keep unless Stephen wants first-touch only; then write only when nothing is stored

## Previous round
- #1 resolved: src/utils/emailLinks.ts:109-112 now returns for every link and rewrites text only when `isMailtoHref` (same `^mailto:` case-insensitive test as the href rewrite at line 129), so no nested link and no label/target mismatch; test at tests/factory/email-links.test.mjs:120 covers https, relative, empty and `#` hrefs.
- #2 unresolved: the delta adds no test of form wiring (hidden inputs, newsletter exclusion, submit text).
- #3 unresolved: setField unchanged (still `input[name="${name}"]` only).
- #4 unresolved: thanksText still passes `name` as a replacement string.
- #5 unresolved: no docs/reference change in the delta.
- #6 unresolved: visitUtms unchanged (advisory).

## Spec
none. The delta narrows F6 by design for one edge case: an address shown inside a non-mailto link (say an Instagram link) keeps its text and target, so it is not an outreach link. This was round 1's recommended fix, and it keeps label and destination consistent; every other Done-when line is untouched by the delta. Tests 233/233 pass and `pnpm check` is clean at HEAD.

## Standards
none. The new test asserts real behaviour (mutation comment, negative cases), loosens no earlier assertion, and the delta adds no dependency or em dash.

## Verdict
ready. The one fixable P2 (#1) is resolved with a test and no regression; what remains is the manual P2 #2 test gap and four P3s, all residuals carried from round 1.
