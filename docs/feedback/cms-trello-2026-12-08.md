# CMS questions and fixes, Trello video round (8 Dec 2026)

Source: Omar's Trello video "CMS Content Questions and Fixes Overview" (18:15), screenshots by Stephen.
Images: `docs/feedback/images/2026-12-08/` (`refs.json`). Item ids C1 to C10.
Rooms quiz notes from the same video are not in this round (Stephen deciding separately).

Each item: Stephen's words verbatim, then the reading.

## C1. Art Collection: Settings - Type and Settings - Category [1 image]

- **Stephen:** "for the Arts collection, why do we have settings type and then settings category? What is the purpose of this? One of them is a multi-reference field, the category, which is what should be shown in the filter menu, so we should only have one, if I'm not mistaken. Please explain why we have two. That's confusing."
- **Reading (live CMS, 8 Dec, 19 items):** two fields doing two jobs that overlap. `Settings - Type` (Option: Painting, Photography, Sculpture, Artists) is only used as an "is this an artist?" flag: 8 items are Artists, the 11 artworks leave it empty, and nobody uses Painting/Photography/Sculpture. `Settings - Category` (reference to Art Categories) is the one that drives the filter tabs, and it is empty on all 19 items. Answer: Type exists only because artists and artworks share one collection (M34 hides artists from the grid by it). Resolved together with C2.

## C2. Art Collection: "Pick an Art Piece" for the artist [1 image]

- **Stephen:** "he finds \"pick an art piece\" to be confusing, having the art pieces in the same collection as the artists. How difficult would it be to rebuild all of our filters on our grids and all the architecture if we were to create an artist collection? Because if that's going to be really, really tricky, then we can maybe push back on this."
- **Reading:** effort is moderate and almost all Webflow, not code. Code touches one thing: the art-piece-to-artist in-place swap (`src/utils/modals.ts`, `is-art-piece` combo class), which keeps working if the artist pop-ups keep that class. Webflow work: new Artists collection (name, portrait, bio), move the 8 artist items, repoint Pop-up - Artist on the 11 artworks, add a second Collection List on /arts that renders the artist pop-ups, drop the grid's Type filter, then delete Settings - Type (which answers C1). The byline can then come from the artist's name. Decision: Stephen.

## C3. Rename Media collection [1 image]

- **Stephen:** "change the category name from \"Media\" to \"Individual Page Media\" so it's clearer. That's what this is for."
- **Reading:** rename the CMS collection "Media" to "Individual Page Media" (display name only; the slug stays so nothing bound breaks).

## C4. Jitter scrolling past the reservation embed [1 image]

- **Stephen:** "as the user is scrolling past this section here, it's jittering. This is probably because it's an iframe with a fresh URL within it. I think there is a way in Lennus to ignore iframes so it doesn't do that. Let's please investigate this embedded widget and make sure that we are aware of this for any future embedded widgets."
- **Reading:** code. Lenis' own stylesheet stops iframes catching the wheel while scrolling (`.lenis.lenis-scrolling iframe { pointer-events: none }`), but N37 removed the `lenis-scrolling` class from `<html>` (`src/utils/lenisRootClass.ts`), and the site has no iframe rule, so the wheel stalls whenever the pointer crosses an iframe. Fix in the shared smooth-scroll code so it covers every iframe on every page (future embeds included) without bringing back the whole-page class toggle N37 removed. Record it in `src/utils/CLAUDE.md`.

## C5. Dining: group dining block editable from the CMS [3 images]

- **Stephen:** "these three images need to be edited inside of the dining collection. We need to make sure that the text here, as well as the images, are editable, and if no text is set, it should just use the text that's there right now. Then just make sure that there is a link to inquire. That's either going to be a link to the booking widget or to a fresh URL in a new page, I think. Just bear that in mind. Also, please, for group dining headings and section headings, why are you using multi-line text? It should be single-line. Let's be intelligent with what we're using so the intent is clearer. It also looks like you've left a description: \"bind to image trio text heading component prop header.\" You're writing jargon that's confusing. Let's please remove that description if you can."
- **Reading (live CMS):** today only the heading is a CMS field (`Group Dining - Heading`, multi-line, jargon help text). Paragraph (lorem "Vivamus consequat..."), the three images and the ENQUIRE link (`#`, dead) are fixed on the Dinings template, the same on all 5 venues. Build: add Dinings fields for the text, three images and the enquire link, bind them in the Image Trio Text instance, make the heading single-line, give every new field plain help text and remove the "Bind to..." text. Default: copy today's heading, text and images into all 5 items so nothing changes on screen. Enquire link defaults to the venue's own booking section; the field accepts a page or booking URL.

## C6. Conditional visibility across the CMS [1 image]

- **Stephen:** "This is a general comment on the CMS. We need to make sure that we have conditional visibility on most of the elements because, if you have a look at this, it's showing \"no image, no content found.\""
- **Reading:** live, the Dinings template's gallery list (Media via Gallery - Media) shows "No items found." on Garden Terrace and Pool Lounge, whose galleries are empty. Build: on every CMS template and every page with a Collection List, hide the empty state (or the whole section when its list is empty), and hide each element bound to an optional field when the field is empty. Rooms and Wellness Experiences templates have the same gallery pattern and are in the sweep.

## C7. Dining: Page Colour dropdown [1 image]

- **Stephen:** "on dining, why are we using page colour as a dropdown? Should it not be an actual colour selection swatch? Let's discuss this before we lock anything in. Why have you done it this way? The client would also like a version of the burgundy colour as well, if possible, if we do stick to the dropdown menu options, which I'm happy to do, by the way, just to keep it easy."
- **Reading:** why a dropdown: the colour switches between whole designed hero versions (two hidden Collection Lists, one Navy, one Olive), each with its own text and button colours. A free colour picker would let editors pick off-brand colours and could not change the matching text and buttons. Stephen is happy to keep the dropdown. Build: add Burgundy as a third option with its own hero version in the site's existing burgundy.

## C8. Meeting Venues: Show On switches [1 image]

- **Stephen:** "for meeting venues, what does it mean by \"show on meetings\" or \"show on legal and corporate\"? What's the purpose of this settings switch? It's confusing. If it is necessary, we should probably add some kind of a description. Maybe this is where they appear within the website, so you can show it on the different pages for meeting venues. The thing is, it's a hotel, so they probably won't expand, and a switch would be okay here. Let's please make sure there's an actual description for a field when the intent is ambiguous."
- **Reading:** the switches choose which page lists the venue: Meetings shows council boardroom, garden terrace, one america plaza, lobby bar; Legal & Corporate shows council boardroom and the three conference centres (council boardroom is on both). Keep the switches; add help text: "On: this venue appears on the Meetings page." and "On: this venue appears on the Legal & Corporate page." Stephen's rule for all fields: every field whose purpose is not obvious from its name gets plain help text, and no help text uses developer words (bind, prop, component, template, slug).

## C9. Meeting Venues: Pop-up - Features [1 image]

- **Stephen:** "for pop-up features, he did ask for it to not be a multi-reference field and for it to just be a rich text field, which we can probably do. I guess the reason why we did it this way is because there might be some commonalities across the different meeting venues, so it makes sense to just create consistency. I have pushed back, but I just want you to be aware of this and to know that we need to wait for this question answer from Omar."
- **Reading:** waiting on Omar. Out of scope for this round; no change.

## C10. Dinings: gallery media multi-reference not saving [no image]

- **Stephen:** "Omar mentioned he was having issues inside of the dinings when he was adding the multi-reference fields for the gallery media. He said that it wasn't saving correctly, but that's an issue with Webflow. I'm going to tell him to take it up with Webflow if it keeps on happening, but I just want you to be aware of it so we can track it and check it off."
- **Reading:** tracked only, no build. Check off once Omar confirms it no longer happens (or Webflow answers).

## Outcome (build of 8 Dec, tickets #599, #600, #601)

All live on staging, published once on 8 Dec. Checks ran headless at 1440, 991, 800, 650 and 390.

- **C1, C2 (#599):** Artists have their own collection (🎨 Artists, 8 items, same slugs). Art Collection has no Settings - Type; Settings - Category is its only filter field. /arts: all 11 artworks open, "by ..." opens the right artist in place, Back returns, no console errors, at 390 and 1440. Settings - Category is empty on every artwork today (no filter uses it yet).
- **C3 (#601):** collection renamed "🖼️ Individual Page Media" (singular "🖼️ Individual Page Media Item"; slug stays `media`). Galleries still show their media on Zuma, Lobby Bar, Mindful Dining, Cozy King and Guild Double.
- **C5 (#600):** group dining block fields added and prefilled on all 5 venues, heading single line, text multi line. Proof: Zuma's heading changed in the CMS showed only on Zuma, then restored. Enquire goes to `#booking` (Zuma: its OpenTable link).
- **C6 (#601):** "No items found." hidden on every list (Dinings 2, Rooms 4, Wellness 1). Gallery sections hide when Gallery - Media is empty: each Gallery instance on the Dinings, Rooms and Wellness Experiences templates is wrapped in a Div with the rule "Gallery - Media is set". Crawl of 306 URLs after publish: no page shows an empty list. Garden Terrace, Pool Lounge and Wellness Events now render no gallery.
- **C7 (#600):** Page Colour offers Navy, Olive and Burgundy. A third hero list (filter Page Colour = Burgundy) uses the Split variant "Burgundy Dining". Proof: Garden Terrace set to Burgundy showed a burgundy hero (rgb 74, 18, 23) with readable text and button at 390 and 1440, then restored to Olive.
- **C8 (#601):** both Show On switches have the agreed help text. 21 help texts with developer words rewritten, 37 unclear fields given plain help text.

Extra items (Stephen, 8 Dec: "Yes, add them"):

- **D17:** the floating CTA on Packages, Happenings, Blog Posts and Wellness Events templates shows only when "CTA - Button Link is set". Proof: Fly In and Unwind with text and no link showed no button, then link restored.
- **Alt text:** the 79 CMS images without alt now have one. /meetings and the home page show no image without alt. Other visible images without alt: one hero asset on /wellness-experiences/wellness-events and one on /packages/fly-in-unwind (static images on the templates), and two image slots on /wellness-experiences/wellness-events bound to empty fields.
- **View Floorplan:** new Rooms file field "Description - Floorplan"; the link is bound to it and hides when no file is set. No room has a file, so the link is hidden on every room page. No URLs were invented.
- **Typo fixed:** a press item's publication read as an article title; now "Architectural Digest".

### Follow-up after the independent check (8 Dec)

- **C8, all collections:** the site has 25 collections, not 26. The first sweep left 62 fields without help text in 15 of them (section fields such as Hero, Intro, Card, Pop-up, Body). All 62 now have plain help text saying where the field shows on the page. API audit after: 262 fields (Name and Slug aside), none without help text, none with developer words or em dashes.
- **C7, Burgundy seen live:** done before the check, without a site publish. Garden Terrace was set to Burgundy through the live item update, which re-renders that page. The published page used the Burgundy Dining hero (rgb 74, 18, 23) with readable text and button at 390 and 1440. It was then restored to Olive and checked the same way.
