# Review, round 2

Ready. The one fix since round 1 is correct and broke nothing.

- Fixed: a right-click or ctrl-click on a video carousel no longer leaves it stuck on that slide. Holding a finger on it still pauses it, as it should.
- Still open, minor: three rare kinds of section link have no automatic test. Visitors cannot notice this.

Tests: all 33 video carousel tests pass. The other tests were not run again, because the fix does not touch their code.
At merge: check on staging that a cmd-click on a section link opens a new tab, as tests use a stand-in for Webflow's own script.
