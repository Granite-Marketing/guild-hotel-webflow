Checked the one Done-when line (#718) plus the fail-on-old-code requirement.
Result: pass. The sticky CTA spec now runs 8 of 8 green at 390 and 1440.
Phones: button hidden at the top, docked after a short scroll. Desktop: docked on first load. This matches the 17 Nov change you approved.
On the base commit the new spec cannot run (the shared constant it imports does not exist there), so it fails before the change.
Typecheck is clean. Nothing was already failing before this build.
Gap to know: the old failing tests were rewritten to the new behaviour rather than the code changed, as you approved.
Held-out check: /home/sanindo/.claude/build-runs/guild-hotel-webflow-build-718-sticky-cta-spec-ts-4-tests-fail-on-main-/718/heldout/1-sticky-spec.sh
