# Implement report, build #706

Both code tickets are built, tested and merged on the build branch.

- Sticky Book (phones): any element carrying the new sticky Book marker docks bottom-centre after the hero, hides at the booking section and footer, opens the booking menu, and never shows on desktop. It does nothing on staging until the Designer work places the component on the home page.
- Press sentences: a local script lists the 58 press cards with no real sentence, proposes one copied word for word from each article into a review sheet, and only writes approved rows; publishing needs its own flag. A dry run found 23 sentences; most of the rest are blocked sites waiting on a Zyte key, which is not set on this machine.
- At merge: six assumptions to confirm, chiefly that the approved sentence replaces the outlet name on the card, and that tablets also get the sticky button.
- Four older sticky button tests already fail on main, unrelated to this build; filed as issue 718.
