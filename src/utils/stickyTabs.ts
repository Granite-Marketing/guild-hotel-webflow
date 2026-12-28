/**
 * Sticky Tabs (F36, F44)
 *
 * Pins the topic tab bar to the bottom of the viewport, 2rem above the bottom
 * edge like the gallery and arts sticky tag bars (`.gallery-all_tags-wrapper`
 * is `sticky; bottom: 2rem`), on /happenings, /blog and /press while the card
 * sections scroll, highlights the section in view, and makes tab clicks land
 * just under the fixed site nav.
 *
 * DOM contract:
 *   nav.tab-pills-intro_tabs[data-sticky-tabs="true"]   the bar; the value comes
 *                                                from the "Sticky tabs" component prop (set per page in the
 *                                                Designer; other pages never pin)
 *     a[href="#id"]                              one per section; the target
 *                                                element id must exist
 *   the page section around the last tab's target ends the pin (V15): the
 *   target itself when it is a section (`#map` on /neighborhood), or the
 *   `section_*` element holding it (category headings on /blog and /press)
 *
 *   a[href="#id"][data-tab-jump]               a plain jump link (Contact on /press, 28 Dec 2026): never
 *                                                the active tab, never extends the pin; lands at once,
 *                                                without scrolling past every card
 *
 * Why not CSS sticky: the nav lives inside a component instance whose frame
 * wrapper is only as tall as the bar, so sticky would hold for zero distance.
 * A ScrollTrigger pin (pinSpacing: false) keeps layout unchanged.
 *
 * Exit (F49, Stephen 2026-11-17): the bar stays fully visible to the end of
 * the last tab's section, then fades over a quarter viewport once the next
 * section comes into view; scrolling back fades it in.
 *
 * Active state: `is-active` and `aria-current="true"` move to the link whose
 * section is under the bar; the first tab stays active before the first one.
 * Order: after staggerCards(), scrollEnlargeSnap(), swiperSliders() and
 * gsapBasicAnimations(), so positions are measured on final layout.
 */

import { hashId } from '$utils/sectionLink'
import { smoothScroll } from '$utils/smoothScroll'
import { anchorScrollOptions, lenis, stopAnchorFollow, syncLenisScroll } from '$utils/lenisGsap'

const navBottom = () => {
  const header = document.querySelector<HTMLElement>('[data-nav="header"]')
  const bar = header?.querySelector<HTMLElement>('.site-nav_bar') ?? header
  return Math.max(0, bar?.getBoundingClientRect().bottom ?? 0)
}

const BOTTOM_GAP_REM = 2
const FADE_DISTANCE_VH = 0.25
const READING_LINE = '40%'
// Safari's bottom bar reappears on scroll-up over the bottom of the large viewport;
// the pinned bar sits above it (100lvh - 100svh, 0 elsewhere). Stephen 18 Nov.
let toolbarAllowance: number | null = null
const measureToolbar = () => {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:calc(100lvh - 100svh)'
  document.body.append(probe)
  const height = probe.getBoundingClientRect().height
  probe.remove()
  return height
}
const bottomGap = () =>
  BOTTOM_GAP_REM * parseFloat(getComputedStyle(document.documentElement).fontSize) +
  (toolbarAllowance ??= measureToolbar())

type TabEntry = { link: HTMLAnchorElement; target: HTMLElement }

// A page section: Client-First section wrappers carry a `section_<component>` class.
const PAGE_SECTION = '[class^="section_"], [class*=" section_"]'

// Mobile standard (Figma "fixed bottom"): every in-page tab pill pins on
// mobile, even where the Designer prop leaves it unpinned on desktop.
const MOBILE_BARS = '.tab-pills-intro_tabs:not(.is-media):not([data-sticky-tabs="true"])'

export const stickyTabs = () => {
  document
    .querySelectorAll<HTMLElement>('[data-sticky-tabs="true"]')
    .forEach((tabs) => pinTabs(tabs, true))

  const mobileBars = [...document.querySelectorAll<HTMLElement>(MOBILE_BARS)]
  if (!mobileBars.length) return
  gsap.matchMedia().add({ mobile: '(max-width: 767px)' }, () => {
    const cleanups = mobileBars.map((tabs) => pinTabs(tabs, false))
    return () => cleanups.forEach((cleanup) => cleanup?.())
  })
}

const HOLD_MS = 3000

/** Lands on the target at once and stays there while images above it load and move it, until the visitor scrolls. */
const jumpTo = (target: HTMLElement) => {
  const land = () => smoothScroll.scrollTo(target, true)
  land()
  const observer = new ResizeObserver(land)
  observer.observe(document.body)
  const release = new AbortController()
  const stop = () => {
    observer.disconnect()
    release.abort()
  }
  ;['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) =>
    window.addEventListener(type, stop, { capture: true, passive: true, signal: release.signal }),
  )
  window.setTimeout(stop, HOLD_MS)
}

const pinTabs = (tabs: HTMLElement, warn: boolean) => {
  const links = [...tabs.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not([data-tab-jump])')]
  const entries = links
    .map((link) => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter((entry): entry is TabEntry => entry.target !== null)
  if (!entries.length) {
    // Filter bars (gallery, arts) have no in-page targets; only explicit bars warn.
    if (warn) console.warn('[stickyTabs] no tab target resolves', tabs)
    return
  }

  // V15 (23 Dec): the pin ends at the section the last tab links to, so a
  // tab after the card sections (the /neighborhood map) still turns active
  // under the pinned bar. Empty or display:none targets (an empty CMS group)
  // have no layout, so they must not end the pin. Resolved on every refresh
  // because CMS lists and tabs can change what renders.
  const isRendered = (element: HTMLElement) =>
    element.offsetParent !== null && element.offsetHeight > 0
  const sectionOf = (target: HTMLElement) => target.closest<HTMLElement>(PAGE_SECTION) ?? target
  const fallbackSection = sectionOf(entries[entries.length - 1].target)
  const lastSection = () => {
    const lastTarget = [...entries].reverse().find((entry) => isRendered(entry.target))?.target
    return lastTarget ? sectionOf(lastTarget) : fallbackSection
  }
  // Area covered by the fixed nav at the top; the bar sits at the bottom.
  const clearance = () => navBottom()

  const pinEnd = () =>
    lastSection().getBoundingClientRect().bottom + window.scrollY - (window.innerHeight - bottomGap())

  // The fade waits for the next rendered section (Press: the contact form) to enter the viewport.
  const fadeStart = () => {
    let next = lastSection().nextElementSibling as HTMLElement | null
    while (next && !isRendered(next)) next = next.nextElementSibling as HTMLElement | null
    return next ? next.getBoundingClientRect().top + window.scrollY - window.innerHeight : pinEnd()
  }

  ScrollTrigger.create({
    trigger: tabs,
    start: () => `bottom bottom-=${bottomGap()}`,
    // Absolute scroll position (not endTrigger) so the rendered last
    // section is re-resolved on every refresh. The pin releases when the
    // last section's bottom reaches the bar's bottom, so the bar rests
    // flush at the section end like the sticky gallery bars.
    end: pinEnd,
    pin: tabs,
    pinSpacing: false,
    invalidateOnRefresh: true,
  })

  // F49: fade the bar out once the last section has fully passed (it was
  // fading over the last cards on /press); scrubbed, so it returns on the
  // way back up.
  gsap.fromTo(
    tabs,
    { autoAlpha: 1 },
    {
      autoAlpha: 0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: {
        start: fadeStart,
        end: () => fadeStart() + FADE_DISTANCE_VH * window.innerHeight,
        scrub: true,
        invalidateOnRefresh: true,
      },
    },
  )

  const setActive = (active: HTMLAnchorElement) => {
    links.forEach((link) => {
      const on = link === active
      link.classList.toggle('is-active', on)
      if (on) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }

  entries.forEach(({ link, target }, index) => {
    ScrollTrigger.create({
      trigger: target,
      // A section is current once it crosses a reading line 40% down the screen, so the
      // last one (Conferences) activates even though it never reaches the top (Stephen 18 Nov).
      start: `top ${READING_LINE}`,
      end: `bottom ${READING_LINE}`,
      onToggle: (self: ScrollTriggerInstance) => {
        if (self.isActive) setActive(link)
      },
      // Scrolling back above the first section hands the bar back to the first tab.
      onLeaveBack: index === 0 ? () => setActive(link) : undefined,
    })
  })

  // Capture phase on the bar so Webflow's own anchor scroll never also runs.
  const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      const jumpTarget = link?.hasAttribute('data-tab-jump') && document.getElementById(hashId(link.hash))
      if (link && jumpTarget) {
        event.preventDefault()
        event.stopPropagation()
        jumpTo(jumpTarget)
        history.replaceState(null, '', link.hash)
        return
      }
      const entry = entries.find((item) => item.link === link)
      if (!link || !entry) return
      event.preventDefault()
      event.stopPropagation()
      const offset = -clearance()
      const immediate = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      stopAnchorFollow()
      if (lenis.raw) syncLenisScroll(lenis.raw)
      if (lenis.raw) lenis.raw.scrollTo(entry.target, {
        offset,
        immediate,
        userData: { anchor: true },
        ...anchorScrollOptions(entry.target.getBoundingClientRect().top + offset),
      })
      else {
        window.scrollTo({
          top: entry.target.getBoundingClientRect().top + window.scrollY + offset,
          behavior: immediate ? 'auto' : 'smooth',
        })
      }
      history.replaceState(null, '', link.hash)
      setActive(link)
  }
  tabs.addEventListener('click', onClick, true)
  return () => tabs.removeEventListener('click', onClick, true)
}
