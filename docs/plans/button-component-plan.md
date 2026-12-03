# Button component plan, 3 Dec 2026

Status: proposed, waiting on Stephen's yes. Follows the component audit (`docs/reference/component-audit-2026-12-03.md`).

## What exists today

Inventory: `docs/plans/button-inventory-2026-12-03.json` (Webflow MCP, read only).

- The 248 buttons on the live site come from **44 hand-placed button elements**: 22 inside component definitions (repeated wherever the component is used) and 22 placed straight on pages.
- Page-level ones: /rooms 5; /, /dining, /contact, /legal-corporate/* 2 each; one each on /401, /room-detail-static, /wellness, /meetings and the blog, wellness event, package, happening and room templates.
- Looks in use: cream, dark, burgundy, blue, cream outline, dark outline, dark outline filled on mobile, burgundy label. Sizes: small and wide on 3 buttons.
- Colour, outline, hover and the chamfer art all come from the shared button code (`button-system.css`, `buttonHover.ts`), keyed on the combo classes. The pieces that drift are per-button choices: which combo, the label wrapper, the footer wrapper, stray auto classes (`Home Press 51`, `Tan 51`, `Blue 51`).

## The component

**Button** (group: Global)

- Root: Link block, classes `button is-chamfer`, label as plain text inside.
- Props:
  - Label (single-line text)
  - Link (link)
  - Show (visibility, default on)
- Variants, one per look: Cream (base), Dark, Burgundy, Blue, Cream Outline, Dark Outline, Dark Outline Mobile Fill, Burgundy Label.
- The shared button code learns each variant next to the combo class it replaces, the same way it already handles the hero's burgundy and blue variants. Colours stay defined once, in that code; variants never copy colour values.
- Size (small, wide) moves to the wrapper the button sits in, not the button.
- Attributes some buttons need (`data-reveal`, `data-cms-link-path`, night text and link, `aria-haspopup`/`aria-expanded`) become text props bound to those attributes, empty by default.

Built by turning the home page "discover more" button into the component (`transform_element_to_component`), then adding props and variants.

## Swap order

1. The 22 buttons inside components: hero, offers slider (3 versions), CTA script, art stories, venue cards, article body, split sticky, room list preview and the rest. Each swap reaches every page that uses that component.
2. The 22 page-level buttons, page by page.
3. Delete the stray auto classes once nothing uses them.

Each swap keeps the label, link, CMS binding, look and attributes the button has today. Nothing should look different afterwards.

## Not converted

- 7 form submit buttons: Webflow form buttons cannot live in a component. They already use the same classes and art.
- 3 rooms quiz options: toggles with pressed state, not links.
- 3 `is-link` text links on room pages: not buttons.
- 13 venue modal item buttons: a separate class family, handled with the Venue Card step.
- Template buttons on /style-guide and /starter-components.

## Button Pair

Dropped as a separate component. Only one pair exists (/dining Zuma card). The home vs dining mismatch is a venue card problem, solved by the Venue Card step: its Book now button is a Button with Show bound to whether the venue has a booking link.

## Check

Publish staging, then on every page in `docs/reference/where-used.md` for the hero, offers slider, venue card and the page-level list: buttons at 390, 991 and 1440, even outline on all four sides at dpr 1.5 and 2, hover roll and fill, sticky Reserve a table on dining pages, console clean, and the Designer props panel shows Label, Link and Show filled.
