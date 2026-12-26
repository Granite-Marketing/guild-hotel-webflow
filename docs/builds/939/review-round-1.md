head: ba4e4d5030c86eb8b73fb57ac22121a4f64b484b
round: 1

## Actionable findings
- P3 #1 tests/visual/gallery-canvas.spec.ts:672 The "before the script runs" phone hint test stays green when the CSS that hides the hint is removed (autofix: gated_auto) (effect: internal) fix: also assert `toHaveCSS('display', 'none')` on the hint, which only the touch rule in gallery-canvas.css can satisfy

Detail for #1: the fixture adds the hint in the same script task in which `galleryCanvas()` sets `autoAlpha: 0`, so the test's observer first reads the style after the module has hidden it. Found by reading; the CSS rule was not removed to prove it.

## Spec
No Done-when line found missing or partial, and no unrequested behaviour. How each was checked:
- Changed browser specs: 74 passed. Factory tests: 315 passed, 3 failed, the same 3 listed as red before this build. Typecheck clean.
- SW-05, on staging with this branch's bundle swapped in, headless Chrome, 1440 and 390: both real buttons are hidden and inert at the footer and return above it; the first-visit banner stays; the settings window, opened through the service's own call, shows and takes focus, and closing it leaves no button behind. With both services held back until after the page opened (module run alone), each button was hidden at the footer. No page errors in the homepage run.
- SW-01, same method, /meetings: every link, icon and "book now" in the light-section menu bar computes to rgb(41, 49, 12). Cream over photos, and /contact, rest on the fixture tests and source.
- NEW-02, SW-04 and NEW-05 rest on fixture tests and source, not a staging check. The gallery hint element does not exist on staging yet.
- "Fails on today's code" was not re-run against the base; the tests' assertions cannot hold there by reading.

Not retained as findings:
- "A shadow root attached later leaves its button visible" (independent reader, P2; the spec reader raised a similar risk): neither service behaves that way today, per the staging runs above. If one changes its markup, its button would simply stay visible.
- "Touch laptops with a mouse see the hint" (independent reader, P2): the issue ties the exception to devices where "tap to enter gallery" shows, and the code uses that same rule.

At release: `docs/reference/site-head/gallery-canvas.css` must be pasted into the Gallery Canvas Styles embed together with the hint, as runtime-modules.md says, or phones may flash the hint before the script runs.

## Standards
No violations. Hiding with a Web Animation instead of `autoAlpha` (src/utils/CLAUDE.md) also sets `visibility: hidden` and `inert`, so the rule's purpose holds, and the reason is documented.

## Build vs buy lens
none

## Verdict
ready, one P3 test gap and no defect found in visitor-facing behaviour.
