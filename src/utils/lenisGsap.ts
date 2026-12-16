/**
 * Lenis + GSAP wiring: default smooth-scroll engine for the bundle.
 *
 * Lenis is loaded as a CDN ambient global (declared in `src/types/gsap.d.ts`).
 * Other modules do not import from this file directly: they import
 * `smoothScroll` from `$utils/smoothScroll`, which re-exports `lenisEngine`
 * below. Swapping to ScrollSmoother is then a one-line change in that facade.
 *
 * Under Lenis the document itself scrolls, so native `position: sticky` and
 * `position: fixed` keep working and `document.body` grows with content.
 * The engine-neutral ScrollTrigger refresh layers therefore observe the body.
 *
 * Lenis measures `document.body`, not the default `document.documentElement`:
 * Webflow's base CSS sets `html { height: 100% }`, so the html box never
 * grows, Lenis' content ResizeObserver never fires and its scroll limit goes
 * stale after lazy images, pin spacers or CMS content load (F18: the footer
 * could not be reached). Every ScrollTrigger refresh also calls
 * `lenis.resize()`, so the limit follows the same refresh layers.
 *
 * Do not combine Lenis with ScrollTrigger.normalizeScroll: they fight over
 * touch input.
 *
 * The `<html>` class keeps only `lenis` and `lenis-stopped`: Lenis' own
 * `lenis-scrolling` and `lenis-smooth` toggles restyled the whole page at
 * every scroll start and stop (N37, `$utils/lenisRootClass`). Iframes still
 * stop catching the wheel while the page scrolls: the same module sets
 * `pointer-events: none` inline on every iframe at each scroll start and
 * restores it at the stop (C4), so new embeds need nothing extra.
 */

import type { SmoothScrollEngine } from '$utils/smoothScroll'
import { quietLenisRootClass } from '$utils/lenisRootClass'
import { scrollTriggerRefresh } from '$utils/scrollTriggerRefresh'

let instance: LenisInstance | null = null

// Trello "Subnav" (2026-11-12): duration grows with distance, about 0.9s for a short hop up to 2.8s from
// five viewports, so neighbour links respond at once and long jumps stay calm. easeInOutSine peaks at about
// 1.6x the average speed (easeInOutCubic peaked at 3x), so long jumps no longer rush through the middle.
export const anchorScrollOptions = (distance: number) => ({
  duration: Math.min(0.9 + 0.38 * (Math.abs(distance) / window.innerHeight), 2.8),
  easing: (progress: number) => (1 - Math.cos(Math.PI * progress)) / 2,
})

/** Fired just before a section link scrolls the page, so a section holding the scroll lets go (EV1, #796). */
export const ANCHOR_SCROLL_EVENT = 'guild:anchor-scroll'

/**
 * Lenis measures an element target from its own animated scroll, which lags a
 * native scroll (the position restored on reload) until the next scroll event,
 * so the first anchor click stopped short (#181). Snap it to the real position
 * first; immediate to the current scroll moves nothing on screen.
 */
export const syncLenisScroll = (lenisInstance: LenisInstance) => {
  if (Math.abs(lenisInstance.animatedScroll - window.scrollY) > 1) {
    lenisInstance.scrollTo(window.scrollY, { immediate: true, force: true })
  }
}

/** Raw handle kept for projects that already import `lenis` directly. */
export const lenis = {
  get raw(): LenisInstance | null {
    return instance
  },
  stop(): void {
    instance?.stop()
  },
  start(): void {
    instance?.start()
  },
}

export const lenisGsap = (
  gsapInstance: GsapInstance,
  scrollTrigger: ScrollTriggerStatic,
): void => {
  instance = new Lenis({ wrapper: window, content: document.body })
  // N37: no whole-page restyle at every scroll start and stop; C4: iframes pause pointer events while scrolling (see lenisRootClass).
  quietLenisRootClass(instance, document.documentElement)

  gsapInstance.registerPlugin(scrollTrigger)

  instance.on('scroll', scrollTrigger.update)

  // Lenis eases by the time between frames. GSAP's clock is read in whole milliseconds whenever its callback
  // happens to run (14 to 18ms apart at 60Hz), so each frame's scroll step was uneven and the whole page juddered
  // on 60Hz monitors (Stephen 3 Dec: shaky on an external monitor, smooth on the 120Hz laptop screen). The frame
  // time every animation in this frame shares is exactly one display refresh apart.
  gsapInstance.ticker.add((time: number) => {
    instance?.raf(Number(document.timeline?.currentTime ?? time * 1000))
  })

  gsapInstance.ticker.lagSmoothing(0)

  scrollTriggerRefresh(document.body)

  // Keep Lenis' scroll limit in step with every refresh (load, pageshow,
  // body resize, pin creation). Runs from the refresh event, never from a
  // scroll handler, so it cannot lock scroll.
  scrollTrigger.addEventListener('refresh', () => instance?.resize())
}

/** Height a fixed `[data-nav="header"]` covers at the top of the viewport. */
const fixedNavOffset = () => {
  const header = document.querySelector<HTMLElement>('[data-nav="header"]')
  if (!header || getComputedStyle(header).position !== 'fixed') return 0
  const bar = header.querySelector<HTMLElement>('.site-nav_bar') ?? header
  return Math.max(0, bar.getBoundingClientRect().bottom)
}

export const lenisEngine: SmoothScrollEngine = {
  name: 'Lenis',
  init: () => lenisGsap(gsap, ScrollTrigger),
  stop: () => lenis.stop(),
  start: () => lenis.start(),
  scrollTo: (target: HTMLElement, immediate = false) => {
    window.dispatchEvent(new Event(ANCHOR_SCROLL_EVENT))
    // A full-height section with `data-scroll-flush` lines up with the
    // viewport top under the transparent nav, so no earlier section shows.
    const offset = target.hasAttribute('data-scroll-flush') ? 0 : -fixedNavOffset()
    if (instance) syncLenisScroll(instance)
    // userData: scroll-enlarge-snap sections let an anchor scroll pass without locking (#257).
    if (instance && immediate) instance.scrollTo(target, { offset, immediate, force: true })
    else if (instance) instance.scrollTo(target, { offset, userData: { anchor: true }, ...anchorScrollOptions(target.getBoundingClientRect().top + offset) })
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: immediate ? 'instant' : 'smooth' })
  },
  scrollTop: () => instance?.scroll ?? window.scrollY,
  describe: (): Record<string, string | number | boolean> =>
    instance
      ? {
          active: true,
          scroll: instance.scroll,
          targetScroll: instance.targetScroll,
          velocity: instance.velocity,
          isScrolling: instance.isScrolling,
        }
      : { active: false },
}
