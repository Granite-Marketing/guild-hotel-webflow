# Mobile feedback from Omar, In Progress cards, 28 November 2026

Source: Trello board export `Guild-Dev-QA` (downloaded 30 Nov), list **In Progress**, cards labelled MOBILE. Omar added a checklist or comments to each on 28 Nov after reviewing our last mobile round. Every item below quotes his words, then our reading.

Scope set by Stephen (30 Nov): "In Progress and mobile only". The other In Progress cards (animations, CTA hexagons, SEO, content, fonts, video, CMS questions) and the To-Do lists are a separate round.

Standing rule for this round (Todoist, 26 Nov): desktop must not change when fixing mobile. Items whose ask is copy, a link or a behaviour that only exists at every width are marked **all widths**.

Images: none attached to these cards. Omar's main-nav design update (N4) has not arrived yet.

## Home (card #52)

### N1. Meetings & Events venues auto-scroll on mobile
- **Omar:** "meetings and events - can we auto-scroll through the council boardroom, etc with the background change (since we dont have a tap to change)"
- **Reading:** on phones, step through the venue rows on a timer, changing the background image with each one.

### N2. Newsletter fields animation
- **Omar:** "newsletter fields animation is a bit glitchy"
- **Reading:** the fade-in of the newsletter fields (added in the 17 Nov round) jumps or flickers. Investigate, then smooth it. Taste item.

### N3. Wellness carousel auto-scroll
- **Omar:** "wellness caroulel on homepage (and wherever else this is used) can we have on auto-scroll every 3s"
- **Reading:** the wellness carousel advances every 3 seconds on every page that uses it.

## Global (card #51)

### N4. Main nav fits the screen height
- **Omar:** "main nav: should fit 100%vh, Ill send a slight update to the design for your reference"
- **Reading:** the open mobile menu is exactly one screen tall (use `svh`, per the mobile hero rule). The design update is still to come.

### N5. "Reserve a table" arrow in the sub-nav
- **Omar:** "'reserve a table' in subnav - arrow to be optically aligned with text, and use the other arrows we are using on the site (ex back to rooms)"

### N6. Sticky "Book" button opens the Book menu
- **Omar:** "the book button you see on mobile homepage is a sticky 'book' button, which should open the book navigation (F&B, events, etc)"
- **Decision (Stephen, 30 Nov):** the button's link is one setting for every width, so the desktop hero "book your stay" button also opens the Book menu now instead of going to /rooms. Stephen: "Yes, keep it" (**all widths**; overrides the round's "desktop must not change" rule for this item).

## Rooms (card #53)

### N7. "our recommendations" lowercase
- **Omar:** "'our recommendations' to be lowercase"

### N8. "Back to the quiz" visible in the All Rooms pop-up
- **Omar:** "see all rooms modal - back to the quiz should be visible."

### N9. All Rooms pop-up spacing and category size
- **Omar:** "we can reduce padding between rooms and room categories ('all', 'rooms' 'suites') - and make the categories same font size."

### N10. Selected category underlined
- **Omar:** "selected category needs to be underlined"

### N11. Less space above "see all rooms"
- **Omar:** "reduce padding between room recommendation and 'see all rooms'"

### N12. Room dimensions shown twice
- **Omar:** "some rooms and showing the dimensions 2x, which is breaking the layout"

### N13. "The neighborhood" script text cut off
- **Omar:** "'the neighborhood' component - the script text is cut off at the bottom of the 'g', the container needs to be slightly larger in heigh so its fully visible"

## Room detail (card #54)

### N14. "discover other rooms" on one line
- **Omar:** "can we we reduce the font size of 'discover other rooms' on mobile by about 2-4px so its on one line"

## Dining detail (card #56)

### N15. "group dining and events" lowercase
- **Omar:** "'group dining and events' to be lowercase"

### N16. Gallery superscript numbers
- **Omar:** "gallery component - superscript #s to appear before the text, currently they are already visible before the captions"
- **Reading:** the numbers should reveal on scroll just before their caption, not sit visible before the caption reveals. Taste item (timing).

## History (card #57)

### N17. Hero line break
- **Omar:** "hero: bright on second line (mobile)"
- **Reading:** "bright" starts the second line of the hero heading on phones, done with max-width, not a line break.

### N18. Less space around the George Marston text
- **Omar:** "reduce padding between george marstone text above and below"

### N19. Remove "the founder"
- **Omar:** "remove 'the founder' from george marston text" (**all widths**, copy)

### N20. Less space above "Discover the property"
- **Omar:** "reduce padding above 'discover the property' by about 25%"

## Meetings (card #58)

### N21. Venue pop-up image landscape
- **Omar:** "modal venue image: landscape as mentioned above" (the card says this was done; he still sees it portrait)

### N22. Venue pop-up carousel auto-scroll
- **Omar:** "modal venue images carousel: autoscroll"

## Arts (cards #64 and #50)

### N23. "Art" in the footer
- **Omar:** "'art' is missing from the footer" (**all widths**, link)

### N24. Gallery canvas full height
- **Omar:** "canvas of gallery needs to be full height"

### N25. Sticky back control in the art pop-up
- **Omar:** "arts modal: arrow+back to stay sticky when scrolling vertically in modal"

### N26. "Filter by" sub-nav animation
- **Omar:** "filtery by: can we make this subnav animation same as the gallery, feels somewhat smoother?" Taste item.

### N28. Back arrow optically centred
- **Omar (card #50):** "on the art page, open modals, the back arrow needs to be dropped down a few pixels to be optically centred to the text"

### N29. Art piece to artist without a second pop-up
- **Omar (card #50):** "when going from art piece > artist (opening oceano, then clicking eva strauble) - can we keep the modal open and just animate the text and image in? instead of opening another modal?"

## Corporate (card #66)

### N27. "Why teams choose the Guild" on two lines
- **Omar:** "why teams choose: break into 2 lines, choose on second line"
- **Reading:** done with max-width, never a line break in the text.

---

# Added 30 Nov: the other In Progress cards Stephen pulled in

Stephen (30 Nov): "Let's actually add these tasks too", for the cards Arts/Gallery Animation, Subnavs/Desktop Menu, Hexagonal Shapes SVGs (N28, N29 above), General Text/Image Scroll Animation, Desktop-CTA-Buttons and Packages. These are desktop and mobile; the "desktop must not change" rule does not apply to them.

## Gallery canvas (card #34)

### N30. Dark background and overlay like Arts
- **Omar:** "on gallery page canvas component, lets make it like the arts page. as in dark background, and dark overlay - with the white overlay its a bit offputting and causes issues with the logo/nav."

### N31. Hand pointer
- **Omar:** "also lets use the pointer from the art page (hand pointer) vs the one currently in the gallery (zoom pointer)"

### N32. Script text and paragraph under the hero
- **Omar:** "lets add a script text + paragraph component before the gallery and under the hero (like some of the other pages)"

## Hero, nav and Book a table (card #48, comments)

### N33. Hero load order
- **Omar:** "the hero glitch is still happening" and "(hero) - load the image (dissolve in) then nav, then h1/text"

### N34. Book a table order
- **Omar:** "mentioned in the video the sort order of the book a table items on the nav (book a table) has that been done?"

### N35. Book a table hover image
- **Omar:** "on book a table, hovering over the individual F&Bs should change the left image"

### N36. "Back" centred to the x
- **Omar:** "optically center 'back' text to the 'x'"

## Smooth scroll (card #14)

### N37. Jittery smooth scroll
- **Omar:** "not sure what couldve affected it, but the smooth scroll its a bit jittery at the moment (11/28/2026)"
- **Reading:** investigate first: what changed around 25 to 28 Nov, reproduce, fix the cause. Taste item.

## CTA hexagon buttons (cards #3 and #50)

### N38. Use Omar's SVG shapes
- **Omar:** "still some issues on these (see attached) - please use the hexagonal shapes svg i provided in the other card. you can see the angled edges have some inconsistencies/additional inline"
- **Images:** `images/2026-11-28/n38-omar-cta-hexagon-edges.webp` (bug), `cta-fill.svg`, `cta-outline.svg`, `sub-nav-base.svg` (Omar's shapes, 7px fixed corners).

## Packages (card #67)

### N39. Remove the bottom packages component
- **Omar:** "remove packages/offers componenet from bottom of this page as its not needed"

# Added 30 Nov: Stephen's staging review

## Nav logo (all widths)

### N40. Logo cut off on /arts while scrolling
- **Stephen:** "Seems to be a nav bug here as well" (three desktop screenshots of /arts, "The Guild Collection" section: the dark "THE GUILD HOTEL" logo loses letters as the page scrolls).
- **Cause:** the nav colour module counted the /arts gallery canvas photos, which sit hidden inside their clipped canvas, as photos behind the bar, so it switched the logo to cream over the cream background.
- **Images:** `images/2026-11-28/n40-stephen-arts-logo-top.webp`, `n40-stephen-arts-logo-cut.webp`, `n40-stephen-arts-logo-gone.webp`.

## Neighborhood sub-nav (all widths)

### N41. Bottom sub-nav in the same order as the page
- **Stephen:** "bottom nav here is out of order - dining should be last but right now it's first? Servies is second last but in menu it's last."
- **Reading:** the /neighborhood sections run arts, beyond downtown, services, dining; the sticky bottom sub-nav reads dining, arts, beyond downtown, services. Reorder the sub-nav links to arts, beyond downtown, services, dining (Designer).
- **Image:** `images/2026-11-28/n41-stephen-neighborhood-subnav-order.webp`.

## Nav over large photos (all widths)

### N42. "Book now" and the logo vanish over the History timeline photos
- **Stephen:** "menu bug on neighbourhood section as well" (two desktop screenshots of /history, the 2019 timeline photo: "book now" disappears and the logo is cut where the photo meets the bar).
- **Cause:** any photo wider than 60% of the screen turned the whole bar cream, so the part of the bar over the cream background beside a two-thirds photo went cream on cream. Now only a photo that reaches both page gutters covers the whole bar; others keep the nav cream across their own width.
- **Images:** `images/2026-11-28/n42-stephen-history-book-now-missing.webp`, `n42-stephen-history-logo-cut.webp`.
- **Decision (Stephen, 30 Nov):** over a near-white photo (the YMCA letterhead on the 1920s timeline), the nav goes dark instead of cream. Stephen: "Yes, dark over pale". This overrides his 26 Nov "all photos white" rule for near-white pictures only (average brightness above 0.6; the brightest real photo on the site is about 0.51).

## Room details alignment (all widths)

### N43. Room details line up with the title
- **Stephen:** "spacing here looks like there's an indent. Let's make sure it's aligned with the title" (All Rooms pop-up), then on the /rooms cards "it's too far left and not aligned to the title?", and "if something looks off eye always wins".
- **Fix:** the pop-up's details carried the site's default 8px list indent (removed). Each title and detail row then starts at the same edge, but the letters carry different built-in space (a "4" sits about 2px left of the "G"), so a small script lines each row up with the title's ink.

## Nav over light parts of photos (all widths)

### N44. Dark nav wherever the photo behind it is light
- **Found by:** the independent check, 30 Nov: over the lighter parts of ordinary photos (a pale courtyard wall, a beige ceiling) "BOOK NOW" stayed cream at 1.1 to 3:1 contrast on /history and /arts.
- **Decision (Stephen, 30 Nov):** "Yes, dark where light". Each nav group (menu and day/night, logo, Book now) is judged by the photo strip right behind it and turns dark where that strip is light (median luminance above 0.3). This overrides his 26 Nov "all photos white" rule and replaces the near-white-photo rule from earlier the same day.
- **Follow-up (Stephen, 30 Nov):** "The menu items colours are all mixed up within the same element" on /dining. Each group was judged on its own (on phones the icons were not measured at all) and the hero's 40% dark overlay was ignored. Now the whole bar takes one colour per photo, read through any see-through overlay on it (v1.3.41, v1.3.42).

- **Decision (Stephen, 30 Nov):** where a photo edge runs through a nav item (the /rooms logo, half over the dark red quiz panel and half over a pale photo), the colour splits exactly at the edge so every letter stays readable. Stephen: "Split at the edge" (v1.3.47; replaces the rule that gave a straddling item wholly to one side).

- **Reverted (Stephen, 1 Dec):** "things were so much simpler when images were cream and no images was darker. It's pretty broken at the moment" and "I can just change it where necessary". Back to the 26 Nov rule: the nav is cream over every photo and dark elsewhere (v1.3.48). The near-white photo rule (N42 decision), the per-item light reading (N44) and the split at photo edges are removed. Where one photo needs the dark nav, set `data-header-theme="dark"` on it in the Designer. The N40 and N42 photo-width fixes stay.

## Venue card descriptions (all widths)

### N45. Descriptions wrap narrow on some venue cards
- **Stephen:** "on dinings page why is this description narrow while the other isnt?", then "not just garden terrace - it's some of them" (phone screenshots of Garden Terrace and Solana Coffee).
- **Cause:** the card's text box sized itself to its own lines, so lines measured while the card animated in locked narrow. The header and text now take the full width (text still capped at 41.25rem), on every page that uses the venue card.

