All three code tickets are built and merged on the build branch, and every check passes apart from the one test that was already failing.

1. Rooms quiz: the large group line is gone from the code and tests.
2. Booking buttons: the old custom code and its CSS are removed. Release this only after the Designer switch to native links is live on staging, or unlinked buttons would show.
3. Anchor links: the cause was the scroll aiming once at click while late content pushed the target down, plus long scroll times. They now arrive in under a second at phone and desktop widths and land at the nav edge. The subnav tabs get the same quicker scroll.

At merge: the page map docs were refreshed from staging, which adds unrelated changes to the page map.
