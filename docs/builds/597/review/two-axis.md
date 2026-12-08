# Two-axis review, round 1 (base 71cc102, head 6ae0fec)

## Standards
No hard violations. No em dashes; solutions frontmatter complete; descriptive names; nothing on window; dist untouched.
Judgement calls:
1. docs/reference/runtime-modules.md:111 "lenisGsap (default engine)" section not updated with the C4 iframe pause (CLAUDE.md: module contracts live in docs/reference/runtime-modules.md).
2. src/utils/lenisRootClass.ts:81 injected findIframes exists only for tests; acceptable for a helper.
3. src/utils/lenisRootClass.ts:30 local `isScrolling?: unknown` works around gsap.d.ts typing it boolean (style call).
Pass: inline pointer-events is not the banned inline display; class toggle avoided by N37 rationale. Where-used/staging check across pages not visible in the diff (unverified).

## Spec
(a) Missing or partial
- "at 1440 and 390 on /dining/dining-gardenterrace": measured via bundle swap on staging at /dining/garden-terrace (spec path 404s). Branch bundle not deployed.
- "the widget can still be clicked and used once scrolling stops": checked by elementFromPoint and computed pointer-events (scripts/iframe-scroll.mjs:113), no real click.
- ScrollSmoother opt-in engine (src/utils/gsapSmoothScroll.ts) not covered; Lenis is the wired default, so a gap only if swapped.
- An iframe injected mid-scroll is paused only from the next scroll start (lenisRootClass.ts:61).
(b) Unrequested: scripts/iframe-scroll.mjs measurement tool with an opentable.com Node proxy; isReallyScrolling velocity workaround (defensible: keeps widget clickable).
(c) Looks wrong: the solutions note's "Checked" table (iframe-scroll-jitter-lenis-2026-12-08.md:43-46) disagrees with docs/builds/597/c4-iframe-scroll-evidence.md (12 of 34 vs 12 of 40, 4 of 59 vs 4 of 50, 8 vs 6 jumps, etc.); one set is stale. "close to the 6 percent elsewhere" overstates slightly (8-10 vs 5-6). Unit tests use a fake Lenis.
Tests: iframe-scroll and scroll-jitter, 10 of 10 pass.

Summary: Standards 0 hard, 3 judgement; Spec 0 missing Done-when lines, worst issue is the stale numbers in the solutions note.
