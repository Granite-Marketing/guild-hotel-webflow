## Summary

Three code fixes from the Guild feedback round. The rooms quiz no longer has the large-group line. The old booking-links custom code and its CSS are removed. Anchor links now arrive in about 0.8s at 390 and 1440 and land at the nav edge, because the scroll now follows content that loads late.

**Release the booking clean-up (BK1) only after the Designer BK1 ticket is live on staging, or unlinked booking buttons would show.**

## Go through with Stephen before merge

1. Should subnav tab jumps share the new faster anchor speed (0.5 to 0.8s, was up to 2.8s), or keep their calmer old timing?
2. The BK1 release order above: confirm the Designer BK1 ticket is live on staging before this ships.

## Known residuals

Four P2 items, staged not queued: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/849
- P2 `src/utils/lenisGsap.ts:156` follower can outlive an anchor scroll another scroll replaced.
- P2 `src/utils/lenisGsap.ts:142` late images make the scroll stall and re-accelerate.
- P2 `src/utils/lenisGsap.ts:162` subnav speed shared (question 1).
- P2 (visual) focused first quiz option on a phone has unreadable text; not in this diff.

Two small leftovers on the running list: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/807#issuecomment-8004551634

## Follow-ups filed

https://github.com/Granite-Marketing/guild-hotel-webflow/issues/849

## Visual review

Visual capture: 3 of 3 pages captured, visual round 1 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/rooms` | 390 | P2 | `rooms-phone.png` (local) |
| `/rooms` | 1440 | P2 | `rooms-desktop.png` (local) |
| `/` | 390 | ok | `home-phone.png` (local) |
| `/` | 1440 | ok | `home-desktop.png` (local) |
| `/dining` | 390 | ok | `dining-phone.png` (local) |
| `/dining` | 1440 | ok | `dining-desktop.png` (local) |

**Findings:** P2 #841 /rooms phone rooms-phone-focus-1.png focused quiz option "Just me" shows no visible label (cream fill, light text) fix: give the focused state a readable text colour; the same option reads fine on desktop and this styling is not in the diff, so file it as a residual

**Not captured:** /rooms quiz result step (5+ guests, Two Bedroom Loft Suite with only "back to the quiz" and "see all rooms"): the capture stays on step 1, so back/restart were not reachable by keyboard; not judged here (covered by the rooms-quiz test); /rooms #843 anchor arrival timing and nav clearance: not observable in a static capture; covered by the anchor-arrival test

**Kept local:** none

Images marked local stay on the build machine, in visual run `run-3` of this build.

## How it was validated

Validation: 13 rows, 12 passed, 1 unverifiable (the BK1 release line, now in this body), 0 failed. Factory tests 291 pass, 1 known failure. Section-link, dialog and menu tests 37 of 37; quiz tests 17 of 17. Check and build pass.

## Post-deploy monitoring

Check anchor links on staging at phone and desktop widths, and that booking buttons are linked natively once BK1 is live.

Closes #830
Closes #841
Closes #842
Closes #843

🤖 Generated with [Claude Code](https://claude.com/claude-code)

## Already failing before this build

Red on `38a1cf1`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
