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

## P4. Retail and Arts & Culture slides

- **Stephen (first):** "So they should be separate collections or a component slot. If they only appear on one page, I would probably say just make it a component slot. I've asked the client and recommended that."
- Superseded by Stephen's newer words below (P4a, P4b): both become CMS collections, not component slots.

### P4a. Retail collection [1 image]

- **Stephen:** "this first image here, these actually might turn into pages for retail. Let's make a retail collection and do it that way. We might need to have a switch on whether it can or can't be a page, but for now, don't worry about creating any kind of retail page. Just hide the CTA until we get confirmation from Omar."
- **Stephen:** "Please mark that as an open question on which of these are turning into pages (open question for the ticket). When we finish the spec, we know that we need to ask a few follow-ups."
- **Reading:** new Retail collection feeds the retail slider; no retail template page yet; the slide button is hidden.
- **Open (follow-up for Omar):** which retail items become pages, and whether a "can be a page" switch is needed.

### P4b. Neighbourhood collection [1 image]

- **Stephen:** "for neighbourhood here, there's no CTA required, but the client might want to add quite a huge number of items. The thing is, we could make this a CMS collection. My only issue with that is reordering it becomes a pain in the ass if you're using numbers, so it's either that or a component slot. What do you think is going to be the easiest to manage at scale? We could actually use a CMS collection, then give them the ability to do the drag and drop. Let's just make this its own separate CMS collection. Now you have neighbourhood slides and retail slides, or whatever their current names are."
- **Reading:** new Neighbourhood collection feeds the arts and culture slider on /neighborhood, with no button. Order is set by dragging items (Webflow's custom sort on the list, as decided for Happenings in D13), not sort numbers.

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

## Build results (8 Dec, spec #626)

All five tickets are live on staging and checked; details in each ticket's closing comment.

- Gotcha: Webflow collection lists have no manual (drag) order. Sorts are a field, created/published/updated date, or random. Retail and Neighbourhood sliders sort by Created On, oldest first; a Sort Order field is the fix if editors need to reorder (waiting on Stephen).
- Gotcha: CMS bindings and conditional visibility cannot be written through the MCP ("Element is not inside a CMS context", even on template pages). Do them in the Designer UI. Filter props, prop values and removing elements work through the MCP.
- Gotcha: a component instance cannot take conditional visibility directly. Add a boolean Show Section prop bound to the root's visibility, then make the prop conditional on the instance.
- Gotcha: Webflow refuses (409) to delete a CMS field still bound anywhere, which makes a safe check that every binding was moved before deleting.
- Open for Stephen: Offers collection deletion (with its Slider option and Title as text switch); Meeting Venues Show On switches to the Show on pattern; Dinings Show switches; a topic for each package.
