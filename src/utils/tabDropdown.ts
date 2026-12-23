/**
 * Tab Dropdown (M6, mobile Figma parity)
 *
 * Below 768px a tab pill bar collapses into a compact selector: a 220x40
 * chamfered pill with the active label and a menu icon. Tapping it opens the
 * full tab list upward from the pill, with a close X in the pill row
 * (Figma "selector open", dining-collection). At 768px and up a bar keeps its
 * full row (the panel is `display: contents`, the toggle hidden) unless that
 * row is wider than 800px, which uses the compact selector at every width
 * (V16, Stephen 23 Dec: width decides, not tab count; today the 7 venue bar on
 * /meetings, legal and corporate). The row is re-measured on resize, so a bar
 * that gains a tab later switches by itself.
 *
 * DOM contract (existing markup, no Designer change):
 *   .tab-pills-intro_tabs | .venue-card-fullbleed_tabs   the bar
 *     a.*_tab                                   tabs; whichever module owns the
 *                                               bar (stickyTabs, galleryFilter,
 *                                               scrollEnlargeSnap) keeps toggling
 *                                               `is-active` on them
 *
 * Optional: `data-tab-dropdown-hint="Filter by"` on the bar adds those words
 * before the menu icon (gallery and arts filter).
 *
 * The module wraps the tabs in [data-tab-dropdown-panel], appends a
 * button[data-tab-dropdown-toggle] and marks the bar [data-tab-dropdown]
 * (value `compact` while the selector shows); the stylesheet below is keyed
 * off those attributes, so without the bundle
 * the bar falls back to the full pill row. `is-open` on the bar shows the
 * list. The bar keeps a fixed 40px box and the panel grows upward out of it,
 * so a ScrollTrigger pin (stickyTabs) and the following layout never move.
 *
 * Opening (M19) grows the panel's height from the pill row to its full height
 * with easing, then staggers the links in; closing reverses it. The panel is
 * absolute inside the fixed 40px bar, so the page height never changes and no
 * ScrollTrigger refresh is needed. `aria-expanded` flips at once; `is-open`
 * stays until a close finishes (`is-closing` marks that window) so the list is
 * visible while it collapses. Links stay clickable throughout, and reduced
 * motion opens and closes instantly; so does picking a tab.
 *
 * The pill's width glides to its new size whenever it changes (a new label,
 * opening, closing), on every bar sitewide. The label itself swaps at once.
 *
 * Order: before the scroll engine, since it shortens the bars on mobile.
 */

// The gallery's own control pills (zoom, enter, exit) are not tab bars.
const BARS = '.tab-pills-intro_tabs:not(.is-canvas-controls), .venue-card-fullbleed_tabs'
const OPEN_CLASS = 'is-open'
const CLOSING_CLASS = 'is-closing'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const PHONE_QUERY = '(max-width: 767px)'
/** A full row wider than this uses the compact selector at every width (V16). */
const MAX_ROW_WIDTH = 800
const OPEN_SECONDS = 0.45
const CLOSE_SECONDS = 0.3
const LINK_SECONDS = 0.35
const LINK_STAGGER = 0.06
/** Width glide when the pill's label changes (Stephen 19 Nov: no abrupt jumps; no label fade). */
const WIDTH_SECONDS = 0.4

// Figma: 16x8 menu glyph (three 0.8px lines) and a 10x10 hairline X.
const MENU_ICON =
  '<svg data-tab-dropdown-menu width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true"><path d="M0 .4h16M0 4h16M0 7.6h16" stroke="currentColor" stroke-width=".8"/></svg>'
const CLOSE_ICON =
  '<svg data-tab-dropdown-close width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M0 0l10 10M10 0L0 10" stroke="currentColor" stroke-width=".8"/></svg>'

// Compact rules are keyed off `[data-tab-dropdown=compact]`, which the module sets
// below 768px and on rows wider than 800px; `:where()` keeps each rule's
// specificity what it was under the old phone media query.
// shortcut: CSS ships in the bundle instead of the Designer because the open
// state styles children of a JS-built panel, which Designer classes cannot
// express; move it to the site head block if the head ever gets a CSS file.
// Values from Figma mobile (pill 220x40, 7px chamfer from the 19 Nov softer corners, 24px side inset, 40px
// option rows with 10px list padding, 14/18 caps at -0.05em, inactive 0.62).
// text-box trims the line box to the caps so labels centre on the letters, not
// the font's taller ascent (Sackers Gothic sat ~3.5px low). Its cap-height
// metric is ~3px taller than the drawn capitals, so the label's -3px top
// margin and the rows' 13/16 padding put the visible letters on centre.
// The pill sits above Safari's bottom bar even when the bar is showing (lvh - svh), Stephen 18 Nov.
// The panel packs its rows at the bottom (flex-end) so, while its height grows
// or shrinks, the current label in the pill row never moves (M19, Stephen 18 Nov);
// the last row's 3px margin makes its gap to that label match the gaps between rows.
// The icons never shrink: mid width-glide a longer label briefly squeezed the menu icon (Stephen 19 Nov).
const STYLES = `
[data-tab-dropdown-panel]{display:contents}
[data-tab-dropdown-toggle]{display:none}
:is(.tab-pills-intro_tabs,.venue-card-fullbleed_tabs)[data-tab-dropdown=compact]{display:block;width:13.75rem;max-width:none;height:2.5rem;padding:0;overflow:visible;background:none;clip-path:none}
:is(.venue-card-fullbleed_tabs,.tab-pills-intro_tabs.is-media)[data-tab-dropdown=compact]{left:50%;right:auto;bottom:calc(1.25rem + 100lvh - 100svh);transform:translateX(-50%)}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-panel]{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:max-content;min-width:100%;display:flex;flex-direction:column;justify-content:flex-end;padding:0 1.5rem;background-color:var(--_primitives---colors--burgundy);color:var(--_primitives---colors--neutral-lightest);clip-path:polygon(.4375rem 0,calc(100% - .4375rem) 0,100% .4375rem,100% calc(100% - .4375rem),calc(100% - .4375rem) 100%,.4375rem 100%,0 calc(100% - .4375rem),0 .4375rem)}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-panel]>*{flex-shrink:0;font-size:.875rem;line-height:1.125rem;letter-spacing:-.05em}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-panel]>a{display:none;white-space:nowrap;padding:.8125rem 0 1rem;border:0;opacity:.62;text-box:trim-both cap alphabetic}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-panel]>a.is-active{opacity:1}
[data-tab-dropdown=compact].is-open [data-tab-dropdown-panel]{padding-top:.625rem;overflow:hidden}
[data-tab-dropdown=compact].is-open [data-tab-dropdown-panel]>a{display:block}
[data-tab-dropdown=compact].is-open [data-tab-dropdown-panel]>a:nth-last-child(2){margin-bottom:.1875rem}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-toggle]{display:flex;align-items:center;justify-content:space-between;gap:2.5rem;height:2.5rem;margin:0;padding:0;border:0;background:none;color:inherit;text-align:left;cursor:pointer}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-label]{white-space:nowrap;margin-top:-.1875rem;padding-bottom:.25rem;border-bottom:1px solid currentColor;text-box:trim-both cap alphabetic}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-menu],:where([data-tab-dropdown=compact]) [data-tab-dropdown-close]{flex-shrink:0}
/* Canvas filter (gallery, arts): the header row is first (order -1), so pack from the top; flex-end pushed it above the panel's clipped top edge while the height grew or shrank, and "All" and "Filter by" popped in late and out early (D2). */
[data-gallery-canvas] [data-tab-dropdown-panel]{justify-content:flex-start}
:where([data-tab-dropdown=compact]) [data-tab-dropdown-close],[data-tab-dropdown=compact].is-open:not(.is-closing) [data-tab-dropdown-menu]{display:none}
[data-tab-dropdown=compact].is-open:not(.is-closing) [data-tab-dropdown-close]{display:block}
`


export const tabDropdown = () => {
  const bars = document.querySelectorAll<HTMLElement>(BARS)
  if (!bars.length) return

  const style = document.createElement('style')
  style.setAttribute('data-tab-dropdown-style', '')
  style.textContent = STYLES
  document.head.append(style)

  bars.forEach((bar, barIndex) => {
    // Tabs rendered by a Collection List sit one level down in `.w-dyn-item`, and links placed in a component slot sit in
    // the plain div Webflow wraps slots in (/happenings); document order keeps the static All tab first.
    const tabs = [...bar.querySelectorAll<HTMLAnchorElement>(':scope > a, :scope .w-dyn-item > a, :scope > div:not([class]) > a')]
    if (!tabs.length) return

    const panel = document.createElement('div')
    panel.setAttribute('data-tab-dropdown-panel', '')
    panel.id = `tab-dropdown-${barIndex}`
    panel.append(...tabs)

    const toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.setAttribute('data-tab-dropdown-toggle', '')
    toggle.setAttribute('aria-expanded', 'false')
    toggle.setAttribute('aria-controls', panel.id)
    toggle.className = tabs[0].className.replace(/\S+_tab\b|\bis-active\b/g, '').trim()
    toggle.innerHTML = `<span data-tab-dropdown-label></span>${MENU_ICON}${CLOSE_ICON}`
    const label = toggle.querySelector<HTMLElement>('[data-tab-dropdown-label]')!
    // Optional words before the icon, from the bar's `data-tab-dropdown-hint` (gallery: "Filter by").
    const hintText = bar.getAttribute('data-tab-dropdown-hint')
    if (hintText) {
      const hint = document.createElement('span')
      hint.setAttribute('data-tab-dropdown-hint', '')
      hint.textContent = hintText
      label.after(hint)
    }
    panel.append(toggle)

    bar.append(panel)
    bar.setAttribute('data-tab-dropdown', '')

    const reducedMotion = window.matchMedia(REDUCED_MOTION)

    // Applies a change that alters the pill's width and glides from the old width to the new one.
    // Desktop (display: contents) measures 0 and skips the glide.
    let widthTween: ReturnType<typeof gsap.timeline> | null = null
    const glideWidth = (change: () => void) => {
      const from = panel.getBoundingClientRect().width
      widthTween?.kill()
      gsap.set(panel, { clearProps: 'width' })
      change()
      const to = panel.getBoundingClientRect().width
      if (!from || !to || Math.abs(from - to) < 1 || reducedMotion.matches) return
      widthTween = gsap.timeline().fromTo(
        panel,
        { width: from },
        { width: to, duration: WIDTH_SECONDS, ease: 'power2.inOut', onComplete: () => gsap.set(panel, { clearProps: 'width' }) },
      )
    }

    const syncLabel = () => {
      const active = tabs.find((tab) => tab.classList.contains('is-active')) ?? tabs[0]
      const text = active.textContent ?? ''
      if (label.textContent !== text) glideWidth(() => (label.textContent = text))
    }
    syncLabel()
    new MutationObserver(syncLabel).observe(panel, { subtree: true, attributeFilter: ['class'] })

    const animated = [panel, ...tabs]
    const clearInline = () => gsap.set(animated, { clearProps: 'height,paddingTop,opacity,visibility,transform' })
    let expanded = false
    // Only the latest open or close may finish: a killed timeline still fires
    // its onComplete, which would otherwise close a menu that reopened.
    let timeline: ReturnType<typeof gsap.timeline> | null = null

    // instant: picking a tab closes at once with no outro, so the label swap
    // and the close never overlap (Stephen 19 Nov, gallery filter felt jittery).
    const setOpen = (open: boolean, instant = false) => {
      if (open === expanded) return
      expanded = open
      toggle.setAttribute('aria-expanded', String(open))
      timeline?.kill()
      timeline = null
      gsap.killTweensOf(animated)

      // The slide's own buttons (Discover more) sit just above the pill; an open menu
      // would leave their top edge peeking over it, so they step aside while it is open (Stephen 18 Nov).
      const neighbours = Array.from(bar.parentElement?.querySelectorAll<HTMLElement>('.button') ?? []).filter(
        (button) => !bar.contains(button),
      )
      gsap.to(neighbours, {
        autoAlpha: open ? 0 : 1,
        duration: reducedMotion.matches ? 0 : 0.25,
        overwrite: 'auto',
        onComplete: open ? undefined : () => gsap.set(neighbours, { clearProps: 'opacity,visibility' }),
      })

      if (reducedMotion.matches || instant) {
        clearInline()
        bar.classList.remove(CLOSING_CLASS)
        bar.classList.toggle(OPEN_CLASS, open)
        return
      }

      if (open) {
        // Box heights are content-box, so animate the padding with the height.
        const metrics = () => {
          const { height, paddingTop } = getComputedStyle(panel)
          return { height: parseFloat(height), paddingTop: parseFloat(paddingTop) }
        }
        const wasOpen = bar.classList.contains(OPEN_CLASS)
        const start = wasOpen ? metrics() : { height: toggle.offsetHeight, paddingTop: 0 }
        gsap.set(panel, { clearProps: 'height,paddingTop' })
        glideWidth(() => {
          bar.classList.remove(CLOSING_CLASS)
          bar.classList.add(OPEN_CLASS)
        })
        const full = metrics()
        gsap.set(tabs, { clearProps: 'opacity,visibility,transform' })
        const linkOpacity = tabs.map((tab) => Number(getComputedStyle(tab).opacity))
        timeline = gsap
          .timeline({ onComplete: clearInline })
          .fromTo(panel, start, { ...full, duration: OPEN_SECONDS, ease: 'power3.out' })
          .fromTo(
            tabs,
            { autoAlpha: 0, yPercent: 20 },
            {
              autoAlpha: (index: number) => linkOpacity[index],
              yPercent: 0,
              duration: LINK_SECONDS,
              ease: 'power2.out',
              stagger: LINK_STAGGER,
            },
            OPEN_SECONDS * 0.4,
          )
        return
      }

      if (!bar.classList.contains(OPEN_CLASS)) return
      bar.classList.add(CLOSING_CLASS)
      timeline = gsap
        .timeline({
          onComplete: () => {
            glideWidth(() => bar.classList.remove(OPEN_CLASS, CLOSING_CLASS))
            clearInline()
          },
        })
        .to(tabs, {
          autoAlpha: 0,
          yPercent: 20,
          duration: LINK_SECONDS * 0.6,
          ease: 'power2.in',
          stagger: { each: LINK_STAGGER / 2, from: 'end' },
        })
        .to(panel, { height: toggle.offsetHeight, paddingTop: 0, duration: CLOSE_SECONDS, ease: 'power2.inOut' }, '>-0.1')
    }

    // Natural width of the full row, read with the compact rules off and the bar
    // sized to its content, so the collapsed pill never feeds back into the decision.
    const rowWidth = () => {
      const state = bar.getAttribute('data-tab-dropdown')
      const inline = bar.style.cssText
      bar.setAttribute('data-tab-dropdown', '')
      bar.style.width = 'max-content'
      bar.style.maxWidth = 'none'
      const width = bar.offsetWidth
      bar.style.cssText = inline
      bar.setAttribute('data-tab-dropdown', state ?? '')
      return width
    }

    const phone = window.matchMedia(PHONE_QUERY)
    const updateCompact = () => {
      const compact = phone.matches || rowWidth() > MAX_ROW_WIDTH
      if (compact === (bar.getAttribute('data-tab-dropdown') === 'compact')) return
      setOpen(false, true)
      widthTween?.kill()
      gsap.set(panel, { clearProps: 'width' })
      bar.setAttribute('data-tab-dropdown', compact ? 'compact' : '')
    }
    updateCompact()
    phone.addEventListener('change', updateCompact)
    let resizeFrame = 0
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(updateCompact)
    })
    // Web fonts change the row's width after init.
    document.fonts?.ready.then(updateCompact)

    toggle.addEventListener('click', () => setOpen(!expanded))
    // Capture phase: stickyTabs stops tab clicks from propagating past the bar.
    bar.addEventListener(
      'click',
      (event) => {
        if ((event.target as Element).closest('a')) setOpen(false, true)
      },
      true,
    )
    document.addEventListener('click', (event) => {
      if (!bar.contains(event.target as Node)) setOpen(false)
    })
    bar.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !expanded) return
      setOpen(false)
      toggle.focus()
    })
  })
}
