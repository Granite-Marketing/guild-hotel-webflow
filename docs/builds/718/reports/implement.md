# Implement report, #718

The Reserve a table button code was right; its tests were out of date since your 17 Nov change.
The tests now check what you asked for then: on desktop it sits docked at its own spot from load, on phones it is hidden at the top and appears docked after a short scroll.
The test page now uses the same scroll distance as the live site, so the two cannot drift apart again.
All 8 tests pass; the new tests failed on the old test page, as they should.
Nothing changes on the live site. Nothing to decide at merge.
