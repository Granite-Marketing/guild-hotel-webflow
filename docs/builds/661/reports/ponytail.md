Ponytail read PR 781 once as a final check. Verdict: ship.
- No must-fix findings. The row-packing change is correct and has a unit test that fails on the old code.
- One should-fix: the unit test lifts the function out of the source by text, which is brittle. Not blocking.
- One nice-to-have: delete a leftover "MUTATION" comment in the visual test.
- Not run by me: the visual tests.
- Full review: docs/builds/661/ponytail.md, posted on the PR.
