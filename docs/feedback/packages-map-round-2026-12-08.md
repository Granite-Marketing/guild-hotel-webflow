# Packages, offers and home map round (8 Dec 2026)

Source: client feedback relayed by Stephen on 8 Dec, after the CMS Trello round (C1 to C10). Images in `docs/feedback/images/2026-12-08b/` (`refs.json`). Item ids P1 to P7 and M1.
Status: notes only. Not planned or built yet; this goes through /ship-spec.

Each item: Stephen's words verbatim, then the reading, then what is still open.

## P1. Offers and Packages become one collection [no image]

- **Stephen:** "The client has provided more feedback around offers and the offers and packages. They should actually only be one collection, and it should be the packages page that wins. Put all the current offers inside of the packages page."
- **Stephen (on the 15 current offer slides, most of them placeholder repeats):** "Yes" (move only the real ones, drop the duplicates).
- **Reading:** Packages is the surviving collection. Real offers move into Packages; placeholder duplicates ("save on 5+ nights", "wellness staycation" repeats) are dropped. The Offers collection is retired once nothing reads it.

## P2. A "Show on" pages field filters which packages each page shows [no image]

- **Stephen:** "What we're going to have to do is create a multi-reference field for pages, and then we're going to use that multi-reference field as a filter to only show certain offers and packages on certain pages. Maybe on the homepage, we have our featured or whatever, and then on some of the other pages, they're going to be filtered. When we go to the packages pages, that's where it's going to show you all the available offers and packages."
- **Reading:** Webflow cannot reference static pages, so a small collection of page names (Home, Wellness, and so on) is needed for the multi-reference. Each slider filters Packages by its own page; /packages shows every package.

## P3. Topic vs Topic Label, and a sweep for duplicate fields [1 image]

- **Stephen:** "And then we have the same bug inside of settings for packages. What's the difference between a topic and a topic label, and why is one of them a dropdown and one of them a rich text, a multi-reference field? It's confusing. Please check for any other instances of this weird, confusing syntax, and let's get rid of it."
- **Reading:** Settings - Topic (reference to Topics) builds the /packages tabs; Settings - Topic Label (option, same values) sets the small label. Keep the reference, label reads the topic's name, delete the option. Happenings and Blog have the same pair. Then sweep every collection for duplicate or confusing fields.

## P4. Retail and Arts & Culture slides [no image]

- **Stephen:** "So they should be separate collections or a component slot. If they only appear on one page, I would probably say just make it a component slot. I've asked the client and recommended that."
- **Reading:** they are not packages. If each slider appears on one page only, its slides become a component slot on that page (no collection); otherwise separate collections.
- **Open:** waiting on the client's answer to Stephen's recommendation (component slot).

## P5. Package calls to action open the package's own page [1 image]

- **Stephen:** "the calls to action here should actually take you to the internal page."
- **Reading:** on the offers and packages sliders (seen on /wellness), "Discover more" opens that package's own page on the site, not a general page. Follows from P1 (each slide is a package with a page).

## P6. Package pages hide empty fields [no image]

- **Stephen:** "For the packages page as well, we need to make sure we have that conditional visibility. If no text or images are set, then those fields should be hidden when you click on a package."
- **Reading:** on the Packages template, every element bound to an optional text or image field hides when that field is empty.

## M1. Home page image becomes the neighbourhood map [1 image]

- **Stephen:** "The client was unable to create the animation for this on the homepage, so we actually need to replace it with the neighbourhood, like the map. The only thing is the filter collection. The office locations are going to probably be different, so we are going to have some kind of way of showcasing certain items on certain maps."
- **Reading:** the home page section that was meant to animate is replaced by the neighbourhood map component (as on the neighbourhood page). Map places need a way to say which map they show on, so the home map shows its own set.
- **Open:** how places are chosen per map (likely the same "Show on" pattern as P2); which places the home map shows.
