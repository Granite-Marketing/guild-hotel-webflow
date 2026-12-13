Validation passed (verdict pass, 4 rows).
- Gallery canvas visual spec: 20 of 20 pass, including the three tests that were red on main.
- The fixes are mostly stale tests and fixture (zoom link now reads "zoom" with a level label, joystick replaced by tap-to-enter), plus a real layout fix so a lone photo never pushes a row past the overview width.
- New unit test for that fix fails on the old code. Three companion tests pass there too; they guard behaviour that was already right.
- Factory tests 295 pass, typecheck clean.
- Nothing for Stephen to decide at merge.
