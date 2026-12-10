Validated #706 (sticky Book button GM1, press excerpt script PR1) against the 13 Done-when lines.
Held-out checks: 7 press script tests and 2 phone/desktop browser checks, all pass. Builder's own press tests (30) and factory tests (218) pass; typecheck clean.
The new tests fail on the old code, so they prove the change.
Four tests in the existing sticky-cta spec fail, but they fail identically on main (known red, not this build).
Not mechanically checkable: the scroll distance before the button appears (taste). It is set to the hero's height.
Console check ran on the test fixture, not the live home page. Check / on staging by eye at merge.
No implementation gaps found.
