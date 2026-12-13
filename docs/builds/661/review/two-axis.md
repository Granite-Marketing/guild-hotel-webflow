# Two-axis review (inline, round 1)
## Standards
- No canon or CLAUDE.md violations found. Module keeps one named export with early return; docs updated in runtime-modules.md as the area rules ask. No new dependencies. No em dashes in changed copy.
- Exit control is triggered with dispatchEvent('click') because the unstyled fixture puts it off screen; justified in a comment, not a loosened assertion on behaviour under test.
## Spec
- Zoom and filter tests: stale (asserted the visible level text; the reset link reads "zoom" since Figma 19 Nov). Now assert aria-label. Correct call.
- Touch test: joystick retired by Figma 19 Nov; replaced by tap-to-enter journey (gated swipe does not move board, enter, drag, exit). Correct call; the old touchAction and joystick-edge assertions go with the retired feature.
- Fails on old code: the existing "board fits at 0.5" assertion fails on old packRows (rows could exceed 2x window). The module fix makes it pass. Met, with gap R1 for some photo counts.
