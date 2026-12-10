head: 571af969ba73b25c779321fd50ccbda90792aa05
round: 1

## Actionable findings
- P2 #1 src/utils/navTheme.ts:51 Site footer selected by the `footer` tag, which the repo forbids; it also matches modal footers (autofix: gated_auto) fix: use `section, .section_footer-links, [data-header-theme]`, correct the comment on line 50, and give the `<footer>` in `openGapPage` (tests/visual/nav-theme.spec.ts) that class

## Spec
No Done-when line is broken by this diff. Checked by the reviewer, not taken from the build's notes:
- #749: staging at 1440 with this branch's bundle swapped in. With the gap centred under the bar, the nav is dark on /blog/holiday-parties-garden-terrace (54px), /blog, /happenings, /wellness-events (92px) and /press (192px); the live bundle turns cream in each. No console errors.
- #750: the new underline tests pass in Chromium and WebKit, hover, resize, reduced motion and night colour included; 7 fail on the base code.
- #751: all three package pages at 390 and 1440 give Book now a new-tab target and that package's marriott.com/offers/ address. The header Book now still opens the booking menu in the page (at 390 it sits inside the menu and was triggered by script). No console errors.
- #752: the WebKit test passes on HEAD and fails with the base stickyCta.ts at all six pinned steps. The default run lists no WebKit test.

Partial or not checked:
- "Existing sticky button tests stay green": 4 tests in tests/visual/sticky-cta.spec.ts are red, and the same 4 are red with the base stickyCta.ts. They were not green to start with and this diff did not cause it; already tracked in #718, so not counted as a finding.
- /history, the 390 checks for #749, the live frames for #750 and the live WebKit captures for #752 rest on the build's evidence notes; not re-run here. /legal-corporate/legal at 390 has no valid live hover reading.
- The footer rule in navTheme was not asked for, but without it the nav would turn dark over the dark site footer.

## Standards
- src/utils/CLAUDE.md: "Site footer is `.footer`, never the `footer` tag". src/utils/navTheme.ts:51 uses the tag (finding #1). No visible effect today: the four extra matches on /legal-corporate/legal are light and hidden. The factory test misses it because it only looks for a literal `querySelector('footer')`. The site footer's real class on staging is `.section_footer-links`, as stickyCta.ts already uses.
- Not a finding: directionsLinks has no entry in docs/reference/runtime-modules.md, so the Marriott rule is only in the file's own comment.
- Not a finding: the new stickyCta branches are tested only in the opt-in WebKit run.

## Build vs buy lens
none

## Verdict
fix-first, one small rule break in the nav footer selector; the four fixes themselves work.
