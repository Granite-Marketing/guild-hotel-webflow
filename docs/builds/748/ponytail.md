verdict: ship

What this change does: PR 767 fixes four pieces of the 10 Dec client feedback. The nav stays dark over gaps between sections on light pages (NV1). Link underlines now draw in with their line's words (LA1). Marriott offer links open in a new tab (PK1). The docked Book now button stays visible in Safari during the enlarge section (RM1). Playwright gets an opt-in WebKit project. I assumed one visitor per browser tab, so scale is not a concern.

Must fix: none.

Should fix:
1. **Offer-link rule is wider than the three package pages** (`src/utils/directionsLinks.ts`, selector `a[href*="marriott.com/offers/"]`)
   - What this is: Every link to a Marriott offer now opens in a new tab, site-wide.
   - Problem: The ticket names only /packages/fly-in-unwind, stay-for-breakfast and valet-stay. Any other page or CMS item linking to a Marriott offer changes too.
   - Fix: Run `pnpm where-used` for that href and list the other pages in the PR, or confirm the site-wide change is wanted.
   - If we skip it: Another page's offer link may open in a new tab by surprise.
2. **Nav: a light page now ignores every light section** (`src/utils/navTheme.ts`, `updateMask`)
   - What this is: On a light body the whole bar starts light and only dark areas are cut out.
   - Problem: Light sections are skipped, so only dark areas, forced themes and photos can darken the bar. A light-body page with a section whose colour is set by a gradient or image (no plain background colour) is now treated as light, where before it was left alone.
   - Fix: The fixture test covers the main cases; add one on a page with an image-background section, or check /history again at 1440 (already a Done-when item).
   - If we skip it: A small chance of a wrong nav colour on one odd page.

Nice to have: none worth a line.

Lean: nothing to cut. Source change is about 60 lines; most of the PR is docs and fixtures.

Verdict: Ship. Items 1 and 2 are checks for merge, not blockers.
Not checked: I did not run the visual or WebKit tests, and did not view the live pages.
