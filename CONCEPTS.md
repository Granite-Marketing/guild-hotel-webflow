# Concepts

> Shared domain vocabulary for this project — entities, named processes, and status concepts with project-specific meaning. Seeded with core domain vocabulary, then accretes as ce-compound and ce-compound-refresh process learnings; direct edits are fine. Glossary only, not a spec or catch-all.

## Scroll effects

### Mask reveal

A scroll effect where a photo or video is already at its final, full size and only a clipping window over it animates, so more of the same picture comes into view without the media ever scaling, moving inside its window, or being swapped for a copy.

The window may travel (for example a card sliding to the centre) as long as the media travels with it; zooming or cross-fading the media to fake the reveal is not a mask reveal.

### Line mask

A text entrance where each line of a heading or paragraph slides up from behind its own hidden edge, played as one timeline after the related mask reveal completes and reversed when the reader scrolls back.

### Script reveal

The entrance for headings set in the handwritten script font: each line is uncovered left to right like a pen stroke, so the words appear to draw themselves in, and it plays in reverse when the reader scrolls back above it.

A script heading is never given a line mask, even when the section around it uses one; the client expects every script heading to draw in the same way.
*Avoid: script mask, handwriting animation*

### Hexagon scroll mask

A mask reveal whose window starts as the brand's chamfered hexagon frame inset on the page background and opens as the reader scrolls; on phones it ends full screen, edge to edge with no frame, while on larger screens it keeps the chamfered inset frame.

Every hexagon scroll mask on the site behaves the same way, so a change to one is a change to all of them.

### Image trio collapse

The homepage Wellness section's row of three images that slide together into one stack as it scrolls into view (`imageStackCollapse`).

It is what the client means by the homepage "Wellness animation"; the pinned full-bleed panel stacks (`scrollEnlargeSnap`) are a different effect.
*Avoid: wellness stack, venue stack*

### Gallery canvas

The Gallery and Arts photo grids shown as a full-screen window onto a larger board of photos that the visitor drags to move around and zooms in four steps (wide, overview, normal, close up) with zoom out and zoom in buttons; the page still scrolls past it as normal, and the filter rearranges the board.

The smaller photo galleries on venue and template pages are not gallery canvases.
*Avoid: draggable gallery, infinite gallery*

### Scroll engine

The one piece of code that moves the page smoothly and can pause it: Lenis by default, GSAP ScrollSmoother when a project opts in. Modules never talk to either directly; they call the `smoothScroll` facade (`stop()`, `start()`, scroll position), so swapping engines is a one-line change.

See `docs/adr/0001-lenis-default-scroll-engine.md` for why Lenis is the default.
*Avoid: smooth scroller, scroll library*

## Navigation

### Bottom menu

The floating section menu pinned to the bottom of the screen on phones while its section is in view, shown closed as a chamfered pill with the active option's label and a burger icon, and opened to list every option.

It is the one standard for section, category and venue menus on phones; a full row of option links is the larger-screen form only.
*Avoid: tab pills, selector pill, sticky menu*

### Day and night

The two content versions of the site, switched by the Day and Night buttons (in the nav on desktop, in the floating picker at the bottom of the screen on phones and tablets): pressing Night swaps each tagged block's image or video, heading, text, button label and link to its night version, with a quick crossfade, and the choice is remembered on every page and later visit. First visits start on Day.

Only the blocks tagged "Day / Night content switch" in Figma switch (listed in `docs/specs/day-night/notes.md`); colours and layout never change, and a block with no night version keeps showing its day content. Editors fill "Night - <Field>" props and CMS fields beside the day ones.
*Avoid: dark mode, theme switch*

## Feedback

### Feedback item

One numbered point of client or reviewer feedback on the staging site, identified as F followed by a sequence number that never restarts across batches, and tracked from open to verified on staging; a later item that reopens an earlier one gets a new number and names the one it reopens.
