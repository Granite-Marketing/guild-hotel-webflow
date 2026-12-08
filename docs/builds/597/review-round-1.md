head: 6ae0fecadb324d4b485eedd15a48bbdec9dd7a52
round: 1

## Actionable findings
- P2 #1 docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md:43 "Checked" table numbers contradict docs/builds/597/c4-iframe-scroll-evidence.md (12 of 34 vs 12 of 40, 4 of 59 vs 4 of 50, 16 of 40 vs 13 of 39, 6 of 62 vs 5 of 60, 8 vs 6 jumps, 20px vs 15px) (autofix: gated_auto) fix: copy the table from the evidence run (or rerun once and update both) and soften "close to the 6 percent elsewhere" to the measured 8 vs 5-6 percent.
- P3 #2 scripts/iframe-scroll.mjs:70 the --bundle route is never proven to fire, so a CDN URL change silently measures the staging bundle under the new-bundle label (autofix: gated_auto) fix: count hits on the bundle route, print bundleServed, exit non-zero when --bundle was given and it is 0.
- P3 #3 scripts/iframe-scroll.mjs:41 probe and click check use document.querySelector('iframe'), the first iframe on the page, not necessarily the widget (autofix: advisory) fix: accept a --iframe selector defaulting to the OpenTable iframe (iframe[src*="opentable"]) and fall back to the first iframe.
- P3 #4 src/utils/lenisRootClass.ts:44 isReallyScrolling and pauseIframesWhileScrolling are exported with no consumer outside the module (autofix: gated_auto) fix: drop `export` from both; keep `export type FindIframes`.
- P3 #5 src/utils/lenisRootClass.ts:91 pause state is re-evaluated only when Lenis calls updateClassName; with Lenis stuck in 'native', a later native scroll with velocity gets no isScrolling change and iframes are not paused (never left unclickable) (autofix: advisory) fix: accept and note it in the solutions doc, or also re-evaluate from a state-guarded lenis 'scroll' listener.
- P3 #6 docs/reference/runtime-modules.md:111 the lenisGsap module contract section does not mention the iframe pause (autofix: gated_auto) fix: add one bullet: iframes get inline pointer-events none while Lenis scrolls, restored at the stop; link the 2026-12-08 solutions note.

## Spec
All five C4 Done-when lines are addressed; tests iframe-scroll and scroll-jitter pass (10 of 10).
- "at 1440 and 390 on /dining/dining-gardenterrace": measured at /dining/garden-terrace (spec path 404s on staging) with the branch bundle swapped into staging; the bundle is not deployed. Acceptable for a pre-release build; the validator owns the timed-frame verdict.
- "the widget can still be clicked and used once scrolling stops": proven by elementFromPoint hitting the iframe and computed pointer-events auto, not by a real click. Reasonable proxy.
- "covers iframes added after page load ... and any page with an iframe": met by querying every iframe at each scroll start. An iframe injected mid-scroll is covered from the next scroll start only. The opt-in ScrollSmoother engine (src/utils/gsapSmoothScroll.ts) is not covered; Lenis is the wired default, so this matters only on an engine swap.
- "a docs/solutions/ note says what causes iframe scroll jitter": present and clear; its measurement table is stale (finding #1).
- Unrequested: the isReallyScrolling velocity workaround for a stuck Lenis 'native' state. Defensible (keeps the widget clickable) but rests on one staging observation against Lenis 1.3.4, while reviewers traced 1.3.27 locally.

## Standards
No hard violations of CLAUDE.md or the canon: no em dashes, solutions frontmatter complete, descriptive names, nothing on window, no class change on <html> (N37 honoured). Inline pointer-events is not the banned inline display; the class-toggle preference is bent for the documented N37 reason. Judgement call: runtime-modules.md not updated (finding #6). Where-used and a cross-page staging check are not visible in the diff (the change reaches every iframe on every page, e.g. the Google Map embed); unverified here.

## Build vs buy lens
none (no approved libraries declared; nothing hand-rolled that a library covers)

## Verdict
fix-first, one P2: the solutions note's measurement table contradicts the evidence file and should be corrected before merge; the code itself is sound.
