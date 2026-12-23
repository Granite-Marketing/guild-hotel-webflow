# Implement: spec #876

The orphan script (V37) is built and merged on the build branch: the last two words of every paragraph and heading now stay together, so no line ends on one word.
Its tests pass, including a check that line-masked headings still reveal line by line with the joined words together.
To make that work, every line-mask, hero and script text split now keeps the joined words as one word. That touches shared animation code; the existing animation tests still pass.
Two gaps are filed as a follow-up (#890): sliders and hover text that split text themselves, and copy that changes when someone presses Day or Night.
The live check on /rooms, /offers, Zuma and Garden Terrace needs a release to staging after merge.
At merge: answer the 4 assumptions, mainly whether to release to staging.
