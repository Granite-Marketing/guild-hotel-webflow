# Runtime Modules

Reference for every module in `src/utils/` of the native lane bundle: what it
does, the DOM contract the Designer build must follow, where it sits in the
init order, and how it behaves under each scroll engine.

All modules follow the starter module pattern: one named export, a
selector-presence guard as the only guard, CDN globals (`gsap`,
`ScrollTrigger`, `SplitText`, `Swiper`, `Lenis`, `ScrollSmoother`) used as
ambient types, descriptive identifiers, no helpers on `window`, no polling. (One exception: `backgroundVideo` sends the YouTube `listening` handshake every 500ms for at most 4s, because the iframe API offers no ready event.)
Every module is called once from `src/index.ts` inside `startWhenReady` (`src/utils/startWhenReady.ts`).

## Wired by default vs opt-in

| Module | File | Default | Slot in `src/index.ts` |
|---|---|---|---|
| eagerImages | `eagerImages.ts` | wired | first |
| removeOrphans | `removeOrphans.ts` | wired (V37) | directly after dayNight, before buttonHover, opticalAlign and every line mask or SplitText module; body copy (`p`, `.orphan-free`, `[orphan-free]`) joins its last two words with a no-break space; headings h1 to h6, display-font (Sackers) and wide-tracked text put the last two words, normal space, in `span[data-orphan-join]` with `white-space: nowrap` (Sackers draws U+00A0 as a double gap, 24 Dec); skips elements with child elements, `[data-scroll-text-reveal]` (span path) and anything inside `[ignore-orphan]`. dayNight re-joins night text through `joinOrphan`. Every SplitText spreads `splitDefaults(element)` from `splitRegistry.ts` |
| formPlaceholders | `formPlaceholders.ts` | wired (F24, next release) | directly after eagerImages |
| buttonHover | `buttonHover.ts` | wired (F34, next release) | directly after formPlaceholders, before the scroll engine and swiperSliders |
| smoothScroll (engine) | `smoothScroll.ts` + `lenisGsap.ts` | wired | after eagerImages |
| swiperSliders | `swiperSliders.ts` | wired | C, before mediaVideo (carouselVideo owns its slides' videos) |
| accordion | `accordion.ts` | wired | D |
| modals | `modals.ts` | wired | D |
| currentYear | `currentYear.ts` | wired | E |
| gsapBasicAnimations | `gsapBasicAnimations.ts` | wired | G |
| debugOverlay | `debugOverlay.ts` | opt-in | A |
| scrollPin | `scrollPin.ts` | opt-in | B |
| scrollEnlargeSnap | `scrollEnlargeSnap.ts` | wired (R00) | B |
| backgroundVideo | `backgroundVideo.ts` | opt-in | C |
| heroTextReveal | `heroTextReveal.ts` | opt-in | C |
| navToggle | `navToggle.ts` | wired (R00) | D |
| imageHoverScale | `imageHoverScale.ts` | wired (R00) | D |
| imageTrailHover | `imageTrailHover.ts` | wired (R00) | D |
| opticalAlign | `opticalAlign.ts` | wired (30 Nov) | D, after underlineHover; room card detail rows aligned to the title ink, selectors in `PAIRS` |
| viewSwitcher | `viewSwitcher.ts` | opt-in | E |
| cmsFilterLinks | `cmsFilterLinks.ts` | opt-in | E |
| cmsItemLinks | `cmsItemLinks.ts` | wired (F30, next release) | E, before galleryFilter |
| filterPanels | `filterPanels.ts` | opt-in | F (1st) |
| scrollHint | `scrollHint.ts` | opt-in | F (2nd) |
| finsweetRefresh | `finsweetRefresh.ts` | opt-in | F (3rd) |
| filterActiveState | `filterActiveState.ts` | opt-in | F (4th) |
| pressCategories | `pressCategories.ts` | wired (#181, next release) | directly before tabDropdown, before the scroll engine |
| categoryListing | `categoryListing.ts` | wired (#318) | directly after pressCategories |
| scrollTextReveal | `scrollTextReveal.ts` | opt-in | G |
| galleryFilter | `galleryFilter.ts` | opt-in | E |
| historyStickyYear | `historyStickyYear.ts` | opt-in | G |
| offersSliderSplit | `offersSliderSplit.ts` | opt-in (Q008, not wired yet) | C, after swiperSliders |
| cardCarouselHeaderLeft | `cardCarouselHeaderLeft.ts` | wired (v1.1.2) | C, after swiperSliders |
| imageStackCollapse | `imageStackCollapse.ts` | opt-in | G |
| galleryFilter | `galleryFilter.ts` | wired (R00) | E |
| galleryCanvas | `galleryCanvas.ts` | wired (next release) | E, after galleryFilter |
| historyStickyYear | `historyStickyYear.ts` | wired (R00) | G |
| offersSliderSplit | `offersSliderSplit.ts` | wired (R00) | C, after swiperSliders |
| imageStackCollapse | `imageStackCollapse.ts` | wired (R00) | G |
| roomListHoverPreview | `roomListHoverPreview.ts` | wired (v1.1.2) | D, after modals |
| navContrast | `navContrast.ts` | unwired (replaced by navTheme, F01) | n/a |
| navTheme | `navTheme.ts` | wired (next release) | D, after navToggle |
| mediaTabs | `mediaTabs.ts` | wired (next release) | D, after roomListHoverPreview |
| stickyCta | `stickyCta.ts` | wired (next release) | G, last |
| dayNightPicker | `dayNightPicker.ts` | wired | G, after stickyCta and stickyBook |
| footerFloatingButtons | `footerFloatingButtons.ts` | wired (SW-05, next release) | G, after dayNightPicker |
| roomGridHoverReveal | `roomGridHoverReveal.ts` | wired (v1.1.4) | D, after imageHoverScale |
| hoverFollowImage | `hoverFollowImage.ts` | wired (v1.1.4) | D, after imageTrailHover |
| map | `map.ts` (+ `mapNeeds.ts`) | wired (unreleased) | D, after roomListHoverPreview |
| hoverImageSwap | `hoverImageSwap.ts` | wired (rooms quiz, Site Nav menu) | D, after roomListHoverPreview |
| propertyMap | `propertyMap.ts` | wired (/history Discover the Property) | D, after hoverImageSwap |
| lottieOnScroll | `lottieOnScroll.ts` | wired (building animation, 24 Dec) | after scrollReveal; any native Webflow Lottie set to play once (autoplay on, loop off) loads paused and plays once at `top 90%`; reduced motion holds the last frame. It sets `data-autoplay="0"` and `data-is-ix2-target="1"` before Webflow lazy loads the file, so do not drive these Lotties with Webflow interactions |
| tabDropdown | `tabDropdown.ts` | wired (M6, next release) | before the scroll engine, after buttonHover |
| gsapSmoothScroll (ScrollSmoother engine) | `gsapSmoothScroll.ts` | opt-in | swap in `smoothScroll.ts` |

To enable an opt-in module, uncomment its import and its call in
`src/index.ts`, keeping the call in the slot shown. Unused modules are
tree-shaken out of `dist/index.js`.

## Init-order rules

1. **`eagerImages()` runs first**, before anything creates a ScrollTrigger.
   Lazy images must be promoted before triggers are measured so
   `window.load` waits for them.
2. **`debugOverlay()` runs before the engine** so its `refreshInit` /
   `refresh` listeners catch the first refresh.
3. **The scroll engine initialises before every ScrollTrigger consumer.**
   `scrollPin()` comes straight after it (under ScrollSmoother the
   `#smooth-wrapper` must exist before pins are measured).
4. **Hero and slider modules run early** (backgroundVideo, heroTextReveal,
   swiperSliders), before nav and interaction modules.
5. **Modules that set inline GSAP state run before modules that clone or
   measure it.** If a project adds, for example, a logo animation and a nav
   theme clone, the one calling `gsap.set` goes first.
6. **Finsweet group order:** `filterPanels` then `scrollHint` then
   `finsweetRefresh` then `filterActiveState`, then any project filter module
   (range sliders, sort) that pushes its own `cmsfilter` callback.
   `finsweetRefresh` registers the shared refresh debounce first.
7. **ScrollTrigger-creating reveals run last** (gsapBasicAnimations,
   scrollTextReveal, pinned or scrubbed sections), after fonts, images and
   DOM-mutating modules have settled. `scrollTextReveal` additionally waits
   for `document.fonts.ready` and refreshes in a rAF.
8. `modals()` only needs the engine at open time, not at init time, so its
   position relative to other interaction modules does not matter.

## Scroll engine and refresh layers

### smoothScroll (facade)

`src/utils/smoothScroll.ts` is the one place that picks the engine. It
exports `smoothScroll`, an object with `name`, `init()`, `stop()`, `start()`,
`scrollTo(element)`, `scrollTop()` and `describe()`. `src/index.ts` calls
`smoothScroll.init()`; `modals.ts` and `navToggle.ts` call
`smoothScroll.stop()` / `start()`; `modals.ts` calls `scrollTo()` for its
close-and-scroll links (Lenis `scrollTo`, ScrollSmoother `scrollTo(el, true)`,
native `scrollIntoView` when no engine is running);
`debugOverlay.ts` reads `describe()` and `scrollTop()`. Swapping engines is
the single export line in that file (see the checklist below).

### lenisGsap (default engine)

- Creates Lenis, feeds `ScrollTrigger.update` from `lenis.on('scroll')`,
  drives Lenis from `gsap.ticker`, disables lag smoothing.
- Calls `scrollTriggerRefresh(document.body)`.
- Constructs Lenis with `content: document.body` and calls `lenis.resize()`
  on every ScrollTrigger `refresh` event (F18). Webflow sets
  `html { height: 100% }`, so the default content element (html) never
  resizes and Lenis' limit goes stale, leaving the footer out of reach. See
  `docs/services/gsap-lenis.md`.
- The legacy `lenis` export (`lenis.raw`, `lenis.stop()`, `lenis.start()`)
  stays for projects that import it directly; new code uses `smoothScroll`.
- Native `position: sticky` and `position: fixed` work.
- A wheel turn before `load` calls `ScrollTrigger.clearScrollMemory('manual')`, so
  the browser's late restoring jump after a refresh cannot throw the visitor
  out of a section; it goes back to `auto` a second after `load`, or on leaving.
  Never write `history.scrollRestoration` directly: ScrollTrigger puts its own
  copy back each time scrolling stops.
  Never set `manual` for the whole visit: refresh and back must keep the place.
- Never combine Lenis with `ScrollTrigger.normalizeScroll`: they fight over
  touch input.
- `anchorScrollOptions` is shared by every anchor-style jump, so changing its
  duration cap also changes subnav tab jumps (0.5s to 0.8s in #843). Before
  touching it run `pnpm where-used` on `lenisGsap` and keep
  `tests/visual/anchor-arrival.spec.ts` plus the subnav tests green (#830).

### scrollTriggerRefresh (engine-neutral, called by the engine)

Called once by whichever engine is active, with the element whose height
tracks the scrollable content:

| Layer | Why |
|---|---|
| `ScrollTrigger.config({ ignoreMobileResize: true })` | The mobile URL bar showing/hiding is not a layout change. |
| `load` then `refresh(true)` | Measures once every eager image has landed. |
| `pageshow` with `event.persisted` then `refresh(true)` | bfcache restores fire neither DOMContentLoaded nor load. |
| `ResizeObserver` on the content element, height-only, rAF-collapsed, then `refresh(true)` | Catches DOM-driven height changes (CMS hydration, late images, accordions, SplitText resplits) that autoRefreshEvents miss. |

Rules: always `refresh(true)` (the safe form defers until momentum scroll
settles). Never call a bare `refresh()` from a scroll handler,
`gsap.ticker` callback or `lenis.on('scroll')`; that locks scroll. After
dynamic DOM insertion, call `ScrollTrigger.sort()` before refreshing.

Under Lenis the observed element is `document.body`. Under ScrollSmoother
the body is height-locked to the viewport, so the observer watches
`#smooth-content` instead (a body observer would never fire).

### gsapSmoothScroll (opt-in ScrollSmoother engine)

`ScrollSmoother.create({ smooth: 1.2, effects: true, smoothTouch: false,
normalizeScroll: { allowNestedScroll: true } })`, then
`scrollTriggerRefresh(#smooth-content)`. `stop()` / `start()` call
`paused(true|false)`, which halts scroll processing and releases a modal's
own `overflow-y: auto`. Exported as `scrollSmootherEngine`, plus
`getSmoother()` for project code that needs the raw instance. Requires the
ScrollSmoother CDN tag after ScrollTrigger.

## ScrollSmoother swap checklist

Work through this before changing the facade export. Each item is a real
regression seen on a production build.

1. **Wrapper structure.** Give the page's main wrapper `id="smooth-content"`
   on every page (put it in the page template or a shared component).
   ScrollSmoother wraps it in `#smooth-wrapper` at runtime.
2. **Fixed UI lives outside `#smooth-content`.** The nav, every
   `[role="dialog"]` modal and the `[data-modal-overlay]`, the Webflow badge
   and any other viewport-fixed element must be siblings of the main wrapper,
   not descendants. A transformed ancestor re-bases `position: fixed`.
   `modals.ts` does not reparent at runtime. For CMS dialogs, render them
   from a second Collection List placed outside the main wrapper.
3. **`[data-pin]` replaces CSS fixed/sticky inside `#smooth-content`.**
   Audit the Designer for `position: sticky` and `position: fixed` inside the
   main wrapper and convert each to `data-pin="sticky"` or `data-pin="fixed"`,
   then enable `scrollPin()` in slot B. See `scroll-pin.md`.
4. **Swap the engine.** In `src/utils/smoothScroll.ts` change the export to
   `export { scrollSmootherEngine as smoothScroll } from '$utils/gsapSmoothScroll'`
   and add the ScrollSmoother CDN tag in Site Settings.
5. **iOS fallback.** If touch jitter is reported, gate creation in
   `gsapSmoothScroll()` behind `ScrollTrigger.isTouch !== 1` and call
   `scrollTriggerRefresh(document.body)` on touch devices instead. Touch then
   scrolls natively; modals, `[data-pin]` and `[data-eager]` keep working.
6. **normalizeScroll swipe-click guard.** normalizeScroll can turn a blocked
   horizontal swipe on a nested row into a tap that fires `click`. Any custom
   toggle inside a horizontally scrolling row needs the travel-distance guard
   from `filterPanels.ts` (ignore clicks that end a touch which moved more
   than 10px). Do not use the Webflow Dropdown in such rows.
7. **Focus deferral.** Under normalizeScroll, focusing an element inside a
   modal that is still transitioning scrolls the page even with
   `preventScroll: true`. `modals.ts` already defers focus until the open
   transition ends; keep that pattern in any new overlay.
8. **No body scroll lock.** Do not add `body.style.top`, a `no-scroll` class
   or `scrollTo` on top of `paused(true)`: under normalizeScroll
   `window.scrollY` returns the smoother value and the page double-shifts.
9. **Verify with `?debug=1`.** The overlay shows the engine state,
   `smoothWrapper` / `smoothContent` presence, pin-spacer count and the
   refresh log.

## Module reference

### eagerImages

Promotes `loading="lazy"` images to eager so `window.load` waits for them.
Use where images lack width/height (API-imported CMS images reserve no
aspect ratio), which otherwise shifts layout after triggers are measured and
fires animations early, most visibly on iOS.

- `[data-eager]` on an `img`: that image.
- `[data-eager]` on any ancestor (section, card, Collection List): every lazy
  image inside.
- Order: first in the start-up list. Engine notes: none; works with both.

### formPlaceholders

F24 (2026-10-26). Default for every form: the label text becomes the input
placeholder on the underline and the `<label>` becomes screen-reader-only.

- **DOM contract:** any `form label` that is not `.w-checkbox` / `.w-radio`.
  The control is found by the label's `for`, then its next sibling, then the
  first `input, textarea, select` in the same parent (checkbox, radio,
  submit, button, hidden, file, image, reset, range and color inputs are
  skipped).
- **Text controls:** sets `placeholder` to the label text (whitespace
  collapsed, authored casing; CSS lowercases split-script placeholders) and
  removes `is-labelled` from the control, which reveals the existing
  `::placeholder` style.
- **Selects:** writes the label text into `option[value=""]` and toggles
  `is-placeholder` on the select while its value is `""` (re-synced on `change`
  and form `reset`). The prompt and every choice get a capital first letter;
  submitted values never change. The closed field still reads lowercase like the
  fields beside it: the select's own prompt is transparent and a
  `[data-select-prompt]` copy (same classes, hidden from screen readers) shows on
  top until a choice is made (28 Dec 2026). A select without an empty option keeps its
  visible label.
- **Dropdown case is text, never CSS:** `form-dropdowns.css` (Layout Styles
  embed) holds `text-transform: none` on the select and its options, because
  Safari cases the open list by the select. A class edit in Webflow brought the
  lowercase back after #839, so `pnpm staging-check` fails any page whose
  choices read lowercase before a pick.
- **Labels:** adds `u-sr-only` and `is-sr-only`, and repairs the association
  (`label.htmlFor = control.id`; gives the control an id from `for`, then
  `field-{name}`, then `form-field-{n}` when it has none). Fixes the
  published `for=""` on the Photoshoot Request component and the id-less
  `contact-assist` select.
- **Required Webflow styles:** global `u-sr-only` (visually hidden: absolute,
  1px by 1px, margin -1px, overflow hidden, clip-path inset(50%), nowrap, no
  border or padding); combo `.cta-booking-newsletter_label.u-sr-only` (or
  `.cta-booking-newsletter_label.is-sr-only`) with the same properties so it
  beats the newsletter label's own position, padding and margins at every
  breakpoint; combo `.form-split-script-contact_input.is-placeholder` matching
  the input's `::placeholder` font, colour and letter-spacing.
- **Opt out:** `data-form-label="visible"` on the form, a field wrapper, the
  label or the control.
- **No-JS fallback:** labels stay visible and `is-labelled` keeps the default
  placeholder hidden, so no field ships unlabelled.
- **Init slot:** directly after `eagerImages()`, before `smoothScroll.init()`.

### buttonHover

F34 (2026-10-27). Site-wide button hover: the background fills from the
bottom while the label rolls up and out and an identical copy rolls in. Same
state on `:focus-visible`. Needs the CSS block in the site head
(`docs/reference/site-scripts.md`, `<style data-button-hover>`); without it
the copy span would show as a stacked duplicate, so release the head first.

- **Selectors:** `.button` (all variants), `.offers-slider-split_button`,
  `.overlay-detail-panel-modal_button`, `.overlay-detail-panel-modal_item-button`
  (except `.is-booking` rows). Not covered: the nav
  `site-nav_book` text link, swiper arrows, filter toggles, tabs.
- **Attributes (set by the module, no class toggling):** `data-btn` on the
  button, `data-btn-label` wrapper around the label, `data-btn-copy`
  (`aria-hidden`) on the rolling copy, `data-btn-fill` on submit inputs.
  `data-btn-hover="off"` on a button opts out.
- **Label host:** the button itself, or its single text-only child
  (`div.text-style-button`). Only text nodes are wrapped, so icons stay.
- **Submit inputs:** cannot hold spans, so they get `data-btn-fill` and the
  CSS animates a background-image fill plus a colour change (no roll).
- **Colours:** per-variant `--btn-fill` / `--btn-ink` custom properties in the
  head CSS. The fill is a `::before` layer clipped by the same chamfer
  polygon, so it respects the shape on outline variants too.
- **Behaviour:** hover rules sit in `@media (hover:hover)` (no stuck fill on
  touch); `:focus-visible` is the keyboard indicator on chamfer buttons;
  `prefers-reduced-motion` falls back to a colour change.
- **Caveat:** `p.button` is a text tag; if one is ever placed inside a
  `lineMaskReveal` container, SplitText would split it. Opt it out with
  `data-btn-hover="off"`.
- **New button class:** add it to `BUTTON_SELECTOR` and give it a
  `--btn-fill` / `--btn-ink` pair in the head CSS.
- **Init slot:** directly after `formPlaceholders()`, before
  `smoothScroll.init()` and `swiperSliders()` so Swiper clones inherit the
  wrapped markup. A MutationObserver wraps buttons inserted later.

### currentYear

Sets the text of every `[data-current-year]` element (and the legacy
`#current-year` id) to the current year. No order constraint.

### accordion

Toggles `.accordion_header` items; the content wrapper is the header's next
sibling and the measured element inside it is `.accordion_content`.

- On load the first header is open (`is-active`, `aria-expanded="true"`, its
  wrapper's `max-height` set to the content height plus 126px, the same value
  a click uses) and every other header gets `aria-expanded="false"` and
  `max-height: 0px`.
- Opening one header closes the others.
- A `ResizeObserver` on each `.accordion_content` re-applies the open height
  while that item is open (late images, font swap); closed items are ignored.
- Keys: Space toggles a Link Block header (prevented so the page does not
  scroll); Enter uses the link's native click. A header that is neither a
  link nor a button gets `tabindex="0"`, `role="button"` and Enter support.
  A native `<button>` header is left to the browser. Keys are handled only
  when the header itself has focus, so a nested input keeps its own keys.
- Ids: headers get `accordion-{n}`, wrappers `accordion-target-{n}`, wired
  with `aria-controls` / `aria-labelledby`.

F12 fix: every dialog gets `data-lenis-prevent` at init. A stopped Lenis
still cancels wheel and touch events, so without it a tall dialog's own
`overflow-y: auto` never scrolled.

Fixture and spec: `tests/visual/fixtures/runtime-keys-and-hash.{html,ts}`,
`tests/visual/runtime-keys-and-hash.spec.ts`.

### modals

Unchanged contract, see `modal-setup.md`. Pauses scroll through
`smoothScroll.stop()` / `start()`, so it follows an engine swap with no edit.
Under ScrollSmoother, dialogs and overlay must sit outside `#smooth-content`.

Dialog smooth scroll (F22, F29; project rule: every modal with scrollable
content uses smooth scroll). No new attributes are required:

- On open, the dialog's scroll container gets its own Lenis instance
  (`wrapper` = `content` = `eventsTarget` = the container, driven by
  `gsap.ticker`, no syncTouch so touch stays native). It is destroyed on
  close; a dialog-to-dialog switch destroys the old one first. The page
  engine stays stopped the whole time.
- Scroll container: `[data-modal-scroll]` inside the dialog if present
  (optional override), else the dialog when its overflow-y is auto/scroll,
  else the first descendant with overflow-y auto/scroll, else none (native).
  Every current dialog (`overlay-detail-panel-modal_component`,
  `room-list-hover-preview_component`) is its own scroll container, so none
  needs the attribute.
- A ResizeObserver on the container's children calls `resize()` (the
  container is `position: fixed; inset: 0`, so its own box never resizes).
- Lazy images inside the dialog are promoted to eager before `is-open` is
  added, and each one resizes the dialog Lenis when it lands.
- `prefers-reduced-motion: reduce` or a missing `Lenis` global: native
  scroll, nothing else changes.
- `data-lenis-prevent` stays on every dialog: it keeps the stopped page
  Lenis off dialog wheel events, and the dialog Lenis excludes its own root
  from that check.
- Recommended CSS on the dialog class: `overscroll-behavior: contain`.

W02 additions (no new attributes):

- Enter and Space open a `[data-modal-open]` trigger that is not a native
  link or button (Neighborhood timeline items). Such triggers get
  `tabindex="0"` and `role="button"` at init when they have none.
- `a[href="#{dialog-id}"]` opens that dialog through the same path
  (`preventDefault`, no page jump, URL unchanged), also from inside another
  open dialog: the current one closes and focus later returns to the
  trigger that opened the first dialog.
- A `location.hash` naming a dialog id opens it on load, and a later
  `hashchange` to a dialog id (back/forward, typed URL) opens it too.
- A `location.hash` naming a section lands on it after every ScrollTrigger
  refresh until the page has loaded (5s at most), then eases to the settled
  place. A slow embed no longer delays it, and a visitor who scrolls, taps or
  presses a key first is left alone.
- A `[data-modal-close]` with `href="#{section-id}"` on a non-dialog element
  closes the dialog, scrolls to the section with `smoothScroll.scrollTo()`
  and focuses it (adds `tabindex="-1"` if needed). Used by the "back to the
  quiz" link in the /rooms all-rooms dialog. If the href names a dialog, it
  switches to that dialog instead.

Section links with a full address (EV1, #796; no attribute):
`/meetings#request-for-proposal` clicked on /meetings inside an open dialog
closes every open dialog, frees the page scroll, scrolls to the section and
focuses it. With no dialog open, `anchorScroll` scrolls to it. Both ask
`src/utils/sectionLink.ts`, which leaves everything else to the browser: another
page, a missing section, a new tab, a download, a modifier key, a dialog id or a
place inside a dialog, a `[data-modal-open]` trigger. A link without a query
string matches whatever query the page was opened with (`?utm_source=...`); a
link with its own must match exactly. If the page address named the dialog
(`#book`), it is changed to the section so Back or reload does not reopen it.
Spec: `tests/visual/section-links.spec.ts`.

Fixture and spec: `tests/visual/fixtures/runtime-keys-and-hash.{html,ts}`,
`tests/visual/runtime-keys-and-hash.spec.ts`.

### debugOverlay

Dev tool. Append `?debug=1` to any URL to mount a fixed panel with: the
`ScrollTrigger.getAll()` table (id, start, end, progress, active, pinned,
scrubbed), scroll engine state from `smoothScroll.describe()`, document
metrics (scrollHeight, max scroll, remaining, overflow, pin-spacer count),
images still loading, the refresh log (`refreshInit` / `refresh`, flagged
when fired mid-scroll) and a layout-shift log (Chromium). Also sets
`ScrollTrigger.defaults({ markers: true })`.

- No DOM contract. Without `?debug=1` it returns immediately.
- Order: slot A, before the engine.
- Uses documented `ScrollTrigger.addEventListener` hooks; never wrap or
  monkey-patch `ScrollTrigger.refresh`.

### scrollPin

Declarative ScrollTrigger pins: `data-pin="fixed"` (viewport pin for a scroll
range) and `data-pin="sticky"` (pinned while the parent is in view), with
`data-pin-top|left|right|bottom|z`, `data-pin-mobile-*` overrides,
`data-pin-disable-mobile`, `data-pin-parent`, `data-pin-start`,
`data-pin-end`. Full attribute table: `scroll-pin.md`.

- Order: slot B, after the engine.
- Engine notes: **required** under ScrollSmoother for anything that would use
  CSS fixed/sticky inside `#smooth-content`. **Optional** on Lenis, where
  native sticky works; use it when you want an offset scroll-range pin or a
  per-breakpoint switch.

### scrollEnlargeSnap

A framed image grows to fill its stage on scroll; the section then locks
and works as a vertical slider (#257): each gesture plays one timed panel
transition (image wipe, then a text transition). Guild Figma Home-Animation-1 (home 04 to
09, dining-collection 03, meetings-collection 02, wellness-collection 02).

| Attribute | On | Meaning |
|---|---|---|
| `data-scroll-enlarge-snap` | section root | Guard selector. One instance per root. |
| `data-scroll-enlarge-snap-step` | root (optional) | Scroll distance of the open step in % of the stage height. Default `100`. |
| `data-scroll-enlarge-snap-stage` | inside root (optional) | The box that pins. Give it a fixed height (`100svh`). Its padding is the gap around the full-size frame. Defaults to the root itself. |
| `data-scroll-enlarge-snap-media` | inside stage | The frame. Style it at its small start size (for example `width: 79%`, `aspect-ratio: 16 / 9`), `position: relative`, `overflow: hidden`. The module grows it to the stage content box. Chamfered corners belong on this element. Do not set `max-width` or `max-height` on it. |
| `data-scroll-enlarge-snap-item` | inside media, one per panel | Panels overlap (`position: absolute; inset: 0`). DOM order is panel order. |
| `data-scroll-enlarge-snap-image` | inside item (optional) | Image that settles from `scale: 1.2` as its panel wipes in. Defaults to the first `img`. When its frame has a playable `data-video-link`, the frame settles instead (see mediaVideo). |
| `data-scroll-enlarge-snap-content` | inside item (optional) | Its headings, paragraphs, logo figure and `.button` line-mask in, triggered after its mask/wipe completes, reverses on leave (`lineMaskReveal`). |
| `data-scroll-enlarge-snap-tab` | inside root (optional) | Nth tab maps to nth item. Click plays one eased move to that panel. Keep tabs outside the items so they stay visible. |

- Pin: the open step (scrubbed mask) plus a half-step hold, about 1.5
  screens whatever the panel count. When the frame is fully open the scroll
  is held there (Lenis stopped, wheel and touch prevented by the Observer
  inside ScrollTrigger, `ScrollTrigger.observe`, no extra plugin).
- Gestures: wheel, trackpad, touch swipe, ArrowUp/Down and PageUp/Down each
  move exactly one panel. Events less than 200ms apart are one gesture, so
  trackpad inertia never skips panels. Up on the first panel or down on the
  last releases the page with a short carry-on scroll; Home and End release.
  Anchor scrolls (`smoothScroll.scrollTo`, sticky tabs) pass through without
  locking via Lenis `userData.anchor`. A section that is already locked lets go
  when `smoothScroll.scrollTo` starts (`ANCHOR_SCROLL_EVENT`), so a section link
  in a pop-up opened over it, or arriving at `/page#section`, reaches its target.
  Once the page is past the section by any route, it rests on its last panel, so it is
  complete on the way back up. Once the page is above the section again, it is back on
  its first panel.
- A ScrollTrigger refresh scrolls the page to 0 to measure. `onUpdate` ignores that (`ScrollTrigger.isRefreshing`),
  so a held section stays held and moves with the page when late images shift it.
- Content (F15): each panel's content line-masks in at 60% of the move, while its wipe finishes
  (one continuous motion), and the old copy snaps
  back to hidden at that moment, with no outro (Stephen 19 Nov). Scrolling up out
  of the section, as the frame closes, still masks the copy out.
- State: the active item and tab get `is-active`; the active tab also gets
  `aria-current="true"`. Style the tab underline from `is-active`.
- The module sets inline `z-index` and `autoAlpha` on items (DOM order
  stacking, only the active panel visible) and inline `width`/`height` on
  the media. Without JS the Designer view shows the frame at its start size
  with the last item on top.
- `prefers-reduced-motion: reduce`: the frame is set straight to full size,
  the section still locks, and panels swap instantly per gesture or tab.
- Local preview: `pnpm dev`, then
  `http://localhost:3001/scroll-enlarge-snap.html`. Check:
  `npx playwright test scroll-enlarge-snap`.
- Order: slot B, after `smoothScroll.init()`, so the pin exists before
  later triggers measure.

### backgroundVideo

Background-style YouTube or Vimeo embed from a URL, with a poster that stays
until playback actually starts.

```html
<div class="bg-video" data-bg-video="{{ CMS video URL }}">
  <img class="bg-video_poster" src="..." alt="" />
  <iframe src="" title="..."></iframe>
</div>
```

- Builds autoplay, muted, looped, controls-off embeds (`youtube-nocookie.com`
  for YouTube, `background=1` for Vimeo, private Vimeo hashes supported).
- Adds `is-video-ready` to the wrapper once the player reports playing
  (YouTube via postMessage `playerState === 1` plus a 1.5s settle for its
  control flash; Vimeo `play`). Safety net adds it after 4s regardless.
- CSS owns the fade: `.is-video-ready .bg-video_poster { opacity: 0 }` with a
  transition. Order: slot C. Engine notes: none.

### heroTextReveal

On-load word reveal for the hero heading.

- `[data-hero-title]` on the heading (first match is used).
- `[data-hero-reveal]` on any follower elements (CTA, badge) that should rise
  in on the same timeline, 0.6s before the words finish.
- Lines get `overflow: hidden`, words rise from `y: 110%`. Pre-hide both in
  CSS (`js-loading-flash-prevention.md`). Order: slot C.

### heroImageScale

On-load hero order (M23, N33, V9): the photo scales, then the nav fades in
(`HERO_NAV_DELAY` 0.1s), then the hero copy starts (`HERO_TEXT_DELAY` 0.3s, read
by scrollReveal; shortened from 0.7s and 1.1s by NEW-02, 26 Dec).
On a photo hero the copy delay starts on gsap's first tick after the bundle, or it would run out while
the bundle is still busy and the copy would beat the nav. The photo no longer fades: it is visible from the first paint,
zoomed (V9, 23 Dec, overrides N33 for the photo only). `reveal-prehide.css`
holds the photo zoomed and the nav hidden (the nav only on pages with a hero
photo) with the same 3s fail-safe. Wired in `src/index.ts` right after `scrollReveal()`.

- `.hero-fullbleed-centered_image` inside `.hero-fullbleed-centered_figure`
  (every Hero Fullbleed Centered instance). The figure gets `overflow: hidden`
  from code.
- Scale 1.12 to 1 over 1.8s, `power2.out`, opacity held at 1. A Web Animation
  with no fill, so nothing is left on the photo. Reduced motion: nothing runs.
- D6 video heroes (frame carries `data-video-hero`, set by `mediaVideo`): photo,
  poster and video zoom together and the photo never dissolves (it stays
  hidden by `reveal-prehide.css`). The nav and the hero copy both wait on
  `afterHeroVideo()`: they start their usual delays (`HERO_NAV_DELAY`,
  `HERO_TEXT_DELAY`) once the frame fires `hero-video-shown` (video showing, or
  given up and the photo back), and no later than `HERO_VIDEO_NAV_WAIT` (1.5s),
  so neither can stay hidden (decision 4, 3 Dec). Pages without a video hero
  are unchanged.
- Check: `node --experimental-strip-types --test tests/factory/hero-video-load.test.mjs`.
- Check: `npx playwright test tests/visual/hero-image-scale.spec.ts`.

### mediaVideo

Any media frame can show a video instead of its image (Y1, Y2, Y3). Replaces
`sectionVideo`; wired in `src/index.ts` after `modalStickyBar()`.

```html
<figure data-video-link="{{ CMS link field or component text prop }}">
  <img class="u-image" src="..." alt="" />
</figure>
```

- `data-video-link` on the frame (the element that holds the `<img>`). Works on
  plain elements, inside components and inside Collection List items (every
  frame is handled independently), the hero frame included.
- `data-video-src` (D7) is an alias read the same way: put it on an art or gallery item's image wrapper (`/arts` canvas and pop-up, `/gallery` tile), bound to the Dropbox video field. On `/gallery`, `galleryLightbox` also hands the link to the Webflow lightbox as a `video` item with an html `<video>` (muted, looping, autoplay, controls), so the photo opens its video; a link that is not a playable file keeps the photo.
- Accepts a file (.mp4, .webm, .mov), Dropbox, YouTube or Vimeo link (shared
  parsing in `embedVideo.ts`). Empty or whitespace-only: nothing is injected.
- Dropbox (#428): any `dropbox.com` or `dl.dropbox.com` link (`/scl/fi/` share
  links with `dl=0`, `dl=1` or `raw=1`, old `/s/` links) and direct
  `dl.dropboxusercontent.com` links become the direct file on
  `dl.dropboxusercontent.com`, keeping `rlkey` and dropping `dl`, `raw` and
  `st`. Paste the link exactly as Dropbox's Share button gives it.
- Site Nav menu (24 Dec 2026): the default menu photo sits in `div.site-nav_menu-media` (`data-hover-swap-media="default"`, `data-video-link` bound to the Site Nav prop "Menu Video Link"). mediaVideo lays the video but never autoplays it there (the menu is a fixed overlay hidden by visibility, so it always counts as on screen); navToggle plays it on open and pauses it on close. File and Dropbox links only; a YouTube or Vimeo link would play unseen.
- Hexagon scroll mask panels (#428): put `data-video-link` on the panel's
  image frame (the `<img>`'s parent). When the link is playable,
  `scrollEnlargeSnap` settles the whole frame from `scale: 1.2`, so the video
  and image move together; blank or broken links keep the image-only move.
  Check: `npx playwright test tests/visual/scroll-enlarge-snap-video.spec.ts`.
- Injects a muted, looping, `playsinline` `<video>` (or the iframe
  for YouTube/Vimeo) absolutely covering the frame, copying the image's
  `object-fit` and `object-position`. The image stays underneath as poster and
  fallback and is never moved, so `heroImageScale` still animates it (it
  finds the `<img>` first). Frame gets `position: relative` if static and
  `overflow: hidden`.
- Video poster (3 Dec): optional `data-video-poster="{image url}"` on the same
  frame, or a hidden `<img class="hide" data-video-poster>` inside it (after
  the photo). Webflow cannot bind an image field or image prop to an
  attribute, so the Designer uses the hidden image, bound to: Gallery Photos and
  Art Collection "Video poster" (`video-poster`) on the `/gallery` lightbox and
  `/arts` tile links; the Art Detail Modal "Video poster" prop (bound to the
  same field) on its figure; the Hero Fullbleed Centered "Video Poster" prop
  (group Background) on its figure. When set it is the `<video poster>` (the
  lightbox video's too); when empty the photo is. It never replaces or moves
  the normal image.
  `pnpm video-posters` fills it from each video's first frame with alt text
  (dry run by default; `--apply` to write, `--force` to redo, `--hero` for the
  History hero). The Video posters GitHub Action runs it on every Gallery or
  Arts change (README, "Video posters").
- Hero frames (`.hero-fullbleed-centered_figure`) load and autoplay at once.
  With a poster (3 Dec): `reveal-prehide.css` shows the poster from the first
  paint (no script needed) and hides the photo for good; the video dissolves
  in over it whenever it plays, with no time limit, and a refused autoplay or
  a broken file just leaves the poster. The nav and hero copy do not wait.
  Without a poster (D6): the frame gets `data-video-hero`, which hides the
  photo on the live site only, and the video dissolves in when playing. The
  photo comes back at once when `play()` is refused (Low Power Mode, autoplay
  off) or the video fires `error`, and after `HERO_VIDEO_GIVE_UP_MS` (3s) if it
  is still not playing (decision 5). Either way the frame fires
  `hero-video-shown` for the nav and hero copy (see heroImageScale).
  Poster and video sit above the hero's darkening overlay.
- Every other frame (gallery and art tiles, panels, the Dinings section) is
  lazy (decision 6): `preload="none"`, no autoplay; an IntersectionObserver
  (`rootMargin: 50% 0px`) loads and plays it when it comes within half a
  screen of the viewport and pauses it when it leaves. Its poster (or photo)
  shows until then. YouTube and Vimeo iframes use `loading="lazy"`.
- Reduced motion: no video, image stays.
- Legacy Dinings markup still works: a hidden `[data-section-video="{url}"]`
  just before the section; the section's first image's parent is the frame.
- Check: `npx playwright test tests/visual/media-video.spec.ts`,
  `node --experimental-strip-types --test tests/factory/hero-video-load.test.mjs tests/factory/video-src.test.mjs`.

### carouselVideo (default carousel with video slides, HC1)

`swiperSliders` hands a default carousel (`.swiper.default`) to
`carouselVideo.ts` when one of its slides has a file or Dropbox link. Set
`data-video-link` on the slide, or on a frame inside it that holds the
`<img>`, exactly as for mediaVideo (poster included).

- The video starts from its beginning each time its slide becomes the current
  one, plays once, and its end moves the carousel on. It never runs while
  another slide is current.
- Image slides stay 3 seconds (`CAROUSEL_STILL_MS`).
- **YouTube and Vimeo slides also stay 3 seconds**, whatever the video's
  length: their players give no end signal. Use a file or Dropbox link when the
  whole video must be seen.
- Broken link or refused autoplay: the video is hidden, the slide shows its
  image and moves on after 3 seconds. Reduced motion: no video, 3 seconds.
- A video that loads slowly or stalls moves on after 6 seconds without progress
  (`CAROUSEL_STALL_MS`). The count restarts with every bit of progress, so
  length is no limit.
- Out of view or in a hidden tab, the video and the timer pause, and carry on
  afterwards. Dragging and the dots work as usual; a press holds the timer.
- Order: `swiperSliders()` before `mediaVideo()`. mediaVideo skips a frame that
  already holds a video, so each slide video has one owner.
- Carousels without a file video, and a "carousel" of one slide, are unchanged:
  Swiper's own autoplay, and mediaVideo's looping video.
- A press-and-hold pause (`pointerdown` to `pointerup`) must also end on
  `contextmenu` for a mouse press, never for touch: a right-click or ctrl-click
  menu swallows the release and the carousel sticks until the next click.
  `autoAdvance.ts` still has this fault (#812).
- Check: `npx playwright test tests/visual/carousel-video.spec.ts`.

### navToggle

Mobile nav open/close with a11y state and scroll pause.

```
[data-nav="header"]        gets is-nav-open
  [data-nav="open"]        toggle (button preferred; a div gets role, tabindex, Enter/Space)
  [data-nav="menu"]        menu panel (id assigned if missing, wired to aria-controls)
    [data-nav="list"]      children fade in on open, out on close
    a[data-nav="link"]     clicking closes the menu
```

- `aria-expanded` and `aria-label` ("Open menu" / "Close menu") stay in
  sync on the toggle.
- Toggle icon: an SVG inside the toggle with exactly three `rect` bars
  morphs to an X on open (GSAP: top and bottom bars take 20x2 geometry and
  rotate +/-45deg about `svgOrigin` 18.5 8, the middle bar fades) and
  reverses immediately on close, together with `aria-expanded`. Bars are
  matched by their `y` attribute, not DOM order. The X geometry assumes the
  Guild hamburger's 37x16 viewBox. Reduced motion snaps. Other toggle
  content (text, a different icon) is left alone.
- Below 991px the engine is paused on open and resumed in the close
  timeline's `onComplete`, after the fade. Add `data-nav-lock="always"` to
  `[data-nav="header"]` to pause it at every width, for a menu that is full
  screen on desktop too (the Guild Site Nav uses this).
- A link toggle (`a[href="#"]`) does not jump the page; Enter on it toggles
  once.
- Escape closes. `is-nav-open` is removed after the item fade, so style the
  header background, blur and menu visibility in CSS on `.is-nav-open`. No
  colours live in the script. Order: slot D.

### imageHoverScale

Scales `[data-hover-scale]` while its parent is hovered; the parent gets
`overflow: hidden`.

- `data-hover-scale` (empty or `"true"` scales to 1.1) or a number such as
  `data-hover-scale="1.05"`.
- Optional `data-hover-scale-duration="0.8"` (default 0.5s).
- Skipped when `(hover: hover)` does not match, so touch taps never stick.
- Put the image inside its figure wrapper (the parent is the hover target and
  clip box). Order: slot D.

### imageTrailHover

Image trail on hover: linked images spawn under the mouse as it moves across a
zone, and the newest one always sits under the pointer so a click follows its
link. Built for home section 14 (`heading-wide-image-cta`), where each image is
an Arts CMS item linking to its anchor on the Arts page.

- Zone: `[data-image-trail-hover]` on the media wrapper. The Designer class
  sets `position: relative`, the size, and `overflow: hidden` (with the
  clipped corner shape) so images clip at the edge.
- Items: `[data-image-trail-hover-item]` on each link, typically the Collection
  Item or an `<a>` inside it, `href="/arts#{{slug}}"`, wrapping the figure and
  image. Set the item width in its class (about 20.5rem; the design ratio is
  328 x 467). The module sets `position: absolute`, centring and `autoAlpha`
  on items; do not hide them with `display: none` in the Designer.
- Optional on the zone: `data-image-trail-hover-threshold` (px of pointer
  travel between spawns, default 100), `data-image-trail-hover-max` (images
  visible at once, default 3), `data-image-trail-hover-duration` (fade-in
  seconds, default 0.6; fade-out is 75% of it).
- Items cycle in DOM order. Visible items get `is-active`; when more than
  `max` show, the oldest fades out; leaving the zone fades them all.
- Touch devices (`hover: none`) and `prefers-reduced-motion: reduce` get the
  end state with no animation: the first `max` items stacked around the zone
  centre, so they stay tappable. `gsap.matchMedia` swaps modes live.
- Hidden items are `visibility: hidden`, so keyboard users cannot tab to them;
  keep the section CTA as the keyboard path.
- Arts page dependency: each Arts dialog on `/arts` has its `id` bound to the
  art item's slug; the Home trail links use `cmsItemLinks` with
  `data-cms-link-anchor` to point at `/arts#{slug}`, and `modals()` opens that
  dialog on load.
- Local preview: `pnpm dev`, then
  `http://localhost:3001/image-trail-hover.html` (fixture in
  `tests/visual/fixtures/`); check with
  `npx playwright test tests/visual/image-trail-hover.spec.ts`. Order: slot D.

### viewSwitcher

Grid / list (or any named views) switch persisted in localStorage.

- Toggles: `[data-view="grid"]`, `[data-view="list"]`. Optional
  `data-view-default` on one toggle; optional `data-view-key="works-view"` on
  any toggle (default key `view-switcher`).
- Panels: `[data-view-panel="grid"]`, `[data-view-panel="list"]` (at least
  two).
- Active toggle and panel get `is-active`; toggles get `aria-pressed`. Hide
  inactive panels in CSS. Storage reads and writes are wrapped in try/catch
  (private mode). Order: slot E.

### cmsFilterLinks

Deep links into a Finsweet CMS Filter listing.

- `a[data-filter-path="works"][data-title="{{ Category }}"]` becomes
  `/works?category=Category+name`.
- Optional `data-filter-param` changes the query key (default `category`); it
  must match the field the listing page filters by. Order: slot E.

### cmsItemLinks

Builds CMS item URLs for links Webflow cannot bind headlessly: the
Collection List "Current item" link and links to a referenced item (both are
Designer-only settings). Used by the /happenings and /blog listings and the
Happenings & Stories template (F30).

| Attribute | Element | Required | Value |
| --- | --- | --- | --- |
| `data-cms-link-slug` | `a` (Link or Link Block) | yes | bound to a CMS Slug field (the item's own Slug, or Reference > Slug) |
| `data-cms-link-path` | same `a` | no | static collection path, e.g. `happenings-stories` |
| `data-cms-link-anchor` | same `a` | no | empty; joins path and slug with `#`, e.g. `/arts#oceano` |

- `a[data-cms-link-path="happenings-stories"][data-cms-link-slug="{{ Slug }}"]`
  becomes `/happenings-stories/{slug}`.
- With no `data-cms-link-path`, the result is `/{slug}`. The post template's
  "learn more" button binds the slug to Category > Slug, so the Post
  Categories slugs `happenings` and `blog` resolve to the static
  `/happenings` and `/blog` listing pages.
- Leading and trailing slashes in either value are ignored. An empty slug
  leaves the Designer href untouched, so keep a sensible static link (`#` on
  cards, `/happenings` on the back link) as the no-JS fallback.
- Once a native Designer "Current item" link is set, the module writes the
  same URL, so the two coexist harmlessly. Order: slot E, before
  `galleryFilter()`; it only rewrites `href`, so nothing depends on it.

### filterPanels

Accessible disclosure dropdowns for a filter bar, replacing the Webflow
Dropdown (which opens after a swipe ends on it).

```
[data-filter-panel="topic"]
  button[data-filter-panel-toggle]
  [data-filter-panel-content]
```

- One panel open at a time; toggle click toggles. Choosing a radio or
  checkbox, or clicking a `[fs-cmsfilter-element="clear"]` inside, closes
  it. Range sliders and search keep it open. Outside click and Escape close;
  Escape returns focus to the toggle.
- `is-open` on toggle and content; `aria-expanded` / `aria-controls` wired.
- Clicks ending a touch that travelled more than 10px are ignored (swipe
  guard; essential under ScrollSmoother normalizeScroll, harmless on Lenis).
- Webflow publishes radio groups as `name="radio"` unless the group name is
  set; set the radio group name in the Designer. Order: slot F, first.

### scrollHint

State classes for horizontally scrolling rows, since iOS ignores custom
scrollbars.

- `[data-scroll-hint]` on the scrolling element.
- Sets `is-overflowing`, `is-at-end`, and `--scroll-thumb-size` /
  `--scroll-thumb-offset` (percentages) for a custom indicator. Order: slot F.

### finsweetRefresh

Single ScrollTrigger refresh point for Finsweet CMS Filter v1 rehydration.

- Activates when any `[fs-cmsfilter-element="list"]` exists.
- Pushes a `cmsfilter` callback onto `window.fsAttributes ??= []` and hooks
  each list's `renderitems`.
- Not-yet-loaded images in rendered items share a 100ms trailing debounce;
  all requests in a frame collapse into one `ScrollTrigger.sort()` then
  `ScrollTrigger.refresh(true)` on the next frame.
- MutationObserver (childList, no subtree) on each list as a fallback.
- Order: slot F, before `filterActiveState` and any project filter module.
  Engine notes: engine-neutral.

### filterActiveState

Mirrors Finsweet filter state onto styleable classes.

- Inside `[fs-cmsfilter-element="filters"]`:
  - `[data-filter-option]` around each radio/checkbox gets
    `fs-cmsfilter_active` while checked.
  - The parent of each `[fs-cmsfilter-element="clear"]` ("All") gets
    `fs-cmsfilter_active` while nothing in its group (closest
    `[data-filter-panel]`, else the form) is set.
  - `[data-filter-clear-all]` gets the template `hide` class until any filter
    in the form is set.
- Opt-in `data-filter-panels` on the form: each `[data-filter-panel-toggle]`
  gets `fs-cmsfilter_active` while its panel has a value, and a
  `[data-filter-label]` inside the panel shows the checked option's label
  text (restored when cleared).
- Order: slot F, last of the group.

### scrollReveal

Scroll reveals for any block, set in the Designer as a custom attribute or applied in code. Each plays once as the block's top reaches 90% of the viewport, about 20% shorter than the first version and eased out, so copy settles before mid-screen under Lenis (2026-11-12). Wired in `src/index.ts` after `gsapBasicAnimations()`.

**Code-applied coverage.** `AUTO_REVEALS` in `scrollReveal.ts` maps shared component classes to a mode (`text-mask` for header, text and footer groups, `image-fade` for figures), so every page and CMS template using the component reveals with no Designer attribute. A Designer `data-reveal` wins. Blocks inside modules that animate their own copy or media are skipped (`OWNED`: enlarge-snap content, history collapse, offers sliders, image-stack collapse, rooms quiz, hover-follow items, room preview, dialogs, Swiper, forms). To add a component, add its wrapper class to the map; if it can sit in the first screen, add it to `docs/reference/site-head/reveal-prehide.css` too.

**Staggered rows and mobile-only reveals (#233).** `STAGGERED_REVEALS` tags repeated rows in code with a delay of 0.1s per row (capped at 0.5s): each FAQ `.accordion_question` text-masks in and its `.accordion_item` (divider) fades in (M12); `form-split-script-contact` fieldset headers and fields fade in with `fade-only` (M30), skipping the `form` guard because the fields are the point. `MOBILE_REVEALS` run below 768px only, through `gsap.matchMedia` (reverted past it, desktop untouched): Home collage `.home-art-stories_trail-figure` fades in with `fade-only` as each reaches the trigger line (M4), and Corporate "Why teams choose the Guild" row images (`.feature-grid-dark-eyebrow_item-figure`, or any figure inside `.feature-grid-dark-eyebrow_item`) scale and fade with `image-fade` (M39); a no-op until the Webflow ticket adds them. Reduced motion shows everything at once. Fixture test: `tests/visual/scroll-reveal-fade-only.spec.ts`.

**Timelines are measured at once.** A new `gsap.timeline` with a `once` ScrollTrigger here must call `measureNow(timeline)`. GSAP otherwise measures several passed ones together, on a refresh low on the page, and the error stops the rest of the start-up.

**Flash prevention.** `reveal-prehide.css` (bundled) hides `[data-reveal]` and the first-screen auto classes while `html.w-mod-js` lacks `.reveal-ready`; `index.ts` adds `.reveal-ready` right after `scrollReveal()`. A 3s CSS animation shows them if the bundle never runs.

| Attribute | On | Effect |
|---|---|---|
| `data-reveal="fade"` | any block | soft dissolve: fades in while rising 2rem (1.2s, power3.out) |
| `data-reveal="text-mask"` | a heading, paragraph or a wrapper | line mask via `lineMaskReveal`: each line's words rise from behind their edge; buttons and figures inside rise from their own clip |
| `data-reveal="fade-only"` | any block | opacity 0 to 1 only (0.8s, power1.out): no rise, no text mask, no zoom. For form fields and collage images |
| `data-reveal="image-mask"` | the figure or image wrapper | mask reveal: the block opens upward from its bottom edge while the image inside settles from 1.15 scale |
| `data-reveal-delay="0.2"` | with any of the above | seconds to wait, to stagger neighbours |
| `data-reveal-start="60"` | with any of the above | viewport percentage from the top (0 to 100) at which the element's top triggers the reveal (`60` is `top 60%`); missing or invalid keeps `top 90%`; still plays once |

Reduced motion shows everything at once. Do not combine with `.fade-in`, `.slide-in` or `data-scroll-text-reveal` on the same element.

### scrollTextReveal

Scroll-triggered line reveal.

- `[data-scroll-text-reveal]` on a text element: lines rise in, staggered.
- On a wrapper with children: each child is split and revealed, delayed by
  its index.
- Lines get `overflow: hidden`; words rise from `y: 110%`. SplitText
  `mask: 'lines'` is not used because its extra inline-block layer rewraps
  short phrases.
- Waits for `document.fonts.ready`, then `ScrollTrigger.refresh(true)` in a
  rAF. Pre-hide targets in CSS. Do not apply to elements whose spans a hover
  script owns (text-roll buttons). Order: slot G.

### galleryFilter

Category filter for a gallery grid, driven by the sticky subnav tag pill
(Gallery page section 02). Arts page detail modals reuse `modals()`.

| Attribute | On | Value |
|---|---|---|
| `data-gallery-filter` | section root | none; one per gallery, several per page are independent |
| `data-gallery-filter-tag` | each tag button or link | category slug; `all` or empty shows every item |
| `data-gallery-filter-item` | each grid item | one or more categories, comma-separated (`Dining, Amenities`) |
| `data-gallery-filter-empty` | optional message | none; gets `is-active` when nothing matches |

- Matching is case-insensitive and treats spaces as hyphens, so a CMS-bound
  category name (`Private Dining`) matches a tag slug (`private-dining`).
- Hidden items get the template `hide` class. The active tag gets
  `is-active` and `aria-pressed="true"`; style `is-active` on the tag class.
  The root gets `data-gallery-filter-active="{category}"` for CSS hooks.
- Initial tag: the one carrying `is-active` in the Designer, else `all`.
- Transition: non-matching items fade out (`autoAlpha`), the grid reflows,
  newly matching items rise in with a stagger. Rapid clicks settle on the
  last tag. After each change it calls `ScrollTrigger.refresh(true)` and, if
  the grid top has scrolled above the viewport, scrolls the root back into
  view.
- `prefers-reduced-motion: reduce`: classes switch instantly, no tweens.
- Sticky tag bar is CSS only: `position: sticky; bottom: 2rem` on the tag
  wrapper, placed after the grid inside the root.
- Arts detail modal: give each piece `data-modal-open="{slug}"` and build one
  dialog per piece with the CMS pattern in `modal-setup.md`. No extra code.
- Local preview: `pnpm dev`, then
  `http://localhost:3000/fixtures/gallery-filter.html`; check:
  `npx playwright test tests/visual/gallery-filter.spec.ts`.
- Order: slot E. It mutates layout, so it runs before slot G reveals.
- Live use: `/gallery` `section_gallery-all` (Q040), tags are links with
  `role="button"`; the tag pill reuses `tab-pills-intro_tabs`.

### galleryCanvas

/gallery and /arts photo grids as a 100vh drag and zoom board ("Gallery canvas" in CONCEPTS.md; plan `src/utils/galleryCanvas.ts`).

- Root `[data-gallery-canvas]` on the `[data-gallery-filter]` section. The items' common parent is the board (`.gallery-all_grid`), its parent the window (`.gallery-all_scroller`); layout CSS in `docs/reference/site-head/gallery-canvas.css` (bundled into `site.css`), scoped to the attribute so venue galleries keep their grid.
- Controls: `[data-gallery-canvas-zoom="out|reset|in"]` links (out and in drawn as circled minus and plus, `aria-disabled` at the ends; the reset link reads "zoom" and resets to Normal, its aria-label names the level).
- Touch (Figma 19 Nov): the root gets `is-gated`; the board is still and a swipe scrolls the page until the visitor taps the window or `[data-gallery-canvas-enter]` ("tap to enter gallery", in `.gallery-all_enter`). Then `is-entered`: the window is fixed full screen over the nav, page scroll stops, a finger drags the board, and the filter bar (full width, `data-tab-dropdown-hint="filter by"`) sits above zoom (left) and `[data-gallery-canvas-exit]` (right, in `.gallery-all_exit` inside `.gallery-all_controls`). Exit or Escape leaves. The joystick is retired (hidden).
- Hint (NEW-05, optional): `[data-gallery-canvas-hint]`, the "click / drag" label, a Webflow element placed directly in the root beside `.gallery-all_enter`, positioned absolute over the window (from 992px the root is a grid), never inside the window or board, and with no `data-reveal` (it would show the hint again). The module only hides it: it takes no pointer events and fades out at the first drag, photo click, zoom step (buttons or keys) or arrow key, staying gone until the page is loaded again. Hovering, scrolling, a zoom button that changes nothing and the filter leave it. Reduced motion: no fade. Touch: never shown; `gallery-canvas.css` hides it before the script runs, so paste that file into the Gallery Canvas Styles embed when adding the hint.
- Rows: fixed height (414 / 320 / 224px), photos at their natural aspect, never stretched or cropped, each row centred (rows may differ in width; Stephen 9 Dec), never repeated. No row holds a single photo while two or more are shown. Board width follows the photo count: about the window's shape, at least 1.5 window widths (2.5 on phones); `data-gallery-canvas-width="<n>"` on the root fixes it at n window widths. Edges fade into the section colour (`::after` on the window). Zoom steps 0.33 (wide), 0.5 (overview), 1 (normal), 1.6 (close up); rows are packed so the board fits across at the overview (V29, #661). Photos take a new mixed order on every visit, no category more than three in a row, moved in the page so the lightbox follows it (V27). Dragged to its ends, the board's first row rests below the fixed nav and its last row above the zoom and category bars, both measured live (V28).
- Mouse: GSAP Draggable + InertiaPlugin (Webflow GSAP 3.15.0 plugins, must be loaded on the site). The wheel always scrolls the page; zoom is the three buttons only. Touch: the board is still until the visitor taps to enter (see above).
- Listens for `gallery-filter:change` (dispatched by galleryFilter) to re-lay out and glide back to centre at the zoom step the visitor chose.

### roomListHoverPreview

Hover preview for the all-rooms dialog (Q007, component Room List Hover
Preview on `/rooms`). Hovering or focusing a room name shows that room's
photo, name, specs and "view more" in the media column.

| Attribute | On | Value |
|---|---|---|
| `data-room-preview` | dialog root | none; one per page |
| `data-room-preview-trigger` | each room link | room key, e.g. `cozy-king` |
| `data-room-preview-panel` | each preview `article` | the same room key |

- The active link and panel get `is-active`; inactive panels get
  `aria-hidden="true"`. Webflow carries `is-active` on the reference room, so
  the dialog shows a photo before the module runs.
- The All / Rooms / Suites tabs are the `galleryFilter` contract on the same
  root (`data-gallery-filter`, `-tag`, `-item`). When a filter hides the
  active room, the first visible room becomes active.
- Open and close are `modals()` (`id="all-rooms"`, triggers carry
  `data-modal-open="all-rooms"`).
- Gotcha: a family class that sets `display` on the filtered items beats the
  template `.hide` (same specificity, later in the CSS), so `_item` sets no
  `display`.

Fixture and spec: `tests/visual/fixtures/room-list-hover-preview.{html,ts}`,
`tests/visual/room-list-hover-preview.spec.ts`.

### map

Styled Google map with list-linked markers (F13, Map Feature Image Bg on
the legal and corporate template), ported from Editoria. Google Maps JS API,
loaded on demand when the map nears the viewport. No key in source: the
referrer-restricted browser key is an attribute set in Webflow.

| Attribute | On | Value |
|---|---|---|
| `data-map` | element the map fills (the map figure) | none |
| `data-map-key` | same element | Google Maps browser key |
| `data-map-zoom` | same element, optional | starting zoom, default `15`; the map fits all markers but never zooms closer than this |
| `data-map-home` | same element, optional | `lat,lng` of the hotel (non-interactive marker) |
| `data-map-home-title` | same element, optional | marker tooltip, e.g. `The Guild Hotel` |
| `data-map-item` | each address row, same section | none (title = first child's text) or a title |
| `data-map-coordinates` | each row (bound to the 📍 Map Places Coordinates field) | `lat, lng`, as Google Maps copies it |
| `data-map-directions` | the Directions link in a CMS row | none; its href is set to Google Maps directions |

- Rows come from the 📍 Map Places collection (name, walk time, coordinates,
  order). Without `data-map-coordinates`, coordinates come from the row's
  directions link:
  `https://www.google.com/maps/dir/?api=1&destination={lat},{lng}`. A row
  without one gets no marker; with no markers, or no key, nothing loads.
- Hover or focus on a row highlights its marker; hover or click on a marker
  highlights its row. Both get `is-active`; style `.map-feature_item.is-active`
  in Webflow. Clicking a row (outside its link) also pans to the marker.
- The Maps API script is fetched once the page has loaded and the browser is
  idle (`importLibrary` only, no map load is billed); the map itself is still
  built when the figure comes within 400px of the screen. The map does not
  swallow wheel events (`gestureHandling: 'cooperative'` leaves them to the
  page), so no `data-lenis-prevent` or pointer-events switch is needed.
- The static image stays underneath as the fallback. On a key or referrer
  error Google calls `gm_authFailure` and the map canvas is removed.
- Pin colours: places copper `#906E58` with an army green `#29310C` ring
  (SW-04, 26 Dec), a selected place terracotta `#F26849`, the hotel army green.
  Check: `npx playwright test map-pins`.
- Styling is a legacy `styles` array (no Map ID), so markers are custom
  `OverlayView` buttons, not Advanced Markers.

### navContrast

Unwired since F01: `navTheme` replaces it (one nav colour module only). Kept for reference.

Switches the fixed Site Nav to dark text while its bar sits over a light
background (the cream bands below photo heroes, first seen on Wellness).

- Adds `is-on-light` to `[data-nav="header"]`; the Webflow combo class
  `site-nav_component.is-on-light` sets the dark text colour (every nav
  child uses `color: inherit`).
- Detection samples the bar's midline with `elementsFromPoint` at 25, 50 and
  75 percent of the width and needs a majority that includes the centre
  point (the logo). At each point the first
  element under the header with an opaque background colour decides
  (luminance above 0.5 is light); elements under 24px in either dimension
  (dividers) are skipped. Images, video and background images
  count as photos and keep the cream text.
- Skipped when the header text is already dark (the Dark variant), and the
  class is removed while the menu is open (`is-nav-open`).
- Updates on scroll (one read per animation frame), resize and header class
  changes.

### roomGridHoverReveal

Hover reveal on the `/rooms` room grid (Q033): the guests and size line
(`.rooms-collection-room-grid_details`) and the "view more" pill (`footer`)
inside each `.rooms-collection-room-grid_card` stay hidden until the card is
hovered or focused.

- Class contract only; no attributes. The card name is found by its class
  `.rooms-collection-room-grid_heading` (any tag, so an h3 turned into a p still
  works), with h2 or h3 as the fallback. Webflow shows the details, so touch
  devices and a failed bundle keep them visible.
- Skipped unless `(hover: hover) and (pointer: fine)` matches.
- F27: the /rooms grid is now a Collection List of 🛏️ Rooms. The card Link
  inside each Collection Item keeps the class `rooms-collection-room-grid_card`
  and the same children, so the contract is unchanged. Collection items render
  server-side, so binding once at init still covers every card.

### Heading tags and scripts (#420)

Scripts must not depend on a heading's tag, because the SEO tag changes (h2 to p, div to h3) leave the class alone.

- Dialog title: `data-modal-title` or `.overlay-detail-panel-modal_heading`, else the first h1 to h6.
- Room grid card name: `.rooms-collection-room-grid_heading`, else h2 or h3.
- Rooms quiz panel heading (focus target): `.rooms-collection-quiz_heading`, else h2 or h3.
- `scriptReveal` picks up h1 to h6 and p set in the script font; a div is not picked up until it becomes one of those tags.
- `lineMaskReveal` targets h1 to h6, p, figure, `.button` and any `[data-line-mask]`; a div needs `data-line-mask` (it is picked up as a text block only with `data-line-mask="text"`).

### hoverImageSwap

Feedback F25 and F40: on every /rooms quiz step, hovering or focusing an
option crossfades the step's photo to that option's image. Leaving the
options (pointer or focus) restores the default photo.

| Attribute | On | Value |
|---|---|---|
| `data-hover-swap` | root (each quiz step panel) | `true`. Guard selector; one swap per root. |
| `data-hover-swap-list` | options wrapper (optional) | `true`. Mouse leaving it restores the default. Falls back to the root. |
| `data-hover-swap-trigger` | each option | key, for example `just-me` |
| `data-hover-swap-media` | each stacked image in one figure | the same key; `default` on the resting image |

- All media are absolutely positioned full-cover in one figure
  (`rooms-collection-quiz_image` already is). Without a `default` key the
  first media is the resting image.
- No-JS fallback: non-default media carry the combo
  `rooms-collection-quiz_image is-swap` (opacity 0, visibility hidden), so
  only the default shows if the bundle fails.
- The active media gets `is-active`; fades use `autoAlpha` (0.6s,
  `power2.out`). Hover swaps only on fine pointers; focus always swaps.
- Reduced motion: the swap is instant.
- Never touches the option links' classes, `aria-pressed` or clicks; quiz
  selection belongs to `roomsQuiz`.
- A `hover-swap:reset` event on the root restores the default photo;
  `roomsQuiz` fires it when it hides a step, so a hovered photo is not left
  showing when the visitor comes back.
- On /rooms the option images come from the Quiz Options Collection List in
  each figure, after the static `default` photo.

#### Book a table pop-up (N35)

The `#book-table` dialog needs no Designer markup. `hoverImageSwap` builds
the contract at runtime (`prepareVenueSwap`): the static left photo becomes
the `default` media, each venue row's photo (`.overlay-detail-panel-modal_item`
`img`) is cloned into the left figure as absolute stacked media
(`venue-0`, `venue-1` ...), and each row gets `data-hover-swap-trigger`.
The dialog gets `data-hover-swap-keep`, which makes leaving the list keep
the last photo instead of restoring the default. Fine pointers only; phones
hide the left figure, so nothing shows there. Row order follows the CMS
list; the row photo is the venue photo.

#### Site Nav menu (#186, #188)

The open menu uses the same contract, so hovering a page link dissolves the
menu background to that page's photo. Built in the Site Nav component
(`fc94d1a2-3399-4de0-e836-0233a6c86cdf`); no nav-specific code.

| Attribute | On | Value |
|---|---|---|
| `data-hover-swap` | `.site-nav_menu` (`[data-nav="menu"]`) | `true` |
| `data-hover-swap-list` | `.site-nav_menu-list` | `true` |
| `data-hover-swap-trigger` | each `.site-nav_menu-link` | page key: `rooms`, `dining`, `wellness`, `happenings`, `history`, `meetings`, `neighborhood`, `arts`, `gallery`, `blog`, `contact` |
| `data-hover-swap-media` | each `img.site-nav_menu-image` in `.site-nav_menu-figure` | the same key; `default` on the original first image |

- `site-nav_menu-image` is absolute full-cover, so the images stack; every
  non-default image carries the combo `site-nav_menu-image is-swap`
  (opacity 0, visibility hidden).
- Each image's source is bound to a Site Nav Image property (group "Menu
  images"): "Menu image: Default", "Menu image: Stay", "Dine", "Wellness",
  "Happenings", "Our History", "Meetings & Events", "Neighborhood", "Art",
  "Gallery", "Blog", "Contact". Alt text is `inherit`, so it follows the
  chosen image's library alt.
- To change a photo site-wide: open the Site Nav component and change the
  property's default in the Properties panel. Changing it on one page's
  instance changes only that page.
- To add a page: add an Image property, an `is-swap` image bound to it with
  a new media key, and a link with the same trigger key.
- Starting photos are each page's hero image (blog reuses the rooms photo
  until it has its own).

### roomsQuiz

Feedback F26: the /rooms quiz shows one step at a time; clicking an option
records it and advances, and after step 3 the results show the client's
one room for the three answers, from the table in
`src/utils/roomsQuizResults.ts` (RQ1, #794; client files of 14 Dec 2026 in
`docs/feedback/source/2026-12-16/`). Plan: `src/utils/roomsQuiz.ts`.
Ids: `docs/reference/webflow-ids.md` "F26 Rooms quiz CMS".

| Attribute | On | Value |
|---|---|---|
| `data-rooms-quiz` | the quiz section (`id="rooms-quiz"`) | `true`. Guard selector. |
| `data-rooms-quiz-step` | each step panel (`rooms-collection-quiz_component`) | `1`, `2`, `3` |
| `data-rooms-quiz-option` | each option link (Quiz Options list) | option slug |
| `data-rooms-quiz-back` | back link on steps 2 and 3 | `true` |
| `data-rooms-quiz-results` | the recommendations and room grid sections | `true`; hidden by an `is-hidden` combo |
| `data-rooms-quiz-count` | one corner box inside each room card | `true`; no longer used: the quiz empties it and keeps it hidden until the Designer removes it (#799) |
| `data-rooms-quiz-closest` / `-empty` / `-loading` | old result lines | `true`; kept hidden, results no longer produce them |
| `data-rooms-quiz-restart` | "back to the quiz" on the results | `true` |
| `fs-cmsnest-element="list"` | the room grid collection list | each of its items is a card, identified by the room page its link points to (`/rooms/{slug}`) |
| `data-scroll-flush` | the quiz section, the recommendations section and the /meetings proposal form | `true`; `smoothScroll.scrollTo` lands them at the viewport top instead of below the transparent fixed nav |
| `data-header-theme` | the quiz section | `white`: navTheme keeps the cream nav over the burgundy panel and photo (the section itself is transparent, so it would read as light) |

- Nothing in the quiz is `display: none`, so search engines read every step
  and result. Hidden steps, results, lines and cards are `visibility: hidden`,
  out of the layout (absolute) and `inert`; the CSS is bundled from
  `docs/reference/site-head/rooms-quiz-crossfade.css` (the Designer base
  `display: none` on `.rooms-collection-quiz_component` is overridden there).
  Results and lines still carrying the old `hide` combo are switched to
  `is-hidden` on load.
- The visible panel carries `is-active`. Step 1 has it in the
  Designer, so without JS step 1 shows alone and the results stay hidden.
- Selecting adds `is-active` and `aria-pressed="true"` to the option and
  leaves its other classes (`is-fill`, variant) alone; the selected look is
  the Designer combo `.button.is-chamfer.is-outline-light.is-fill.is-active`
  plus the button system CSS in `docs/reference/site-head/button-system.css` (Site Nav embed).
- Focus moves to the new step's heading (given `tabindex="-1"`). Space on an
  option selects it; Enter clicks natively. Option, back and restart clicks
  call `preventDefault()` (the links carry `href="#"` or `#rooms-quiz`).
- After step 3 the quiz stays on step 3; the results show, scroll into view
  through the engine's `scrollTo`, then `ScrollTrigger.refresh(true)`.
- Results: the table names exactly one room per answer set
  (`guests|stay|priority` by option slug). That room's card shows and gets
  `is-wide` (`.rooms-collection-room-grid_item.is-wide` spans both columns
  at 16:9; the card fills it through `height: 100%` and the `width: 100%`
  in `rooms-quiz-crossfade.css`); every other card gets `is-hidden`. There are no alternates, room counts or high-floor requests.
  The four accessible rooms are not in the client's table, so they never
  show.
- CMS Nest (v1, /rooms head code) and the room Quiz options tags are left in
  place but no longer read: results show at once on step 3.
- The all-rooms dialog's "back to the quiz" (`#rooms-quiz`) is handled by
  `modals()`; the quiz keeps its state, so the visitor returns to their step.

### hoverFollowImage

Each item's own photo follows the pointer while that item in a grid is
hovered (legal/04 "why teams choose the guild" on the Legal Corporates
template). V21 and V22 (23 Dec): the photo is the item's own image and the
module makes the floating frame itself.

| Attribute | On | Value |
|---|---|---|
| `data-hover-image` | zone (list or grid wrapper) | none |
| `data-hover-image-item` | each hover target | none; its first `img` is the photo its hover shows |

- The photo is the item's first `img`: today the phone photo
  (`feature-grid-dark-eyebrow_item-figure`, shown under the item below
  768px), on the V20 component its Photo prop. It is read on every hover, so
  replacing an item's photo in the Designer changes its hover. `src`,
  `srcset` and `alt` are copied; `sizes` is set to the frame width (377px).
- `data-hover-image-src` and `data-hover-image-alt` are no longer read
  (leftover attributes are harmless; remove them in the Designer).
- The module appends `figure[data-hover-image-frame]` to the zone
  (`aria-hidden`, 23.5625rem wide, aspect 377/486, 50% black tint, z-index
  10, inline styles), makes the zone `position: relative` if static, centres
  the frame on the pointer with `gsap.quickTo` and fades it with
  `autoAlpha`. Nothing for it sits in the Designer.
- An old shared `[data-hover-image-media]` figure left in the zone is
  removed at init and never shown; delete it in the Designer (V22).
- The hovered item's text rises above the frame (`hover-follow-text.css`,
  `.feature-grid-dark-eyebrow_item.is-active > *` at z-index 12).
- On the first pointer entry into the zone every item photo is preloaded at
  the frame size.
- The hovered item and the visible frame get `is-active`.
- Below 768px, on touch devices and with `prefers-reduced-motion: reduce`
  nothing follows the pointer (touch and reduced motion get no frame at
  all); the phone photos show under their items as the Designer sets them.
- Fixture test: `tests/visual/hover-follow-image.spec.ts`.

### historyStickyYear

History page scroll animations (Figma History-Animation-1 and
History-Animation-2). Two independent halves in one module; each runs only
when its root attribute is present. Order: slot G.

Sticky year label (component `timeline-sticky-year-scroll`, `history/05`):

| Attribute | On | Purpose |
|---|---|---|
| `data-history-sticky-year` | section | Root. |
| `data-history-sticky-year-label` | the year badge | Element that stays in view. Make it sticky in the Designer (`position: sticky` on it or its wrapper); the module does not pin it. |
| `data-history-sticky-year-text` | text inside the badge (optional) | The node whose text is swapped and tweened. Defaults to the label. Set its initial text to the first year. |
| `data-history-sticky-year-item="1924"` | each milestone block | The value is the year shown while the block crosses the viewport centre. Falls back to the block's text when empty. |

- The active item gets `is-active`; the label rolls out and in (`yPercent`
  plus `autoAlpha`, 0.5s). Between items the last year stays.
- Reduced motion: the text swaps instantly, no tween.

Collapse gallery (component `gallery-row-dark-titled`, `history/06`):

| Attribute | On | Purpose |
|---|---|---|
| `data-history-collapse` | section | Root, pinned for the scrub. Give it `overflow: clip` (the full-screen image overshoots) and a height of about `100vh`. The module sets `position: relative` inline if the root is static. |
| `data-history-collapse-item` | each image wrapper (`figure`) | Slides into the stack. The first item (or `="bleed"`) rides on top and is the one seen full bleed: this same figure and image open to full bleed. Mask only, never scale (F48, Stephen's rule; supersedes the F45 scale lockstep): on init the module lays the img out at the full-bleed frame size (`vw x min(root height, vh)`, `object-fit: cover`, `sizes=100vw`), centred on its figure and overflowing it, so the card is a window onto the full-size photo. Only the figure's `clip-path` opens (negative inset) to reveal the rest. Layout re-runs on `refreshInit`. |
| `data-history-collapse-fade` | heading and caption wrappers (optional) | Mask in line by line once on arrival, then fade out while the stack forms. |
| `data-history-collapse-distance="3"` | section (optional) | Pin length in viewport heights. Default 3. |
| `data-history-collapse-caption` | text overlay (optional) | A Designer element, direct child of the section root. Default it to `opacity: 0; visibility: hidden` in its class; the module sets `z-index: 4` and `pointer-events: none` and fades it in (`autoAlpha`) at 2.2, once the clip is full. Under reduced motion the module does not run, so it stays hidden. |

- Timeline (2.8 units): items slide to the centre into one stack (0 to 1);
  from 1 to 2.2 the bleed figure's `clipPath` opens from `inset(0px)` to a
  negative inset to the viewport size (the img never scales); the caption fades in (2.2 to 2.6), then it holds until
  the pin ends. It does not return to the grid (F09). The card shows the
  centre of the full-size photo from init onward, so nothing recrops.
- `.history-landmark_overlay` in the bleed figure is sized to the same frame as the photo, so the gradient always ends at the photo's bottom.
- One GSAP property per element (F20): `clipPath` is tweened only on the
  figure and `x`/`y` only on the items, so a scrub reverse cannot restore a
  stale pre-state. Reverse returns to `inset(0px)`. See
  `docs/services/gsap-lenis.md`
  and `history-landmark-one-element-clip-scale-lockstep.md`.
- The page section after the pin (`gallery-mosaic-captioned` on History):
  its first figure is hidden on History because the pinned image plus
  caption replaces it.
- Offsets are measured through the `offsetParent` chain, so refreshes
  mid-scroll stay correct.
- Reduced motion: nothing is created; the gallery shows as the 4 landmark cards, with no caption.
- Local check: `pnpm exec playwright test history-sticky-year` (fixture in
  `tests/visual/fixtures/history-sticky-year.html`; add `--headed` to watch).

- Label never fades (F19 reverted v1.1.5 avoidance): the label paints over
  timeline text because its sticky wrapper has `z-index: 2`. Only the year
  text inside it tweens on a year change. `[data-history-sticky-year-avoid]`
  is no longer read.

### imageStackCollapse

A row of images slides together on scroll into a stack of one: every image
ends exactly behind an anchor image, with no rotation. Scrubbed, so scrolling
back up fans them out again.

| Attribute | On | Value |
|---|---|---|
| `data-image-stack-collapse` | the row wrapper | required; also the scroll trigger |
| `data-image-stack-collapse-item` | each image wrapper (figure) | required, at least two |
| `data-image-stack-collapse-item="anchor"` | the image that stays put | optional; defaults to the middle item |
| `data-image-stack-collapse-start` | the row wrapper | optional ScrollTrigger start, default `top 55%` (F04: starts once the row is well in view) |
| `data-image-stack-collapse-end` | the row wrapper | optional ScrollTrigger end, default `center 40%` |
| `data-image-stack-collapse-progress` | a progress fill inside the row's parent | optional; below 768px scales from 1/n to n/n as slides change |

- **Below 768px the collapse does not run.** The row becomes a Swiper slider:
  the row is the Swiper wrapper, its parent the container, its direct
  children the slides (`swiper-wrapper` and `swiper-slide` are added at
  runtime and removed at 768px and up, so desktop never gets Swiper CSS).
  Only the row takes the drag (`touchEventsTarget: 'wrapper'`). The parent
  needs `overflow: hidden` and the row `column-gap: 0` on mobile (Swiper
  spaces slides by 16px itself). Home Wellness and the Dinings template use
  it through the Image Trio Text component, whose progress bar is
  `image-trio-text_progress` > `image-trio-text_progress-fill`.

- The mobile slider advances every 3s (N3, Omar 28 Nov), wrapping to the
  first slide, via `autoAdvance.ts`: paused while touched, a fresh 3s after
  the finger lifts, idle off screen and under reduced motion.

- Offsets are measured centre to centre from subpixel rects (with each
  item's own translate removed) and recomputed on every refresh
  (`invalidateOnRefresh`), so the stack stays aligned across resizes and
  breakpoints. Do not transform the anchor or the row from another script. Works for rows, grids and stacked
  mobile layouts alike, because it moves on both axes.
- The script raises the anchor (`z-index: 2`, others `1`) and gives static
  items `position: relative`. Equal-size items hide fully behind the anchor;
  set `overflow: hidden` (or `clip`) on the section when the outer images
  bleed past the viewport edge, as in the Guild designs.
- `prefers-reduced-motion: reduce` shows the end state (the stack) with no
  animation, re-applied on refresh. Both branches live in a keyed
  `gsap.matchMedia()`, so switching the preference reverts cleanly.
- Local preview: `pnpm preview:fixtures`, then open
  `http://localhost:3001/tests/visual/fixtures/image-stack-collapse.html`.
  Playwright check: `npx playwright test image-stack-collapse`. Order: slot G.

### navTheme

Feedback F01, ported from NGA. The fixed Site Nav (`[data-nav="header"]`,
bar `.site-nav_bar`) turns army green (Colors/Accent, SW-01, 26 Dec; the
"dark" nav below) over light backgrounds and stays cream over
photos and dark sections, splitting exactly at section edges. A fixed,
aria-hidden, inert clone of the bar in that colour sits over the real
bar; a `mask-image` gradient shows it only where the bar overlaps a light
area. The mask is recomputed each frame only while something can move
(scroll, wheel, touch, key, pointer, resize, load, ScrollTrigger refresh),
and for 3.5s after, then the loop stops: idle pages do no work. Areas whose
document band (cached on each refresh) is more than a viewport from the bar
are skipped; anything pinned, sticky or fixed is always read live
(`src/utils/CLAUDE.md`).

- Light and dark come from each `section`'s background colour (transparent
  sections inherit the nearest opaque ancestor's). Figures and videos at
  least 60% of the viewport wide count as photos (cream nav), clipped to
  their visible clip-path area; map art (`[class*="map"]`) is not a photo.
  A narrower photo (half of a split section, a card) turns the nav cream only
  across its own width, and only when the photo is clearly dark (70% of its
  pixels below 0.2 luminance and 90% below 0.4, read once from its smallest
  file); over mixed and bright photos the nav keeps the section's colour.
- Where no section covers the bar (a margin between two sections) the body
  background decides: a light page gives the dark nav (NV1). The site footer
  is classified like a section. Any other dark block placed outside a section
  needs `data-header-theme="white"`, or the nav turns dark over it.
- Overrides: `data-header-theme="dark"` forces the dark nav over an
  element, `data-header-theme="white"` forces cream.
- Dark variant header (dark text, e.g. /contact): the clone is cream and
  covers the complement of the dark clone's area, so the nav still turns
  cream over dark sections and photos (F51). The clone
  hides while `is-nav-open` is set and snaps back with a fresh mask.
- Order: slot D, after `navToggle()`.
- Same-page `#` links: Webflow.js scrolls them itself from a document click
  handler, clear of the nav, after our scroll and pushes the hash. Modals
  handle a section-close link in the capture phase and stop it; roomsQuiz
  stops its restart link at the element.

### scrollEnlargeSnap: F03 mask reveal

Since F03 the frame no longer resizes: the media is sized to the stage
content box once (on every refresh) and a chamfered `clip-path: polygon()`
opens from the Designer start rect to full. The chamfer size is read from
the media's own Designer clip-path (no clip-path on the media gives a
rectangular mask). The first panel's content masks in line by line once the
mask reaches full height, via `lineMaskReveal`.

### scrollEnlargeSnap: F15 triggered content and end hold

Since F15 every panel's content (Zuma included, replacing F03's play-once)
is a triggered `createLineMaskTimeline` reveal, not scrubbed tweens: heading,
body and button mask in as one timeline after the mask or wipe completes,
and reverse when the panel is left in either direction. The pin is
`items + 0.5` steps long (F33 changed the pitch, see below): the final half step is a free-scrolling hold so
the last panel settles before the pin releases. Home uses
`data-scroll-enlarge-snap-step="110"` for more distance per panel.

Single-item use (F28, arts): one `-item` with no tabs. The inset image's
mask grows to full bleed, the content masks in at full, then the end hold.
The arts section is a native `section_venue-card-fullbleed` with `is-bleed`
combos on stage (no padding), media (no chamfer, 1253/753 start size) and
content (bottom-left, transparent).

### scrollEnlargeSnap: F33 schedule and settle gate

Panel `i` is fully shown at `1 + i * 1.2` timeline steps (wipe 0.5, dwell
0.7); the next wipe starts exactly when the dwell ends. Content is chosen
from `timeline.time()` in the timeline's own `onUpdate` (scrub-aware). Copy
becomes current `REVEAL_LEAD` (0.1) steps before the panel is fully shown (F42),
and a 0.1s settle delay precedes each `play()` so a pass-through never starts a
reveal that gets reversed half-way. F42 measured a 0.3 to 0.75 s gap between
the mask finishing and the copy starting, caused by the scrub tail plus the old
0.3s settle. The pin is
`1 + 1.2 * (items - 1) + 0.5` steps long. `lineMaskReveal` `play()` and
`reverse()` are idempotent. See
`src/utils/CLAUDE.md`.

The 🛏️ Rooms Template (F41) reuses the same structure with the `img` bound to the
CMS image field `card-and-hero-image`, so each room expands its own photo. No
new JS: the guard is attribute-based and the bundle loads site wide. The old
image-inset-single and Hero Fullbleed Centered Left instances are hidden, not
removed.

V6 (Stephen, 23 Dec 2026, replaces the 16 Dec 3.25rem caption lift in
`site-head/floating-bar-clearance.css`): on a single panel with no tabs (rooms,
/arts) while a `[data-sticky-cta-docked]` button exists, the caption stays
hidden at full size and line-masks in once the page has scrolled past the pin
far enough that the caption sits 16px above the button. Multi-panel venue
sections and pages without a docked button reveal at full size as before.
Check: `npx playwright test tests/visual/room-caption.spec.ts`.

### lineMaskReveal (helper)

`createLineMaskTimeline(container)` hides a container's headings,
paragraphs, figures, `.button`s and `[data-line-mask]` elements and returns
`play()` and `reverse()` on one paused timeline (reverse runs at 1.6x).
The timeline is rebuilt (once per batch of re-splits, in a microtask)
keeping its progress and direction. `prepareLineMaskReveal(container)` wraps it as a one-shot
`play()` (historyStickyYear, F09). Text is split with SplitText
(`lines,words`, overflow hidden on lines, never `mask: 'lines'`); other
targets rise from behind a clip wrapper. Reduced motion: nothing is hidden.
A link's underline (`[data-underline]`, underlineHover) draws in from zero
width 0.2s after the words of its line start, and ends with them (LA1,
2026-12-10); the hover redraw is off until then.

**Lazy splitting (page load and scroll, 2026-11-16).** Text is not split
when the container is created. The calling module returns first, then one
batch reads every text block's position and splits those within one
viewport of the screen (first screen included, before the first paint);
the rest is watched by one shared `IntersectionObserver` (one viewport of
margin) and split when it nears the screen. `play()` and `reverse()` split
anything still unsplit before they run, so a reveal never plays on plain
text, and text that is not rendered (a closed dialog, an inactive slide) is
split on first play or when it first shows. Unsplit text is plain, readable
text. Contract for callers: do not read `lineWords` or assume the timeline
is built right after `createLineMaskTimeline` returns (it builds in a
microtask, before paint); element-only containers still build at once.
Why: every split measures layout, and `autoSplit` re-splits on each font load
(the Google map's Roboto included), so splitting every block at load froze
the page for seconds. See
`src/utils/CLAUDE.md`.

### mediaTabs

Feedback F06 and F16. Rows act as ARIA tabs that switch stacked media and
content panels. On hover-capable devices (`(hover: hover) and
(pointer: fine)`) hovering a row previews it and leaving the rows' wrapper
returns to the committed row; a click or keyboard switch commits. Touch
devices switch on tap. This reverses F16's click-only rule (client feedback,
November 2026).

| Attribute | On | Purpose |
|---|---|---|
| `data-media-tabs` | root | Guard selector. |
| `data-media-tabs-list` | rows' wrapper (optional) | Gets `role="tablist"`. |
| `data-media-tabs-tab` | each row (link or button) | Nth tab drives nth panel and media. Clicks never navigate. |
| `data-media-tabs-media` | each background figure (optional) | Stacked; crossfades with the tab. |
| `data-media-tabs-panel` | each content block | Stacked (same grid cell); copy masks out, then in. |
| `data-media-tabs-content` | inside a panel (optional) | Scopes the masked targets; defaults to the panel. |

- First tab active on load; `is-active` on the active tab, panel and media;
  roving tabindex; arrows, Home and End move between tabs.
- Text swap (F16): each panel's headings, paragraphs, `.button`s and
  `[data-line-mask]` elements are mask targets. Text is split with SplitText
  (`lines,words`, `autoSplit`, overflow hidden on the lines, never
  `mask: 'lines'`); buttons move inside a `[data-media-tabs-clip]` wrapper.
  On a switch the outgoing copy masks out upwards, the panels swap with
  `gsap.set` (only the active panel has `autoAlpha: 1`, `zIndex: 1`), then
  the incoming copy masks in from below. Panels are never tweened, so there
  is no cross-fade and no overlap. Media still crossfades, starting at the
  switch. A rapid second switch completes the running switch first.
- Reduced motion: nothing is split; panels and media swap instantly.
- Below 768px the rows step through on their own every 3s (N1, Omar 28 Nov),
  using `autoAdvance.ts`: a touch on the section pauses it, a fresh 3s starts
  after the finger lifts, and it only runs while the section is on screen.
  Desktop is unchanged.
- Guild home Meetings & Events: panels use `venue-card-fullbleed_panel`
  (grid row 1 across all columns, so they overlap). Order: slot D.

### staggerCards

Feedback F36. Alternates `.article-card-staggered_component.is-cms-item`
cards left/right continuously in DOM order across all category groups on
the page (Figma: L, R, L, then R, L), by toggling `is-right` on odd
positions. Hidden cards are skipped. Each `.article-card-staggered_header.is-group`
gets `is-right` when its first card is right (empty groups use the side the
next card would take). The Designer's `:nth-child(2n)` rule on `is-cms-item`
was removed because it restarts per Collection List and would out-rank
`is-right`. Order: slot E, after `cmsItemLinks()`, before any ScrollTrigger.

### stickyTabs

Mobile standard (2026-11-03): below 768px every `.tab-pills-intro_tabs` with in-page anchor links pins too, even without the `Sticky tabs` prop (Neighborhood); bars without resolvable anchors (gallery and arts filters) are skipped silently.

Feedback F36. Pins `nav.tab-pills-intro_tabs[data-sticky-tabs="true"]` to the bottom of
the viewport, 2rem above the bottom edge (same offset as the gallery/arts
sticky tag bar, F44), from the moment its natural position reaches that line
until the section the last rendered tab target sits in ends (V15, 23 Dec: the target itself when it is a `section_*` element, as `#map` on /neighborhood, else the `section_*` element around it, as the category headings on /blog, /press and /offers), with a ScrollTrigger pin and `pinSpacing: false`; the bar then fades once the next section comes into view. CSS sticky cannot
work: the nav sits six wrappers deep in the component instance and its
containing block is the 56px frame. Scrollspy moves `is-active` and
`aria-current` across the tab links; clicks scroll through Lenis with an
offset of the fixed nav height only (capture-phase handler, so Webflow's anchor
scroll does not run too) and update the hash. Tab targets are element ids
(`#dining`, `#culture`, `#conferences`; `#press`, `#design`, `#community`).
A link with `data-tab-jump` (Contact on /press, to `#press-contact`, 28 Dec 2026) is only a jump link: never the
active tab, never part of the pin range. It lands at once, without scrolling past every article, and holds the
target for up to 3 seconds while images above it load, until the visitor scrolls.
Only bars with `data-sticky-tabs="true"` pin; the value is bound to the tab-pills-intro "Sticky tabs" prop (empty by default). Order: after `staggerCards()`,
`scrollEnlargeSnap()`, `swiperSliders()`, `gsapBasicAnimations()`, next to
`imageStackCollapse()`. Test: `npx playwright test tests/visual/sticky-tabs.spec.ts` (fixtures shaped like /neighborhood, /happenings, /blog and /press).

### pressCategories

#181. /press is one Collection List of every Press item (source Press, sorted by item Order), so new categories and items need no Designer work. The module re-orders the items by category Order (keeping item Order inside a category, so the `is-cms` `:nth-child(even)` left/right alternation runs unbroken), keeps only the first category heading of each category, and rebuilds the subnav tabs from the categories that have items. A category with no items gets no heading and no tab.

DOM contract:

| Element | Contract |
|---|---|
| `[data-press-list]` | the section around the Collection List; `.w-dyn-items` inside it holds the items |
| `[data-press-item]` | each Collection Item; `data-press-category` = Press Category: Slug, `data-press-category-order` = Press Category: Order |
| `[data-press-heading]` | header inside each item, DOM id = Press Category: Slug, h2 text = Press Category: Name |
| `.tab-pills-intro_tabs a[href^="#"]` | the subnav; the first tab is cloned as the template for every category tab |

Repeat headings are removed, not hidden, which also drops their duplicate ids. The first tab gets `is-active`; stickyTabs then runs the scrollspy and click scrolling. Without the bundle every item shows its category heading and the static tabs still reach the first heading of each category. Order: directly before `tabDropdown()` and the scroll engine, because it changes page height and replaces the tabs those modules use. Test: `npx playwright test tests/visual/press-categories.spec.ts`.

### stickyCta

Feedback F10. `stickyCta(selector)` docks a button at the bottom centre of
the viewport once its own spot rises to the dock line, keeping its parent's
height so nothing jumps, and fades it out while
`.section_cta-booking-newsletter` or `.section_footer-links` is on screen.
Default selector `[data-sticky-cta]`; the Dinings, Wellness Experiences and
Rooms templates pass one selector scoped to their page ids because the button
lives in the shared Hero component (Rooms: booking to Marriott, spec #633 Q8;
its link is set in the Designer). Re-docks after every ScrollTrigger refresh.

M21 and M22 (2026-11-17): `stickyCta(selector, endSelector, { dockFromLoad })`.
The docked state is the `data-sticky-cta-docked` attribute plus the `is-stuck`
class, plus inline `!important` styles (`position: fixed`, `translate: -50% 0`, `bottom`, `z-index`)
re-applied on every ScrollTrigger refresh, not plain GSAP styles, so the hero line mask rewriting the button's inline
style and transform cannot undo it. `dockFromLoad: true` (the Dinings hero)
docks a button whose own spot is below the first screen from load, so it shows
before any scroll on a phone whose hero is taller than the screen. The Dinings
call ends at `.section_card-carousel-header-left` ("Other dining options"),
else the booking CTA or footer. Fixture: `tests/visual/fixtures/sticky-cta.html`.

Sticky Book (GM1, 2026-12-09): `stickyBook()` in `stickyCta.ts` runs `stickyCta('[data-sticky-book]', undefined, { showAfter, phoneOnly: true })`. Any element carrying `data-sticky-book` (the Sticky Book component, link `#book`) is hidden at the top, docks bottom centre once the page has scrolled the height of its first `main section` (the hero; one screen when there is none), hides over the booking CTA and footer, returns on scroll up, and below 992px only: at 992px and wider it is never shown. No page id list. `showAfter` may be a function (re-read on refresh). Test: `npx playwright test tests/visual/sticky-book.spec.ts`.

Hero buttons (2026-12-16): `showAfter` (was phones only) applies at every width. On rooms, dining and inside-wellness pages the button takes no space under the hero copy; it fades in docked after 120px of scroll and hides again at the top. This replaces the desktop dock-from-load of M21 and F105 on those pages. Every docked button sits 32px from the bottom at every width, the same as the press page's floating tabs (Stephen, 16 Dec; was 16px desktop, 24px phones).

RM1 (2026-12-10, Safari): the button's outermost z-indexed ancestor is lifted to `z-index: 90` while docked, but steps down to `auto` once the ancestor that clips it (the hero, `overflow: hidden`) has left the top of the screen. A lifted layer inside a clipped hero makes Safari clip the fixed button with it whenever a pinned section (the enlarging photo) paints on top, so the button vanished. Test, WebKit only and opt-in: `npx playwright install webkit` once, then `WEBKIT=1 npx playwright test --project=webkit` (files named `*.webkit.ts`; the default run never picks them up). Safari compositing faults do not show in computed styles, `elementFromPoint` or `page.screenshot()`: judge them on `page.screencast` frames.

### dayNightPicker (10 Dec 2026)

The floating day and night pill on phones and tablets, `[data-day-night-picker]`: the "Day Night Picker" component, one instance inside Site Nav, so every page has it. `dayNight` owns the mode. This module hides the pill for the first 120px of scroll (hero copy sits there), lifts it 12px above any bottom menu or docked button that overlaps its spot, and hides it while a bottom menu is open, over `[data-gallery-canvas]`, over `[data-history-collapse]` until `historyStickyYear` adds `data-history-collapse-done` (the photo fills the screen and its caption has finished animating), and over the booking CTA and footer. Pop-ups and the open nav menu cover it by stacking. At 992px and up the nav bar holds the buttons and the pill is hidden. Anything new that docks at the bottom of the screen must be added to its `OBSTACLE_SELECTOR`. Test: `npx playwright test tests/visual/day-night-picker.spec.ts`.

### startWhenReady (NEW-02, #958, 26 Dec 2026)

Starts the bundle once, at the first DOM change after the last library ran. The Usercentrics autoblocker holds Webflow's scripts, puts them back one by one, then waits a fixed 1s before jQuery may report ready, so `Webflow.push` alone was about 1.1s late. `Webflow.push` stays as the fallback, and is the only way in on a page without the tool.

- Modules run before Webflow.js's own `ready`. `window.Webflow.require()` works; anything Webflow builds at `ready` is not there yet.
- Until that second is over, the tool holds back `load` and `DOMContentLoaded` listeners, then runs them. Check `document.readyState` before waiting for `load`, as `modals.ts` does. Other listeners attach at once.
- Timing copies: Playwright's `route` switches the browser cache off and adds about 0.4s; swap the bundle through CDP `Fetch` instead.
- Test: `npx playwright test tests/visual/start-when-ready.spec.ts`.

### footerFloatingButtons (SW-05, #941, 26 Dec 2026)

The accessibility button (Elfsight) and the round privacy button (Usercentrics) leave while `.section_footer-links` (`FOOTER_SELECTOR` in `stickyCta.ts`) is on screen and return above it. No Designer attributes: both are third-party widgets that add themselves to `<body>`, late or never. Hidden means `inert` at once and a 0.3s fade to `visibility: hidden`, held by a Web Animation.

| Service | Live DOM (staging, 26 Dec) | What is hidden |
|---|---|---|
| Usercentrics | `aside#usercentrics-cmp-ui`, open shadow root; banner (`.cmp.first`), settings (`.cmp.second`) and round button (`.privacyButton`) replace each other in it | `.privacyButton` |
| Elfsight | `.es-portal-root[class*="eapps-accessibility"]`, one open shadow host for the button and a second for the open menu | `.es-floating-button-container` |

- Hide the button inside the shadow root, never the host. A hidden Usercentrics host makes its own focus call fail when the settings window opens, and Elfsight's `:host { ... !important }` ignores styles from outside.
- Never write the button's inline opacity or visibility: Elfsight writes both when its menu opens and closes. The held animation outranks them.
- An accessibility menu left open stays open and usable at the footer.
- Late widgets and state changes come from one MutationObserver on direct children only (body, portal, shadow roots). A renamed class or a closed shadow root means the button simply stays visible.
- L-06 (#958): the privacy button is set 16px from the side and bottom at every width, the accessibility button's own distance (its service used 40px, 24px on phones). If Elfsight's margin changes, change `EDGE`.
- Test: `npx playwright test tests/visual/footer-floating-buttons.spec.ts`. Its stand-ins copy the DOM above; update them when a service changes.

### dayNight (spec #338, ticket #339)

The Day and Night content switch. It owns the mode, saves it in a cookie and swaps the content of tagged elements. Content only: colours, theme and layout never change by mode (DN1). Source: `src/utils/dayNight.ts`. Runs **first** in `Webflow.push`, before `eagerImages` and every module that splits text or measures layout.

**Mode.** Day by default (DN2). The cookie `guild-mode` (`day` or `night`) lasts one year, path `/`, `SameSite=Lax`, host-only (the site's own domain; `www` and the bare domain are separate). The root element carries `is-day` or `is-night`, and `night-ready` once the night content is swapped in.

**Nav buttons.** Any element with `data-day-night="day"` or `data-day-night="night"`. The pressed one gets `aria-pressed="true"` and the `is-active` class; the other `aria-pressed="false"`. Non-native elements get `role="button"` and `tabindex="0"`; Enter and Space work.

**Night attributes.** Bind each to the "Night - <Field>" field or prop (DN5). An empty or missing value leaves that part on day (DN3). Only the parts DN6 allows.

| Attribute | On | Swaps |
| --- | --- | --- |
| `data-night-text` | heading, paragraph, button | the text (plain text; a button's roll label keeps its two spans) |
| `data-night-src` | `<img>` | `src` |
| `data-night-srcset` | `<img>` | `srcset`. With a night `src` but no night `srcset`, the day `srcset` is removed so the browser cannot keep the day picture |
| `data-night-sizes` | `<img>` | `sizes` (optional) |
| `data-night-video` | a frame element | lays a muted looping player (`embedVideo`, same as `sectionVideo`; file, YouTube or Vimeo link) over the frame; Day removes it |
| `data-night-href` | `<a>` | `href` |
| `data-night-image` | a hidden `<img>` (class `hide`) beside the day `<img>` in the same parent | supplies `data-night-src`/`srcset`/`sizes` for the day image. Webflow cannot bind an image prop or CMS image field to an attribute, so bind the hidden image to "Night - Image" instead. An empty prop (Webflow placeholder) or empty field means no night picture. The day image swaps after load, so a night first load can show the day picture briefly. |

An element can carry several (a button: `data-night-text` and `data-night-href`). The day values are kept on the element as `data-day-html`, `data-day-src`, `data-day-srcset`, `data-day-sizes` and `data-day-href`, so Day restores them exactly and Swiper clones carry them along.

**No day flash.** Paste `docs/reference/site-head/day-night-head.js` (125 characters, far under Webflow's 2,000-character inline limit) as an inline script in the site head; it adds `is-night` from the cookie before first paint. `docs/reference/site-head/day-night.css` (bundled by `src/site.css`) hides tagged elements that have a night value until `night-ready`; a 3s fail-safe animation shows them if the bundle never runs.

**Crossfade (DN4).** The changing elements fade out for 0.25s, swap, and fade in for 0.25s through GSAP `autoAlpha` (about 0.5s in all; the duration is a taste item). Reduced motion swaps instantly.

**SplitText.** On a night load the swap happens before anything splits. On a later switch, `src/utils/splitRegistry.ts` re-splits the element through the instance's own `split()`: SplitText restores its stored markup, the registry's `onRevert` hook writes the new text, and SplitText splits that. Nothing reverts an autoSplit instance by hand, later autoSplit re-splits (resize, font load) keep the new text, lines never duplicate, and the hero reveal replays (scroll-driven reveals keep their scroll state). Any module that splits text a visitor may switch must create its instance with `trackSplit(element, { ...SplitText options })`; `heroTextReveal`, `lineMaskReveal` and `scriptReveal` already do. `scrollTextReveal` and `swiperSliders` do not yet; do not put night attributes on their text.

Test: `tests/visual/day-night.spec.ts` (two fixture pages, at 390 and 1440).

## Module pattern and delivery detail

- Each feature is `src/utils/<name>.ts` with one named export that returns early when its selector is absent (the only guard needed). `src/index.ts` calls every module once inside `startWhenReady(() => {...})`, which runs when the page is parsed and Webflow.js, GSAP, ScrollTrigger and SplitText are in, so every CDN global (`gsap`, `ScrollTrigger`, `Lenis`, `SplitText`, `Swiper`) is ambient and resolved. No polling loaders, dedup guards, readyState checks or layout-invalidation helpers; cross-module calls are TypeScript imports, never helpers on `window`.
- Use full descriptive identifiers (`listWrapper`, not `l`); minification compresses.
- SplitText: `new SplitText(el, { autoSplit: true, onSplit: (self) => <animation> })`. Never call `.revert()` by hand with `autoSplit`; never use `mask: 'lines'` (set `overflow: hidden` on `self.lines`); the option is `type` with plural values (`'lines,words'`).
- Every `new SplitText` spreads `splitDefaults(element)` (from `splitRegistry.ts`). It sets `aria: 'none'` on elements that may not carry a name (`p`, `div`, `span`), so never split those into characters: the option is `type`, and a misspelt `types` silently splits into characters. It also sets `reduceWhiteSpace: false`, or the no-break space `removeOrphans` writes turns back into a breakable gap and a line ends on one word (GSAP collapses U+00A0 by default). `trackSplit`, `scrollTextReveal.ts`, `hoverFollowImage.ts` and `swiperSliders.ts` all do (#897).
- GSAP: `autoAlpha` not `opacity: 0`; toggle only the non-default class; target `.footer`, never the `footer` tag; prefer `yPercent` over CSS `translate` on one element. Rules also in `src/utils/CLAUDE.md`, checked by `tests/factory/gsap-module-rules.test.mjs`.
- Visibility is an `is-active` style class, never inline `display: none` from JS.
- `ScrollTrigger.refresh()` never runs from a scroll handler, `gsap.ticker` callback or `lenis.on('scroll')` (scroll lock). For a deliberate content-size change (CMS filter, accordion) call `ScrollTrigger.refresh(true)` inline.
- Lenis is the default smooth scroll (`src/utils/lenisGsap.ts`, `docs/adr/0001-lenis-default-scroll-engine.md`); ScrollSmoother is the opt-in swap (`src/utils/gsapSmoothScroll.ts`, checklist above).
- Late layout shifts: `eagerImages()` runs first at start-up and promotes `[data-eager]` lazy images to eager. Put `data-eager` on images above or inside animated sections. Eliminating the shift beats any refresh hook.
- Deploy: bump a changeset, run `changeset version`, tag, push. The CDN URL is `https://cdn.jsdelivr.net/gh/Granite-Marketing/<repo>@vX.Y.Z/dist/index.js`. A pushed tag changes nothing live until the Webflow footer URL is edited; curl the jsDelivr URL for the new tag first. Changesets does not create the tag. Script API limits: `docs/reference/webflow-scripts-api.md`. Then run `pnpm staging-check` with the changed pages (`docs/reference/native-pipeline.md`).

## Not ported (project-specific)

Recipes from earlier builds that stay as patterns rather than modules: nav
colour inversion by clone and mask, range sliders derived from CMS values and
sort by mutating Finsweet `listInstance.items`, text-roll button hover,
pinned scrubbed sections (use an `end` function plus
`invalidateOnRefresh: true`, never a frozen `window.innerHeight`), and
`gsap.matchMedia()` wrappers so breakpoint crossings revert inline
transforms.


## offersSliderSplit (Q008)

Crossfading split slider for the Offers Slider Split component. Needs the Swiper 12 CDN CSS and JS. DOM contract: `.swiper_slider[data-offers-slider]` wraps `.swiper.offers` > `.swiper-wrapper` > `.swiper-slide`; `[data-offers-slider-controls]` holds `[data-offers-slider-prev]`, `[data-offers-slider-current]`, `[data-offers-slider-total]` and `[data-offers-slider-next]` (link blocks and spans, anywhere inside the root). The module writes the zero-padded total, updates the current number on every slide change, loops with a fade, and adds `hide` plus `aria-hidden` to the controls when there is one slide. The `offers` type class keeps `swiperSliders()` from also initialising the container. Fixture: `tests/visual/fixtures/offers-slider-split.html`.

## cardCarouselHeaderLeft (Q009)

Free-width card slider for the Card Carousel Header Left component. Needs the Swiper 12 CDN CSS and JS. DOM contract: `.swiper_slider[data-card-carousel]` wraps `.swiper.cards` > `.swiper-wrapper` > `.swiper-slide`; `[data-card-carousel-prev]` and `[data-card-carousel-next]` (link blocks) sit anywhere inside the root. Card widths and gaps come from the CSS (slide width plus `margin-right`), so the module runs Swiper with `slidesPerView: 'auto'` and `spaceBetween: 0`; Swiper measures the margin, and a non-zero `spaceBetween` would double the gap. The arrows get `is-disabled` at either end and `hide` when every card fits (Swiper lock). The `cards` type class keeps `swiperSliders()` from also initialising the container. Fixture: `tests/visual/fixtures/card-carousel-header-left.html`.

## tabDropdown (M6)

Below 768px every `.tab-pills-intro_tabs` (Wellness `is-media` included, centred at the frame bottom) and `.venue-card-fullbleed_tabs` becomes the Figma mobile selector: a 220x40 burgundy pill with the active label underlined and a menu icon; tapping it opens the full tab list upward with a close X. The module wraps the tabs in `[data-tab-dropdown-panel]`, appends `button[data-tab-dropdown-toggle]` (aria-expanded) and marks the bar `[data-tab-dropdown]`; its stylesheet is injected by the bundle and keyed off those attributes, so the Designer classes are unchanged and desktop renders `display: contents`. The owning module (stickyTabs, galleryFilter, scrollEnlargeSnap) still toggles `is-active`; a MutationObserver copies the active label into the pill. Tab clicks (capture phase), Escape and outside clicks close it. The bar keeps its 40px box and the panel grows out of it, so the stickyTabs pin and following layout never move. Runs before the scroll engine because it shortens the bars on mobile.

V16 (Stephen, 23 Dec): a bar whose full row is wider than 800px uses the same selector at every width (width decides, not tab count; today the 7 venue bar on /meetings, legal and corporate). The module sets `data-tab-dropdown="compact"` below 768px or on such a row, and the stylesheet keys every selector rule off that value (`:where()` keeps the old specificity). The row is measured at its natural width (compact rules off, bar at `max-content`) so the collapsed pill never feeds back, and re-measured on resize and when fonts load. Test: the V16 cases in `tests/visual/tab-dropdown.spec.ts` on `tab-dropdown-widths.html`.

M19: open and close are animated with GSAP. The panel's height eases from the pill row to full height (0.45s power3.out), then the links stagger in (fade plus a short rise, 0.06s apart); closing reverses it. `aria-expanded` flips immediately, `is-open` stays until the close tween ends (`is-closing` marks that window), links are clickable as soon as they are visible, and `prefers-reduced-motion` opens and closes instantly. The bar stays 40px and the panel is absolute, so page height never changes and no ScrollTrigger refresh is needed. Test: `npx playwright test tests/visual/tab-dropdown.spec.ts`.

## Animation feedback round (2026-11-09, Trello "Animations")

- **scriptReveal**: script (Morello Pen) headings write in line by line, left to right, on scroll (2s per line, power2.out, 0.5s stagger; plays on enter and reverses when scrolled back above, Script Reveal card 2026-11-12). Found by computed font, no attribute. Marks them `data-script-reveal`; `lineMaskReveal` skips marked headings. The hidden start is CSS only (`reveal-prehide.css`: opacity until `.reveal-ready`, then clipped `.script-line`s), never GSAP, so the text cannot flash first; a new script heading class must be added to that rule, and `pnpm staging-check` fails if one is missing. A heading already readable on screen (the 3s fail-safe ran first) is not redrawn: `keepReadHeadings` notes those before any other module moves the page. Runs before `scrollReveal`.
- **underlineHover**: links drawn with an underline get `data-underline` (the roll label of a `[data-btn]` link, or the link). CSS `underline-hover.css` wipes the line out to the right and back in from the left on hover. Runs after `buttonHover`.
- **modalTextMask**: dialogs with `data-modal-reveal` (on the dialog or a wrapper, e.g. Booking Menu root) mask their panel copy in line by line on open and reverse on close. Watches `is-open` from `modals.ts`.
- **anchorScroll**: every same-page `#section` link uses the eased, distance-scaled `anchorScrollOptions` jump (about 0.9s for a short hop, 2.8s from five viewports). Capture phase; skips dialog ids, links inside dialogs and `[data-sticky-tabs="true"]` bars. Also takes a section of this page written with its full address (`/meetings#form` on /meetings; rules in `sectionLink.ts`, see modals), except in the nav menu.
- **mediaTabs**: a row link with a real href navigates on click; hover still previews.
- **historyStickyYear**: the sticky badge starts in the middle of the first photo (label wrap margin from the photo height) and the year swap eases text and badge width.
- **scrollEnlargeSnap**: scrub 1.2, snap delay 0.25s, duration 0.4 to 1s.

### Animation feedback round 2 (2026-11-09)

- `data-reveal="image-fade"` (scrollReveal): the block fades in while its media settles from 1.12 scale. Use it where a bottom-up mask feels heavy (mosaics, card photos).
- Offers Slider Split masks each slide's copy in line by line on change, and the incoming image opens through a clip-path window on its `.offers-slider-split_figure` (next from the right edge, prev from the left; the image never moves). Swiper switches at speed 0 and the module owns slide opacity and z-index, keeping the outgoing slide visible underneath until the window is open. The slide's button (`.offers-slider-split_footer`) stays out of the mask and swaps with the incoming one in the same frame, so it never moves during a change (Stephen, 3 Dec). `data-slide-mask="off"` on `[data-offers-slider]` turns both off and restores the 800ms crossfade.
- Underlined `[data-btn]` links redraw the underline only; the label roll is suppressed by `underline-hover.css`.


### categoryListing

One Collection List of every item, grouped by category: keeps one heading per
category, sorts items by category order and rebuilds the tab pills from the
categories that have items. A new category appears and an emptied one
disappears with no Designer work. Used for Blog, Happenings and Offers;
`/press` keeps its older `data-press-*` attributes through `pressCategories`,
a thin wrapper over the same code.

- Root: `[data-category-list]` containing the `.w-dyn-items` list.
- Item (direct child of the list): `[data-category-item]` with
  `data-category="{slug}"` (Category: Slug) and `data-category-order="{n}"`
  (Category: Order). Items without an order sort last.
- Heading inside each item: `[data-category-heading]` (Category: Name). The
  first per category gets `id="{slug}"`; repeats are removed, not hidden.
- Tabs: `[data-category-tabs]` (inside the root, else the first on the page)
  holding `a[href^="#"]`; the first link is the template. Tabs are rebuilt as
  `#slug` links, first one `is-active`.
- Items keep the list's own order inside a category, so nth-child
  alternation runs unbroken. Without the bundle every heading shows.
- Order: before tabDropdown and the scroll engine.

### backgroundVideo choice of platform

Recommend Vimeo (`background=1` has no chrome at any point) and tell the client to paste an unlisted Vimeo URL. YouTube flashes its tap controls on init and on every loop; the poster hides only the first. For zero compromise use a self-hosted MP4 in a `<video>` with `poster`. Interactive video is a different tool (Plyr).

## privacyChoices (PC1, #832, 23 Dec)

`[data-privacy-settings]` (the opt-out button on /your-privacy-choices) opens the Usercentrics settings layer through `window.__ucCmp.showSecondLayer()`. Before Usercentrics has loaded the click does nothing. The privacy request form "Guild Privacy Email" ("Guild Privacy Request" until 28 Dec 2026, both names accepted) is a kept form in `emailLinks` (page URL and UTM fields, first name thanks).

### propertyMap

Omar para 70: on /history "Discover the Property", hovering a hotspot (desktop) or tapping it (touch) shows that area's highlighted map, name and learn-more link. Contract: `[data-property-map]` root; `[data-property-map-spot="{key}"]` buttons on the map; `[data-property-map-layer="{key}"]` stacked highlight images; `[data-property-map-detail="{key}"]` name and link. Active parts carry `is-active` (Designer combos hold the look); the Designer's `is-active` spot is the resting area. Keys: lobby, courtyard, pool, zuma.
