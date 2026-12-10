# Two-axis review, round 1 (two Sonnet helpers, condensed; lead's checks marked)

## Standards (helper report)
- No hard violation found.
- Judgement calls: `directionsLinks` has no entry in runtime-modules.md, so the new Marriott link rule is undocumented there; the LA1 evidence covers five pages and the helper could not confirm a `where-used` list; fixed sleeps in the visual specs.
- The helper judged that `footer:not(section footer)` respects the `.footer` rule. Lead disagrees: the rule says never the tag, and on staging the selector also matches four modal footers on /legal-corporate/legal.

## Spec (helper report)
- Missing or partial: "Existing sticky button tests stay green" (4 red in sticky-cta.spec.ts, on base too); no PK1 evidence file; NV1 and LA1 captures cover one page each, the rest are table rows; /legal at 390 gave no hover reading; WebKit ran from a scratch copy, no real iPhone.
- Not asked for: site footer classified like a section (navTheme); resting-pointer handling (LA1). Both support the asked behaviour.
- Looks risky: `pageIsLight` skipping the light-area reads; clip search also accepts `overflow: clip`.

## Lead's checks on those points
- Skipping light-area reads changes nothing on a light page: the whole bar already starts light, and dark areas are cut out either way.
- PK1 and NV1 were run on staging with this branch's bundle swapped in; results in review.md.
