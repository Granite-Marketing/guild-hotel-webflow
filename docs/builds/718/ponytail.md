verdict: ship

What this change does: The Reserve a table button tests were out of date. On 17 Nov the code stopped showing the button on load on phones, but the test page still asked for the old behaviour. The PR updates the test page and the tests to the 17 Nov behaviour and shares the 120px scroll value between the live code and the test page. Live behaviour does not change.

Must fix: nothing.

Should fix: nothing.

Nice to have:

1. **Phone test does not check "still hidden just under the threshold"** (`tests/visual/sticky-cta.spec.ts`, phone test)
   - **What this is:** The phone test checks hidden at scroll 0 and docked at 200px.
   - **Problem:** If the threshold broke into "show after 1px", the test would still pass.
   - **Fix:** Add one step: scroll to about 80px, expect hidden, then go on to 200px.
   - **If we skip it:** A wrong threshold would go unnoticed. Low risk, the value is a one-line constant.

2. **Test page is not type-checked** (`tests/visual/fixtures/*.ts`)
   - **What this is:** The old test page passed an option that no longer exists, and nothing complained.
   - **Problem:** The same drift can happen again. This PR fixes the symptom, not the cause.
   - **Fix:** Include the fixtures in `pnpm run check` (separate follow-up, already noted by review in issue 786).
   - **If we skip it:** Another silent drift later.

Checked: the live call in `src/index.ts` still passes 120 (now via the constant); the fixture mirrors it; the refresh test gained a docked check, so no assertion was loosened. The 100vh desktop hero matches the live hero per the repo's own notes. The extra export in the module is harmless.

Lean: -0 lines possible. The PR also commits about 30 build artefact files under `docs/builds/718/`; that is the pipeline's normal output, not code.
Not checked: I did not run the spec myself; I relied on the review and validate reports (8 passed).
Verdict: Ship.
