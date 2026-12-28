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

// Trello "Subnav" (2026-11-12) asked for a calm eased jump; E3 (Omar, 23 Dec: anchors slow on phones) caps it. Duration
// grows with distance from 0.5s for a short hop to 0.8s at three viewports and never more, so a long page arrives within
// a second (it was up to 2.8s). easeInOutSine peaks at about 1.6x the average speed, so long jumps do not rush the middle.
export const anchorScrollOptions = (distance: number) => ({
  duration: Math.min(0.5 + 0.1 * (Math.abs(distance) / window.innerHeight), 0.8),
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

/** The browser's last restoring jump comes right after `load`; by now it has passed. */
const RESTORE_PASSED_MS = 1000

/**
 * After a refresh the browser puts the page back at its old place once the last slow image is in, unless the visitor
 * has scrolled. Lenis turns the wheel into script scrolls, which the browser does not count, so it threw visitors out
 * of the section they had reached. The first wheel turn before `load` calls that jump off. Touch and keys scroll
 * natively, so the browser counts those itself; a visitor who has not scrolled still lands where they were.
 * Set through ScrollTrigger: it writes its own copy of `history.scrollRestoration` back each time scrolling stops.
 */
const keepVisitorsPlace = (scrollTrigger: ScrollTriggerStatic) => {
  if (document.readyState === 'complete') return
  const onWheel = (event: WheelEvent) => {
    if (!event.deltaY || event.ctrlKey) return
    window.removeEventListener('wheel', onWheel)
    scrollTrigger.clearScrollMemory('manual')
  }
  const handBack = () => {
    window.removeEventListener('wheel', onWheel)
    scrollTrigger.clearScrollMemory('auto')
  }
  window.addEventListener('wheel', onWheel, { passive: true })
  window.addEventListener('load', () => setTimeout(handBack, RESTORE_PASSED_MS), { once: true })
  window.addEventListener('pagehide', handBack, { once: true })
}

export const lenisGsap = (
  gsapInstance: GsapInstance,
  scrollTrigger: ScrollTriggerStatic,
): void => {
  keepVisitorsPlace(scrollTrigger)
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

const MIN_RETARGET_SECONDS = 0.25
const SETTLE_TOLERANCE = 1
const MAX_SETTLE_PASSES = 3
/** A resize this long after the scroll should have ended belongs to the page, not the jump (#849). */
const FOLLOW_GRACE_MS = 500
/** Retargets keep moving: ease-out starts at speed, so a late image does not stall the scroll (#849). */
const retargetEasing = (progress: number) => Math.sin((progress * Math.PI) / 2)

let stopFollowing: (() => void) | null = null

/** Ends a running anchor follow, for scrolls that bypass the engine (subnav tabs). */
export const stopAnchorFollow = () => stopFollowing?.()

/**
 * E3 (#843): Lenis measures an element target once, when the scroll starts. Lazy images and late embeds above the
 * target grow the page after that, so the scroll arrived short of the section. While an anchor scroll runs, a body
 * resize aims it again at the section's new place, using the time left (never less than a quarter second), and a
 * last check at arrival closes any remaining gap. Touch or wheel input hands the page back to the visitor.
 * Returns the arrival check to pass as the scroll's `onComplete`.
 */
const followTarget = (lenisInstance: LenisInstance, target: HTMLElement, offset: number, endsAt: number) => {
  stopFollowing?.()
  let deadline = endsAt
  let settlePasses = 0
  const gap = () => target.getBoundingClientRect().top + offset
  const stop = () => {
    observer.disconnect()
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    if (stopFollowing === stop) stopFollowing = null
  }
  const aim = (seconds: number) => {
    const duration = Math.max(seconds, MIN_RETARGET_SECONDS)
    lenisInstance.resize()
    lenisInstance.scrollTo(target, {
      offset,
      userData: { anchor: true },
      duration,
      easing: retargetEasing,
      onComplete: settle,
    })
    deadline = performance.now() + duration * 1000
  }
  const settle = () => {
    if (Math.abs(gap()) <= SETTLE_TOLERANCE || settlePasses >= MAX_SETTLE_PASSES) return stop()
    settlePasses += 1
    aim(MIN_RETARGET_SECONDS)
  }
  const observer = new ResizeObserver(() => {
    if (performance.now() > deadline + FOLLOW_GRACE_MS) return stop()
    if (Math.abs(gap()) <= SETTLE_TOLERANCE) return
    aim((deadline - performance.now()) / 1000)
  })
  observer.observe(document.body)
  window.addEventListener('wheel', stop, { passive: true })
  window.addEventListener('touchstart', stop, { passive: true })
  stopFollowing = stop
  return settle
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
    if (immediate) stopFollowing?.()
    if (instance && immediate) instance.scrollTo(target, { offset, immediate, force: true })
    else if (instance) {
      const options = anchorScrollOptions(target.getBoundingClientRect().top + offset)
      const settle = followTarget(instance, target, offset, performance.now() + options.duration * 1000)
      instance.scrollTo(target, { offset, userData: { anchor: true }, ...options, onComplete: settle })
    }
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
