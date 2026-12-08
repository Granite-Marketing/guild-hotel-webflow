Validation passed: 5 of 5 checks.

- All 14 rooms on the live Rooms collection now hold one size each; none show two (0 of 14).
- Staging /rooms shows each size once, as one range (for example "180‑206sqft / 16‑19sqm").
- The cause was doubled content in the CMS (the copy upload joined two sizes). The write path now collapses them, so a new room cannot repeat it.
- The diff changes only scripts, a test and docs. No template or site code changed.
- Factory suite: 214 pass, 0 fail. The new test could not run on the old code.
- Limit: I checked content and the staging HTML, not pixel layout at 390 and 1440. The builder's survey records 2 lines per card.
