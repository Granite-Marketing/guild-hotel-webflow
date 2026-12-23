## Summary
What was built: the general items of Guild feedback round 2 (V1 to V29) across six tickets: hero photo no longer fades in (V9), room caption waits for a short scroll and clears the docked floating button (V6), wide tab bars use the compact selector (V16), the neighborhood map tab and fade follow the map section (V15), gallery shuffle, edge clearance and four zoom steps (V27 to V29), and per-item hover photos with a self-created floating frame (V21, V22).

Closes #854
Closes #855
Closes #856
Closes #857
Closes #858
Closes #859
Closes #860

## Go through with Stephen before merge
1. V9: hero zoom keeps opacity 1 keyframes. OK to keep, or tidy up later?
2. V6: caption waits for scroll only on single-photo sections with a docked button. Should /arts on desktop (no button) also wait?
3. V6: "short scroll" means caption bottom 16px above the docked button. Does that feel right live?
4. V16: compact selector on desktop sits as on phones (centred, 1.25rem from bottom); exactly 800px keeps the row. Happy with that?
5. V15: pin ends at the section around the last tab's target. None expected.
6. V27: at most three of one category in a row, shuffled every visit. Keep the shuffle on every visit?
7. V29: furthest zoom (0.33) labelled "wide". Right word?
8. V28: edge space is one row gap; a 700 to 900px board can rest with its last row under the bars until dragged. OK, or should it rest clear?
9. V21/V22: floating photo is the item's first image, 377 by 486, 50% tint, from 768px up. None expected.
10. Unverified: #860 reduced motion and touch show no floating photo; checked by reading code only. Is a quick real-device check enough?

## Known residuals
Five P3 findings, filed at https://github.com/Granite-Marketing/guild-hotel-webflow/issues/893 : orphaned doc comment (heroImageScale.ts:35), stale comment (scrollReveal.ts:284), reference docs still list retired attributes (webflow-ids.md:231), only V16 has a changeset, multi-category gallery photos never count as a run (galleryCanvas.ts:121, user-visible). Small leftovers: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/807#issuecomment-8012685376

## Follow-ups filed
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/869 (gallery filter fade-in stagger follows original order)
- https://github.com/Granite-Marketing/guild-hotel-webflow/issues/870 (hexagon copy sometimes hidden after direct jump)

## Visual review

Visual capture: 6 of 7 pages captured, visual round 2 of 2. Verdict: ready.

| Route | Width | Verdict | Image |
|---|---|---|---|
| `/history` | 390 | ok | `history-phone.png` (local) |
| `/history` | 1440 | ok | `history-desktop.png` (local) |
| `/rooms/guild-city-level-loft` | 390 | P2 | `rooms-guild-city-level-loft-phone.png` (local) |
| `/rooms/guild-city-level-loft` | 1440 | P2 | `rooms-guild-city-level-loft-desktop.png` (local) |
| `/neighborhood` | 390 | ok | `neighborhood-phone.png` (local) |
| `/neighborhood` | 1440 | P2 | `neighborhood-desktop.png` (local) |
| `/meetings` | 390 | ok | `meetings-phone.png` (local) |
| `/meetings` | 1440 | ok | `meetings-desktop.png` (local) |
| `/gallery` | 390 | ok | `gallery-phone.png` (local) |
| `/gallery` | 1440 | P2 | `gallery-desktop.png` (local) |
| `/dining` | 390 | ok | `dining-phone.png` (local) |
| `/dining` | 1440 | ok | `dining-desktop.png` (local) |
| `/` | - | not captured: home hexagon reveal reuses the scroll module; covered by rooms and meetings captures |  |

**Findings:** P2 #856 /rooms/guild-city-level-loft phone rooms-guild-city-level-loft-phone-frames-1-0ms.png: caption is visible in the first frame while the docked button is still fading in (opacity 0.52); it is hidden from 1200ms on. Likely the pre-settle frame, but a flash is possible fix: confirm the caption is hidden before the first scroll update at 390; P2 #856 /rooms/guild-city-level-loft both rooms-guild-city-level-loft-desktop-frames-2-1200ms.png: the capture cannot stop between "full size, caption hidden" and "caption revealed"; the reveal after a short scroll and the equal padding are not seen in stills fix: rely on `tests/visual/room-caption.spec.ts`; P2 #858 /neighborhood desktop neighborhood-desktop.png: the scroll frames to `#map` timed out (`scrollIntoViewIfNeeded`), so the map tab, its active state and the fade are not judged fix: rely on the sticky tabs fixture test; P2 #859 /gallery both gallery-desktop.png: canvas enter/zoom controls were not keyboard reachable in capture, so V27/V28/V29 are not judged visually fix: rely on `tests/visual/gallery-canvas.spec.ts`

**Not captured:** /: home hexagon reveal reuses the scroll module; covered by rooms and meetings captures

**Kept local:** history-phone.png, history-desktop.png, history-desktop-frames-1-0ms.png: archival photo of real-looking people (historic, no names or contact data); keep local anyway

Images marked local stay on the build machine, in visual run `run-4` of this build.

## How it was validated
Held-out checks 3 of 3 pass; 33 of 34 Done-when lines pass (1 unverifiable, above). check and build:check pass; factory tests 295 pass, 1 known failure from main. 8 visual spec files: 92 pass, 2 load-flaky scroll-enlarge-snap cases pass on rerun.

## Post-deploy monitoring
No additional operational monitoring required: changes ship through a tagged bundle and head CSS, and nothing goes live until the footer URL changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

## Already failing before this build

Red on `8644912`, before this build's changes. The final check ignores a failure below while its message stays the same and this build does not change its file. It cannot tell a new fault that gives the same message.

- `pnpm test:factory`
  - `area notes and service notes are at most 4,000 bytes`: `Expected values to be strictly deep-equal:` in `tests/factory/docs-cleanup.test.mjs`
