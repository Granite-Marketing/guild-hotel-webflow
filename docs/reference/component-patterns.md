# Component Patterns — Webflow Element Structure

This document defines the MANDATORY element patterns for building components in Webflow.
These patterns are non-negotiable — every element must follow them.

## Page Shell (every page, including CMS templates)

Every page has the same shell. Nothing but the shell sits directly on the Body.

```
Body
  Block (div) .page-wrapper
    Site Nav instance            <-- first child
    Global Styles instance       <-- embed
    Block (main) .main-wrapper
      section ...                <-- every page section, in design order
    Footer Links instance        <-- after main
    dialogs / modals             <-- after the footer (see modal-setup.md)
```

- Sections (native or component instances) always go inside `main.main-wrapper`, never on the Body or loose in `.page-wrapper`.
- New pages: build the shell first, then add sections with `append` on `main.main-wrapper`. A page duplicated from an existing page inherits the shell.
- Verify with `get_all_elements` depth 2 after any page build: the Body has one child, `.page-wrapper`.
- Exception: the Password utility page. Webflow refuses to move its form out of the Body ("Password button cannot be moved outside the Password Form"), so it keeps the Relume layout.
- MCP: build the shell with `data_element_builder` (`DivBlock` `.page-wrapper`, then `BY_CUSTOM_TAG` `main` `.main-wrapper` inside it), then `move_element` each section with `append` on main. `move_element` cannot anchor `after` a component instance, so put trailing modals in place with `append` on `.page-wrapper`. Insert Global Styles with `data_component_builder` `before` main.

## Core Principle: Every Element Needs a Wrapper

Never place headings, images, paragraphs, or interactive elements as direct children of layout containers. Always wrap them in a semantically-named div that provides spacing, sizing, and responsive control.

## Mandatory Wrapper Rules

### 1. Header Wrappers (`_header`)

**EVERY heading must be inside a `_header` wrapper.** This allows spacing, max-width, and padding to be controlled without combo classes on the heading itself.

```
WRONG:
  Block [component_component]
    H2 [heading-style-h2]        <-- naked heading, no wrapper
    Paragraph

CORRECT:
  Block [component_component]
    Block [component_header]     <-- wrapper provides spacing/width
      H2 [heading-style-h2]
      Paragraph                  <-- body text inside header wrapper
```

**Why:** Headings use shared utility styles (`heading-style-h1` through `h6`). Adding spacing or width directly to the heading would require combo classes, breaking reusability. The `_header` wrapper absorbs all layout-specific overrides.

### 2. Figure Wrappers (`_figure` or `_images-wrap`)

**EVERY image must be inside a figure/wrapper div.** Never place `<Image>` elements as direct children of flex/grid containers.

```
WRONG:
  Block [component_images-col]
    Image [component_image]      <-- naked image in layout

CORRECT:
  Block [component_images-col]
    Block [component_images-wrap] <-- wrapper controls aspect ratio, overflow
      Image [component_image]
```

**Why:** Image wrappers provide overflow control, aspect ratio enforcement, border radius clipping, and hover effect containers. Without them, images can't be properly constrained in responsive layouts.

### 3. Section Wrappers (`_section`)

When a section has **repeating subsections** (like team categories), each subsection must be wrapped in a `_section` div that groups its header + content + divider.

```
WRONG:
  Block [component_component]
    H2 "Team Leaders"
    DynamoWrapper
    Block [divider]              <-- floating divider, unclear grouping
    H2 "Team Members"
    DynamoWrapper
    Block [divider]

CORRECT:
  Block [component_component]
    Block [component_section]    <-- groups header + content + divider
      Block [component_header]
        H2 "Team Leaders"
      DynamoWrapper
      Block [component_divider]
    Block [component_section]
      Block [component_header]
        H2 "Team Members"
      DynamoWrapper
      Block [component_divider]
```

**Why:** Section wrappers create clear parent-child relationships, make it easy to show/hide entire subsections, and ensure consistent vertical spacing via the wrapper's gap or padding.

### 4. Footer Wrappers (`_footer`)

**CTA buttons and action links at the bottom of a section need a `_footer` wrapper.**

```
WRONG:
  Block [component_component]
    DynamoWrapper
    Button "SHOW MORE"           <-- naked button

CORRECT:
  Block [component_component]
    DynamoWrapper
    Block [component_footer]     <-- footer wrapper
      Component: Button Icon
```

**Why:** Footer wrappers provide consistent spacing, alignment, and responsive positioning for action elements. They also establish a clear semantic boundary between content and actions.

### 5. Column Wrappers in Rows

In list/table rows with multiple data cells, **each cell needs its own wrapper div**, even for single text elements.

```
WRONG:
  Block [component_row]
    Paragraph "Award Name"
    Paragraph "Project Name"

CORRECT:
  Block [component_row]
    Block [component_column-1]
      Paragraph "Award Name"
    Block [component_column-2]
      Paragraph "Project Name"
    Block [component_footer]     <-- for the "READ MORE" link
      Component: Button Icon
```

**Why:** Column wrappers provide fixed widths, flex-basis control, and responsive stacking. Without them, text elements compete for space unpredictably.

### 6. Dual Text Wrappers

When multiple body paragraphs sit side-by-side (e.g., two text columns), wrap them in a `_dual-text` or similar container — don't place them as direct children of the row.

```
WRONG:
  Block [component_text-row]
    Block [component_header]
      H3 "Lead heading"
    Paragraph "Body text 1"      <-- direct children of row
    Paragraph "Body text 2"

CORRECT:
  Block [component_text-row]
    Block [component_header]
      H3 "Lead heading"
    Block [component_dual-text]  <-- groups the body paragraphs
      Paragraph "Body text 1"
      Paragraph "Body text 2"
```

## Sizing Rule: No Fixed Dimensions

**NEVER use fixed `width` + `height` on content elements.** Use `aspect-ratio` + `max-width` + `width: 100%` instead.

```
WRONG:
  Block [component_figure]
    width: 26.25rem
    height: 34.25rem        <-- fixed dimensions, breaks on smaller screens

CORRECT:
  Block [component_figure]
    aspect-ratio: 420 / 548  <-- maintains proportions
    max-width: 26.25rem      <-- caps size on large screens
    width: 100%              <-- fills available space responsively
```

**Why:** Fixed widths and heights break responsive layouts. Elements overflow their containers on smaller screens and can't adapt to flex/grid sizing. `aspect-ratio` preserves proportions while `max-width` + `width: 100%` allows the element to shrink gracefully.

**Applies to:** Image wrappers/figures, card containers, info columns, any element with visual dimensions. The only exception is truly fixed decorative elements (e.g., 6px square bullets, 1px dividers).

## Spacing Pattern: Section + Divider

Use section wrappers with internal dividers for consistent vertical rhythm. The `_section` wrapper controls spacing via its own padding/gap, and the `_divider` sits inside it as the last child.

```
Block [component_section]
  Block [component_header]
    H2 [heading-style-h1]
  [content: DynamoWrapper or static elements]
  Block [component_divider]      <-- inside the section, not floating
```

The divider is a 1px line (full-width, `background-color: #2b2b2b`). It belongs inside the section wrapper, not as a sibling between sections.

## Heading Semantic Levels vs Visual Styles

Use heading level (H1-H6) for **document hierarchy** and heading-style classes for **visual size**. These are independent.

```
H2 [heading-style-h1]    <-- visually large, but semantically H2 (page has one H1)
H3 [heading-style-h5]    <-- visually small, but semantically H3 for subsection
H3 [heading-style-h3]    <-- semantic and visual match
```

**Why:** The Figma design uses visual sizing independent of document structure. The heading level must follow proper document hierarchy (one H1 per page, H2 for sections, H3 for subsections), while the style class matches the Figma visual.

## Button Components

Use the **Button Icon** component for all CTA links (READ MORE, SHOW MORE, Start A Project, etc.) — not plain Button or TextLink elements. This ensures consistent icon + text patterns across the site.

## Complete Section Template

```
Block (section tag) [section_component-name]
  Block [padding-global . padding-section-large]
    Block [container-large]
      Block (article tag) [component-name_component]
        Block [component-name_section]
          Block (header tag) [component-name_header]
            H2 [heading-style-h1]
          [content area]
          Block [component-name_divider]
        Block [component-name_section]
          Block (header tag) [component-name_header]
            H3 [heading-style-h3]
          [content area]
          Block [component-name_footer]
            Component: Button Icon
          Block [component-name_divider]
```

## CMS Collection List Sections

For sections powered by CMS data, the structure is the same but with DynamoWrapper/DynamoList/DynamoItem:

```
Block [component-name_section]
  Block [component-name_header]
    H2 [heading-style-h1]
  DynamoWrapper [component-name-wrapper]
    DynamoList [component-name_list]
      DynamoItem [component-name_item]
        Block [component-name_row]
          H3 [heading-style-h5]           <-- CMS-bound: Name
          Paragraph [heading-style-h5 . text-color-neutral-500]  <-- CMS-bound: Role
      DynamoEmpty
        Block (empty state)
  Block [component-name_footer]
    Component: Button Icon
  Block [component-name_divider]
```

**Note:** The MCP element_builder CANNOT create DynamoWrapper/DynamoList/DynamoItem elements. These must be created manually in the Webflow Designer. Build the section wrapper, header, footer, and divider — then flag the CMS connection as a manual step.

## Custom Navigation Pattern

**Do NOT use Webflow's native NavbarWrapper/NavbarMenu/NavbarLink elements.** Build navigation with custom DivBlocks so we have full control over the open/close behaviour and styling.

### Nav Bar (visible header)
```
Block (nav tag) [header]
  Block [container-xl]
    Block [nav-custom_bar]
      LinkBlock [nav-custom_logo] → href="/"         ← logo (add SVG inside)
      Block [nav-custom_toggle] data-nav="open"      ← hamburger button
        Block [nav-custom_line]                       ← top line (2px #012c72)
        Block [nav-custom_line]                       ← bottom line
```

### Fullscreen Menu Overlay (hidden by default)
```
Block [nav-custom_menu] data-nav="menu"               ← display:none, position:fixed, z-100
  Block [nav-custom_close] data-nav="close"            ← ✕ close button (top-right)
    TextBlock "✕"
  Block (ul tag) [nav-custom_list]                     ← flex column, centered
    Block (li tag) [nav-custom_list-item]
      TextLink [nav-custom_menu-link] "works" → /
    Block (li tag) [nav-custom_list-item]
      TextLink [nav-custom_menu-link] "about" → /studio
    Block (li tag) [nav-custom_list-item]
      TextLink [nav-custom_menu-link] "news" → /news
    Block (li tag) [nav-custom_list-item]
      TextLink [nav-custom_menu-link] "careers" → /careers
    Block (li tag) [nav-custom_list-item]
      TextLink [nav-custom_menu-link] "contact" → /contact
```

### Semantic Tags (set manually in Designer Settings panel)
- `nav-custom_bar` parent → `<nav>` tag
- `nav-custom_list` → `<ul>` tag
- Each `nav-custom_list-item` → `<li>` tag

### JavaScript (`navToggle.ts`)
Uses `data-nav` attributes for element selection:
- `data-nav="open"` → click opens menu (fade in 300ms)
- `data-nav="close"` → click closes menu (fade out 300ms)
- `data-nav="menu"` → the overlay element
- Also closes on Escape key and when clicking any nav link
- Locks body scroll while menu is open

**Why custom instead of Webflow navbar:** Native NavbarWrapper has built-in responsive breakpoint behaviour, hamburger animation, and menu toggling that conflicts with the custom GSAP animations and design requirements. Custom DivBlocks give full control.

**Why list structure:** Even though MCP builds DivBlocks, the structure mirrors `<ul>` > `<li>` > `<a>` so the developer only needs to change the tag in Settings panel. This ensures semantic HTML and accessibility (screen readers identify it as a navigation list).

---

## Baseline animation classes (`.slide-in`, `.fade-in`)

The `gsapBasicAnimations` module in `src/utils/gsapBasicAnimations.ts` runs
a `ScrollTrigger.batch` on two opt-in selectors:

- `.slide-in` — element rises into place with a slight Y-axis translation
- `.fade-in` — element fades from `opacity: 0` to `1`

Add either class in Webflow Designer to any element that should animate in
as it scrolls into view. The module batches reveals (so a row of cards
animates together, not sequentially per element), and the trigger is
keyed off `ScrollTrigger.batch`'s default start position (top 90% of
viewport). Initial state (`opacity: 0`, `y: <offset>`) is set on
DOMContentLoaded so the elements are hidden until the trigger fires —
do NOT rely on Webflow IX2 to set the initial state.

If your project already uses Webflow's native scroll-in interactions,
remove `.slide-in` / `.fade-in` from those elements to avoid double
animations.

---

## Accordion contract (`.accordion_header` / `.accordion_content`)

The `accordion` module in `src/utils/accordion.ts` drives accessible
accordion toggle behaviour with smooth max-height transitions and proper
aria attributes (`aria-expanded`, `aria-controls`, `aria-labelledby`).

DOM contract (set in Webflow Designer):

```
.accordion_item
  .accordion_header        ← clickable trigger
  div                      ← contentWrapper (next sibling of header)
    .accordion_content     ← actual content; height of this element drives max-height
```

The module:

- Sets `aria-expanded` on each header (`false` by default, toggled on click)
- Generates matching `id` / `aria-controls` / `aria-labelledby` pairs per item
- Toggles an `is-active` class on the active header for CSS styling
- Closes any sibling accordion before opening a new one (single-open behaviour)
- Animates the wrapper's `max-height` from `0` to the inner content height

Styling: animate `max-height` and `opacity` on the contentWrapper via CSS
`transition`. Keep the inner `.accordion_content` at its natural height —
the module reads `offsetHeight` from it to compute the open height.

## Rules from fixed bugs

- **Nav and footer links to CMS items are a Collection List** bound to that collection (link to the item's page, text to `name`), with the empty state hidden and the existing link classes kept. Hand-typed links break when a slug changes. Static pages (Rooms, History) stay normal links. Use a filter or sort when only some items show.
- **A list whose length varies is its own collection plus a multi-reference**, never numbered field sets (Stephen, 2026-12-01). A nested Collection List then shows exactly the rows an item has. Numbered sets are only for a count the design guarantees. A component cannot hold a Collection List when it sits inside another Collection List: give the component a slot and place the nested list in the slot on each page. Numbers that used to be typed come from a CSS counter in the component's style embed (`site-head/venue-modal-feature-numbers.css`).
- **A flex item whose size matters (logo, icon, fixed CTA) gets `flex-shrink: 0`.** A sibling that appears (menu opening) otherwise shrinks it, and DevTools shows no rule. Embedded SVGs get `width: 100%` from Webflow: set `svg { width: auto; height: 100% }` to keep the intrinsic size. Check headers at every breakpoint, open and closed.
- **To put part of an item above an overlay, raise only that part** (the panel and its children), not the item. Raising the item also lifts its divider. Any ancestor `z-index` or `isolation` between the two makes a stacking context: clear it first.
- **A heading that must be a paragraph on some items** (SEO sheet clashes): two copies of the title with the same classes and binding, each shown by its own switch (`Title as heading`, `Title as text`, kept opposite; a CMS list needs both switches on every item or the title disappears). Webflow leaves a hidden copy out of the published HTML. Check with `curl`, a before and after screenshot at 390 and 1440, and `pnpm heading-check`. A CMS field cannot be bound inside a component definition; unlink the instance, bind on the page, then press Create component in the Designer.
- **Splitting a variant into its own component:** read the variant's real CSS from the published stylesheet, put its overrides in named combos, `duplicate_component`, swap instances, publish, diff screenshots. Instances cannot be anchors for `before` or `after`: append, then move next to a plain section. `grep` the variant id in `site-head/` and `src` first (those rules stop matching). A combo name used twice in one chain matches twice; give the second its own name. Removing a prop bakes its default into the element, so set the default to the page's value first. Check duplicated element ids against base classes before `set_style`.
- **Crossfades fade the incoming element over an opaque outgoing one**; fading both shows the page behind. Stack steps in one grid cell (`grid-area: 1/1`) so the layout does not jump.
- **A Collection Item stays a `div` (`role="listitem"`)**, so keep image selectors class-based, never tag-based.
- **A family class that sets `display` beats the script's `.hide` at equal specificity.** Hide through a combo or a wrapper instead.
- **Presence-only data attributes need a value (`"true"`) in builders**; an empty attribute is dropped.
- **Legal or long copy uses native h2, p and ul, not RichText.** RichText child tags take tag styles that cannot be changed headlessly.
- **The page shell (`page-wrapper`, `main-wrapper`) goes on every page**, as in Page Shell above.
- **Query component internals with `scope_component_id`**; page-level queries cannot see inside an instance.
- **Never write `repeat()` in a grid template through the API or MCP**; list every track. See [the Designer grid lesson](designer-grid-repeat-collapses-columns.md).
- **Do not wrap a section in a Div to hide it**; sibling selectors in the site-head CSS stop matching. Use a "Show Section" prop. See [the wrapper lesson](wrapper-div-breaks-sibling-css.md).

## Semantic HTML and variants

- `<section>` for page sections; `<article>` for component wrappers (not divs); `<figure>` for images; `<header>` for heading areas; `<footer>` for CTA areas. Every image sits in a figure or wrapper div, every heading in a header wrapper div, every CTA button in a footer wrapper div (see the wrapper rules above).
- Keep a proper heading hierarchy (`h1`, `h2`, ...). Put `aria-label` with the full readable text on headings and text elements; GSAP SplitText splits words at runtime, so the build never creates split divs.
- Variants use `is-` modifier classes on one component, not separate components.
- Custom attributes the runtime reads: `data-animation-general` (section trigger), `data-animation-order` (sequence 0, 1, 2...), `mq="mob"` or `mq="desk"` (visibility), `button-function`, `button-function-arg1`, `button-function-arg2` (button behaviour), `data-eapps-font-size` and `data-eapps-line-height` (responsive scaling).

## Split image text light props (V51, 24 Dec 2026)

Every prop carries a Designer tooltip. No variant hides any part: the Visibility switches decide what shows, and variants only change size, colour and position (checked against the published site CSS).

| Group | Prop | What it changes | Variants |
| --- | --- | --- | --- |
| Content | Heading | Section heading | All |
| Content | Body | Paragraph under the heading; hides when empty | All |
| Content | CTA, CTA label | Text button link and text; needs Footer visible | All |
| Content | Caption | Paragraph under the section; needs Caption visible | All |
| Images | Image | Main photo | All |
| Images | Second image | Smaller second photo; needs Second image visible | All (size and position differ) |
| Night | Heading, Body, CTA label, CTA (Night) | Replace the day text when the page is switched to night; empty keeps the day value | All |
| Night | Image (Night), Video (Night) | Night photo or video in place of the main photo | All |
| Visibility | Header, Footer, Second image, Caption visible | Show or hide those parts | All |
