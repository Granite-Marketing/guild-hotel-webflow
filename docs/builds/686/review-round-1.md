head: 3d572e1aa6dbe369bb9c6dc540fa73017375ef73
round: 1

## Actionable findings
- P2 #1 src/utils/emailLinks.ts:105 Email text inside a non-mailto link is rewritten but the link still goes elsewhere (autofix: gated_auto) fix: narrow the in-link branch to `node.parentElement?.closest('a[href^="mailto:" i]')`; for any other anchor leave the text alone so label and destination agree (validator confirmed; incidence on the live site not measured)
- P2 #2 tests/factory/email-links.test.mjs:1 DOM wiring untested: no test proves a kept form gains "Page URL" and the utm_ inputs, the newsletter form gains none, or submit writes the thanks text (Done-when test line covered only at helper level) (autofix: manual) fix: extract the per-form step into an exported function that takes the form, location and storage, and test it with a minimal fake form object (no new DOM dependency), covering kept form, newsletter and the submit text
- P3 #3 src/utils/emailLinks.ts:128 setField finds an existing input by `name` only; a Designer hidden field (name="Page-URL" data-name="Page URL") is missed and a duplicate is appended (autofix: gated_auto) fix: query `input[data-name="${name}"], input[name="${name}"]`
- P3 #4 src/utils/emailLinks.ts:89 The typed first name is used as a String.replace replacement string, so `$&` or `$'` in a name expands (autofix: gated_auto) fix: `template.replace(FIRST_NAME_TOKEN, () => name)`
- P3 #5 docs/reference/webflow-ids.md:634 Reference docs still describe emailLinks.ts as the /press-only hook, and nothing shows where-used was run for a module that now touches every page (CLAUDE.md "Shared changes reach every page") (autofix: manual) fix: update the webflow-ids.md row and add emailLinks to docs/reference/where-used.md / runtime-modules.md as a sitewide module
- P3 #6 src/utils/emailLinks.ts:72 A later page whose URL carries any utm_ value replaces the stored landing UTMs, while the spec says UTMs come from the visit's landing URL (autofix: advisory) fix: keep as is unless Stephen wants first-touch only; then write to storage only when nothing is stored yet

## Spec
- Done-when "Tests of the module's behaviour (... hidden fields including UTMs carried across pages ...)": partial. UTM carry, address to outreach link with subject, and thanks text with and without a name are tested through the pure helpers; the hidden-input insertion, newsletter exclusion and submit listener are not (#2).
- Done-when "Links to other addresses are rewritten to outreach@oramhotels.com with the subject": every mailto href is rewritten, but an email shown inside a non-mailto link changes its text and not its target (#1).
- Done-when "UTMs come from the visit's landing URL": implemented as "latest URL carrying UTMs" (#6), harmless for internal navigation.
- Not asked for: Webflow's default success text (no `[First name]` token) is replaced with the client sentence (DEFAULT_THANKS, emailLinks.ts:35); reasonable, since the Done-when requires that sentence. The `text-style-link` class on script-made links is a styling choice nobody asked for.
- Other Done-when lines (page subjects, plain-text press address, Page URL and UTM fields on the three kept forms only, newsletter untouched, tests and typecheck green: 232 pass, `pnpm check` clean) look met.

## Standards
- CLAUDE.md "Shared changes reach every page" / "Shared things change everywhere": the module moved from one /press section to every text node and mailto link on every page; the reference docs were not updated and the staging probe covers four pages (#5). Judgement call, not a hard violation.
- CLAUDE.md module pattern: linkAddresses has no selector-presence guard; acceptable for a sitewide rewrite. No em dashes in the diff. No other canon rule applies (webflow canon holds only css-first-hover).

## Build vs buy lens
none (no approved libraries are declared, and the code hand-rolls nothing a library in the approved list covers)

## Verdict
fix-first, because two cheap P2s remain: an email inside a non-mailto link would show the outreach address but go elsewhere, and the form wiring the Done-when test line names has no test.
