# Two-axis review, round 1 (base 0b0ad5d4, head 3d572e1)

## Standards (Sonnet sub-agent, lightly cleaned)

No hard violations. Judgement calls:
1. Shared change with no where-used trail (src/utils/emailLinks.ts:93-125, :173). CLAUDE.md "Shared changes reach every page" / "Shared things change everywhere": the module went from the /press form section to every text node and every mailto link on all pages. docs/reference/where-used.md, runtime-modules.md and webflow-ids.md are not updated; webflow-ids.md:634 still calls emailLinks.ts a press-only hook. The probe covers four pages, a sample.
2. Module pattern: linkAddresses has no selector-presence guard (emailLinks.ts:93-95); reasonable for a sitewide rewrite. keptForms has one (:146).
3. try/catch around sessionStorage (:78, :150-155) sits outside the pattern's "only guard"; justified for privacy mode and tested.
4. Runtime class `text-style-link` and data-email-link (:115) on script-made links; underline CSS for data-email-link lives in the press site-head embed only, so other pages rely on text-style-link.
5. press-probe.mjs uses one-letter names; nit for a throwaway probe.
No em dashes in the diff.

## Spec (Sonnet sub-agent, lightly cleaned)

Tests (232) and `pnpm check` green.
(a) Missing or partial
- "Tests of the module's behaviour (... hidden fields including UTMs carried across pages ...)": tests cover only pure helpers; linkAddresses, setField, keptForms (Page URL filled, newsletter untouched, submit listener) have no test.
- "Links to other addresses are rewritten": text inside a non-mailto <a> becomes outreach@ while its href stays (:105-108 vs :122).
- "UTMs come from the visit's landing URL": visitUtms (:67-82) replaces the stored set when any later page carries utm_ values.
(b) Not asked for
- DEFAULT_THANKS (:35, :86) overwrites success text with no [First name] token (Webflow default) with the client sentence.
- text-style-link class (:115); press-probe.mjs committed.
(c) Looks wrong
- :89 the typed name is a String.replace replacement string; `$&` / `$'` expand. Use a function replacer.
- Runs once at init: addresses injected later (CMS loads, modals) are not covered.
- :122 rewrite drops any ?body= / ?cc= of the original mailto; acceptable under the spec.

Summary: Standards 0 hard, 5 judgement calls; Spec 3 partial, 2 unasked, 3 questionable. Worst: DOM wiring untested against a Done-when test line, and non-mailto anchors showing the outreach address.
