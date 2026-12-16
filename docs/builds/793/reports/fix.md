# Fix, round 1

- The one listed finding is fixed: right-clicking or ctrl-clicking a video carousel no longer leaves it stuck on that slide. Commit 72cec5e.
- One difference from the reviewer's wording: the new release applies to a mouse only. A long press with a finger can open the same browser menu while the finger is still down, and the slide should stay put then.
- Three tests added. The right-click and ctrl-click ones failed on the old code; the finger one fails if the release applies to touch too. All 33 carousel tests, the preflight and the type check pass.
- The clicks are simulated in the tests; a real browser menu was not tried.
- The formatter could not run: the repo has a Prettier config but Prettier is not installed. The edit follows the existing style.
- The same fault sits in older code (image stacks, media tabs, offers slider). Filed, not fixed here: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/812
- Nothing new for Stephen to decide at merge.
