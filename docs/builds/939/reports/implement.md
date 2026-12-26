All three code tickets are built, tested and merged into the build branch. Nothing is live yet.

- The menu bar now starts about 0.1 seconds, and the hero text about 0.3 seconds, after our code runs, always in that order.
- The logo and menu bar are army green over light sections, and map places are copper with the green ring.
- The accessibility and privacy buttons leave at the footer and come back above it. The first-visit privacy banner stays until it is answered.
- The gallery hint goes after the first drag, photo click, zoom or arrow key. The hint itself is added in the Webflow session.

To know at merge:
- A visitor using only a keyboard has to scroll back above the footer to reach the accessibility button.
- The start of our code is still held back about 1.5 seconds by the privacy service. That part belongs to the Webflow work, so the full speed-up is not here yet.
- Video heroes were tested on test pages only, because no staging hero I sampled has a video.
