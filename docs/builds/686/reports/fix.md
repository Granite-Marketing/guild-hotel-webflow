# Fix report (visual round 1)

- The one finding: the press address on /press did not look like a link in the screenshots.
- Cause: the screenshots were taken of the live site running the current released script, not this build. The address is there and this build already turns it into the outreach link.
- Proof: I loaded the four live staging pages with this build's script swapped in, at phone and desktop width. /press shows outreach@oramhotels.com linking to the outreach inbox with subject "Guild Press Inquiry"; /contact, /guidelines and /legal show the same with their own subjects. No old address is left in page text.
- No code changed. Typecheck and the 232 module tests pass.
- At merge: nothing new; the four assumptions already on the build still stand.
