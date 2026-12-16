/**
 * Sticky CTA
 *
 * Keeps a call-to-action button in view while the page scrolls: once the
 * button's own spot rises above its docked position it is fixed to the
 * bottom centre of the viewport, and it hides as the closing sections (the
 * booking CTA and the site footer, or a caller's own end section) come in,
 * so it never covers them.
 * Built for "Reserve a Table" on the Dinings template (feedback F10).
 *
 * DOM contract: `[data-sticky-cta]` on the button. The button on the
 * Dinings template lives inside the shared Hero component, where an
 * attribute would reach every page, so index.ts passes a selector scoped to
 * that template's page id instead.
 *
 * The button's parent keeps the button's height while it is docked, so the
 * layout above never jumps. The docked state is a `data-sticky-cta-docked`
 * attribute and the `is-stuck` class plus inline `!important` styles
 * (re-applied on every refresh), not plain GSAP styles: the hero's line mask
 * also animates this button and rewrites its inline style, which left it
 * below the fold (M21). Hiding uses
 * autoAlpha so a hidden button cannot be clicked.
 *
 * Centring is GSAP `xPercent`, not CSS `translate`: GSAP folds a CSS
 * translate into its own transform, so both applied and pushed the docked
 * button left of centre after a refresh.
 */

const DEFAULT_SELECTOR = '[data-sticky-cta]'
const STUCK_CLASS = 'is-stuck'
const DOCK_GAP = 24
/** F105: on desktop the docked button settles this close to the bottom once the page scrolls. */
const DESKTOP_GAP = 16
const DOCKED_ATTRIBUTE = 'data-sticky-cta-docked'
/** Stephen 17 Nov: on phones the hero Reserve button shows docked after this many px of scroll (index.ts and its test fixture). */
export const RESERVE_PHONE_SHOW_AFTER = 120
export const END_SELECTOR = '.section_cta-booking-newsletter, .section_footer-links'

/** Inline, with `important`, so the hero line mask rewriting this button's style cannot undo the dock. */
const DOCK_STYLES: Array<[string, string]> = [
  ['position', 'fixed'],
  ['left', '50%'],
  ['z-index', '90'],
]
export interface StickyCtaOptions {
  /** Phones only: hide the button until this many px of scroll, then show it docked (hero buttons whose own spot the screen edge crops). */
  phoneShowAfter?: number | (() => number)
  /** Apply phoneShowAfter at every width, so no slot is kept for the button in the hero (Rooms). */
  delayAllWidths?: boolean
  /** Phones and tablets only (under 992px, CLAUDE.md breakpoints): at 992px and wider the button never shows. Implies the phoneShowAfter behaviour at every width below that. */
  phoneOnly?: boolean
}

export const stickyCta = (selector = DEFAULT_SELECTOR, endSelector = END_SELECTOR, options: StickyCtaOptions = {}) => {
  const button = document.querySelector<HTMLElement>(selector)
  if (!button) return
  const holder = button.parentElement
  if (!holder) return

  // The first end section actually on the page at this width: Dining phones show an extra "Other dining options" block that desktop hides (M22).
  const endSection = Array.from(document.querySelectorAll<HTMLElement>(endSelector)).find((section) => section.offsetHeight > 0)
  // The fixed button only stacks inside its ancestors' layers (the hero
  // component is z-index 2), so later sections with z-indexed images covered
  // it. Lift the outermost z-indexed ancestor while docked.
  // phoneOnly: wide screens never show the button, so nothing below is wired.
  if (options.phoneOnly && window.matchMedia('(min-width: 992px)').matches) {
    gsap.set(button, { autoAlpha: 0 })
    return
  }
  let layer: HTMLElement | null = null
  for (let el = holder; el && el !== document.body; el = el.parentElement as HTMLElement) {
    if (getComputedStyle(el).zIndex !== 'auto') layer = el
  }
  // RM1: Safari clips the whole lifted layer, fixed button included, to a hero
  // that hides its overflow as soon as a pinned section paints over it. Once
  // that hero is off screen the layer has nothing left to stack, so it steps
  // out (auto) and the button's own z-index keeps it on top.
  let clip: HTMLElement | null = layer
  while (clip && clip !== document.body && getComputedStyle(clip).overflow === 'visible') clip = clip.parentElement
  if (clip === document.body) clip = null
  let clipGone = false
  const liftLayer = () => {
    if (layer) layer.style.zIndex = clipGone ? 'auto' : '90'
  }
  let isStuck = false
  // Docked distance from the viewport bottom. When the button starts in the
  // first screen, it docks exactly where it sits, so it never jumps.
  let dockGap = DOCK_GAP
  const isDesktop = !options.phoneOnly && window.matchMedia('(min-width: 768px)').matches
  let settled = false
  const delayed = (!isDesktop || options.delayAllWidths) && options.phoneShowAfter !== undefined
  const bottomGap = () => (isDesktop && settled ? DESKTOP_GAP : dockGap)

  const measureDock = () => {
    const naturalBottom = holder.getBoundingClientRect().bottom + window.scrollY
    const gapAtTop = window.innerHeight - naturalBottom
    // One pixel under its own spot, so a first-screen button is docked from
    // load instead of being clipped by the hero edge until the first scroll.
    const defaultGap = isDesktop ? DESKTOP_GAP : DOCK_GAP
    dockGap = !delayed && gapAtTop > 0 ? Math.max(0, gapAtTop - 1) : defaultGap
  }

  const resolveShowAfter = () =>
    typeof options.phoneShowAfter === 'function' ? options.phoneShowAfter() : options.phoneShowAfter
  const holdSpace = () => {
    holder.style.minHeight = ''
    holder.style.minHeight = `${button.offsetHeight}px`
  }
  const setBottom = (px: number) => button.style.setProperty('bottom', `${px}px`, 'important')

  const applyDock = () => {
    button.classList.add(STUCK_CLASS)
    button.setAttribute(DOCKED_ATTRIBUTE, '')
    DOCK_STYLES.forEach(([property, value]) => button.style.setProperty(property, value, 'important'))
    setBottom(bottomGap())
    gsap.set(button, { xPercent: -50 })
    liftLayer()
  }

  // Shown in place from load, except a delayed button, which shows only once docked. All hide at the closing sections.
  let atEnd = false
  const showIfDue = () =>
    gsap.to(button, { autoAlpha: !atEnd && (!delayed || isStuck) ? 1 : 0, duration: 0.3, overwrite: 'auto' })
  if (delayed) {
    // Docked from load and out of the layout, so no empty slot is left under the hero copy.
    gsap.set(button, { autoAlpha: 0 })
    holder.style.display = 'contents'
    // The emptied hero footer would still take the flex gap under the copy.
    if (options.delayAllWidths) holder.closest('footer')?.style.setProperty('display', 'contents')
    measureDock()
    applyDock()
  } else {
    holdSpace()
  }

  const setStuck = (stuck: boolean) => {
    if (stuck === isStuck) return
    isStuck = stuck
    // A delayed button is docked for good; scroll only shows or hides it.
    if (delayed) {
      showIfDue()
      return
    }
    if (stuck) {
      applyDock()
    } else {
      button.classList.remove(STUCK_CLASS)
      button.removeAttribute(DOCKED_ATTRIBUTE)
      DOCK_STYLES.forEach(([property]) => button.style.removeProperty(property))
      button.style.removeProperty('bottom')
      gsap.set(button, { xPercent: 0 })
      if (layer) layer.style.zIndex = ''
    }
  }

  // Docked once the button's natural bottom edge rises above the dock line.
  ScrollTrigger.create({
    trigger: holder,
    start: () => {
      measureDock()
      return delayed ? resolveShowAfter() : `bottom bottom-=${dockGap}`
    },
    end: 'max',
    onRefreshInit: () => setStuck(false),
    // onToggle does not fire again when the trigger stays active through a
    // refresh, so re-apply the docked state here.
    onRefresh: (self: ScrollTriggerInstance) => {
      if (delayed) applyDock()
      else holdSpace()
      isStuck = false
      setStuck(self.isActive)
    },
    onToggle: (self: ScrollTriggerInstance) => setStuck(self.isActive),
  })

  if (clip) {
    const syncClip = (self: ScrollTriggerInstance) => {
      clipGone = self.isActive
      if (button.hasAttribute(DOCKED_ATTRIBUTE)) liftLayer()
    }
    ScrollTrigger.create({ trigger: clip, start: 'bottom top', end: 'max', onToggle: syncClip, onRefresh: syncClip })
  }

  // F105: a first-screen button docks where it sits, then eases down once
  // the visitor has scrolled half a screen.
  if (isDesktop) {
    ScrollTrigger.create({
      start: () => window.innerHeight / 2,
      end: 'max',
      onToggle: (self: ScrollTriggerInstance) => {
        settled = self.isActive
        if (!isStuck) return
        const current = parseFloat(getComputedStyle(button).bottom) || 0
        const tween = { px: current }
        gsap.to(tween, { px: bottomGap(), duration: 0.4, ease: 'power2.out', onUpdate: () => setBottom(tween.px) })
      },
    })
  }

  if (!endSection) return

  // Out of the way while the closing sections are on screen.
  ScrollTrigger.create({
    trigger: endSection,
    start: 'top bottom',
    end: 'max',
    onToggle: (self: ScrollTriggerInstance) => {
      atEnd = self.isActive
      showIfDue()
    },
  })
}

/**
 * Sticky Book component (GM1): any element carrying `data-sticky-book` is
 * hidden at the top on phones, docks bottom centre once the page has scrolled
 * the hero's height, hides over the booking CTA and footer, and never shows
 * at 992px and wider. No page list: a page gets the behaviour by carrying the
 * component. Scroll distance (a taste item): the height of the page's first
 * section (the hero), so the hero's own Book button has left the screen; a
 * screen height when the page has no section.
 */
export const STICKY_BOOK_SELECTOR = '[data-sticky-book]'
const heroHeight = () => document.querySelector<HTMLElement>('main section')?.offsetHeight || window.innerHeight

export const stickyBook = () => stickyCta(STICKY_BOOK_SELECTOR, undefined, { phoneShowAfter: heroHeight, phoneOnly: true })
