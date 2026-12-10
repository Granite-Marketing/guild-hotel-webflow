head: 2ce8fd25c2ee8bb9142c6439e25a56011d7786e8
verdict: pass
attempt: 1

| Done-when | Check | Result | Failure message |
|---|---|---|---|
| One command opens Home and given paths, 390 and 1440, exits non-zero on page or console error | heldout/1-staging-check.sh against local server: clean exit 0 with "Passed: 4 page loads"; throws and console pages exit non-zero | pass | |
| Each failure names page, width, error text | "FAIL /throws at 390", "FAIL /throws at 1440", "boom-uncaught-XYZ", "FAIL /logs at 390: console error: console-bad-ABC" | pass | |
| Noise ignored only via short committed list with reason | unlisted-source, no-reason and first-party entries all refused; committed list has 2 entries each with a reason | pass | |
| Test proves fail on throwing page, pass on clean | node --test tests/factory/staging-check.test.mjs: 9 pass | pass | |
| Notes say to run it on staging after each change | grep "pnpm staging-check" in native-pipeline.md and webflow.md; package.json script present | pass | |
| new tests fail before the change | tests/factory/staging-check.test.mjs on base commit: 0 pass, 1 fail (imports missing script) | pass | |

Known-red on base: none observed in the touched test area.
