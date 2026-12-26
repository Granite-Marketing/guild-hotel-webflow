## Summary

Final feedback round, built and tested; nothing is live yet. The menu bar and hero text now arrive much sooner, the menu bar is army green over light sections, map places are copper, the accessibility and privacy buttons leave at the footer, and the gallery hint goes after first use (the hint itself is added in Webflow). The privacy service still holds back our code by about 1.5 seconds; that belongs to the Webflow work.

## Go through with Stephen before merge

1. Only the round buttons are hidden at the footer, not the privacy service's whole container (that broke keyboard focus). Fine?
2. An accessibility menu already open stays open at the footer. Should it?
3. Keyboard users must scroll back above the footer to reach the accessibility button. Acceptable?
4. The gallery hint fades over 0.4s; hover, scrolling and category choice leave it. Feel right?

## Known residuals

- P3 tests/visual/gallery-canvas.spec.ts:672: phone hint test would not notice the hiding style being removed.
- Three P2 visual checks not possible before release: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/953

## Follow-ups filed

- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/953
- Running list: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/807#issuecomment-8099379607

## Visual review

Visual capture: 5 of 5 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/` | 390 | P2 | `home-phone.png` (local) |
| `/` | 1440 | P2 | `home-desktop.png` (local) |
| `/meetings` | 390 | ok | `meetings-phone.png` (local) |
| `/meetings` | 1440 | ok | `meetings-desktop.png` (local) |
| `/neighborhood` | 390 | P2 | `neighborhood-phone.png` (local) |
| `/neighborhood` | 1440 | P2 | `neighborhood-desktop.png` (local) |
| `/gallery` | 390 | P2 | `gallery-phone.png` (local) |
| `/gallery` | 1440 | P2 | `gallery-desktop.png` (local) |
| `/contact` | 390 | ok | `contact-phone.png` (local) |
| `/contact` | 1440 | ok | `contact-desktop.png` (local) |

**Findings:** P2 #1 / phone,desktop src/utils/footerFloatingButtons.ts SW-05 not judged: the accessibility and privacy services are blocked in capture, so neither button exists (`found: false`); their absence is not proof they leave at the footer fix: after release, check staging at 390 and 1440 with both services loaded (footer, scroll back up, first-visit banner, settings window); P2 #2 /neighborhood phone,desktop src/utils/map.ts:47 SW-04 not judged: Google Maps is blocked, so only the static stand-in map shows (copper dots, no ring); the changed live pins never drew fix: after release, check the live map at 390 and 1440 for copper fill, army green ring, and unchanged hotel and selected pins; P2 #3 /gallery phone,desktop src/utils/galleryCanvas.ts:200 NEW-05 behaviour not judged: staging has no `data-gallery-canvas-hint` element yet, so no hint fades or stays away fix: after the release ticket adds the element, check drag, click, zoom, arrow keys and reduced motion on staging, and that touch shows no hint

**Not captured:** none

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-2` of this build.

## How it was validated

All 15 Done-when lines passed held-out checks. 99 of 99 changed browser tests, type check and build pass. Factory tests: only the 3 earlier failures. Video heroes were checked on test pages only.

## Post-deploy monitoring

After release, check on staging at phone and desktop width: footer buttons, map pin colours, and the gallery hint (including no flash on phones).

Closes #939
Closes #940
Closes #941
Closes #942

🤖 Generated with [Claude Code](https://claude.com/claude-code)

---

[![Compound Engineering](https://img.shields.io/badge/Built_with-Compound_Engineering-6366f1)](https://github.com/EveryInc/compound-engineering-plugin)

## Already failing before this build

Red on `1667e91`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `the root CLAUDE.md is at most 8,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
  - `webflow.md is at most 4000 bytes`: `The expression evaluated to a falsy value:` in `tests/factory/service-notes.test.mjs`
