# Review, round 1

The orphan script does what the ticket asks: tests pass (factory 7 of 7, browser 6 of 6), it runs before every text-splitting module and leaves links, ignored text and single words alone.
Three things to fix before release, all small:
1. When a visitor switches day/night, the swapped text loses the joined last two words.
2. Two animations that split text on their own (hero slider titles, hover image list) may undo the join.
3. The setting that keeps the join through animations now applies to every animated heading; nobody has checked headings with stray line breaks or double spaces.
One doc gap (P3): the module's attributes are not described in the module reference.
For Stephen at merge: the four live pages (rooms, offers, Zuma, Garden Terrace) can only be checked after release.
Verdict: fix-first. Detail: docs/builds/876/review.md.
