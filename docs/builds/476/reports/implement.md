# Implement: build 476

All seven code tickets are built and merged; every check and test passes.
- Fixed: venues and wellness carousels step every 3s on phones, venue pop-up photos auto-advance, caption numbers rise with their captions, the "neighborhood" g is no longer clipped, Arts pop-ups keep back pinned and centred, art piece to artist swaps in place, Arts and Gallery canvases fill the phone screen, Gallery shows the hand pointer, hero loads photo then nav then text, hexagon submit buttons use clean 7px corners, Book a table swaps the photo on hover.
- Fix round 2, scroll jitter (N37): found and fixed. Since 26 Nov a few style rules made the browser restyle the whole page whenever text was split during a scroll, and the smooth-scroll library did the same each time scrolling started or stopped. Those rules are rewritten and the library no longer does it. In tests, slow frames on the home page dropped from about 40 to about 20 on desktop, and on phones from about 30 (this build before the fix) to about 4, with no visible change to any page.
- Not reproduced: the newsletter fade (already one smooth fade).
- Already right: Arts filter motion matches Gallery; anchor hexagon buttons were already 7px.
At merge: two CSS files (Gallery canvas, Button styles) live in Designer embeds, so they must be pasted in the Designer session for those three fixes to show on staging.
Decide at merge: hero timings (and a brief dark moment before the photo dissolves), plus the small timing choices in the assumptions list.
