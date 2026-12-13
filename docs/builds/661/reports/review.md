# Review, round 2 (delta f7bd0e6)

- Verdict: ready.
- The round 1 behaviour gap (a lone photo could push a gallery row past the overview width) is fixed, and a new unit test proves it: it fails on the old code and passes now (checked by running it against both).
- Two small leftovers remain in the visual test file, both cosmetic (a stray builder note and one missing label check). They do not affect what the issue asked for.
- Nothing for Stephen to decide at merge from this round.
