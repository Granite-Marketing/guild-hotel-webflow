/**
 * Lenis rewrites the whole `<html>` class attribute every time scrolling
 * starts or stops (`lenis-scrolling`, `lenis-smooth`). The site CSS has
 * attribute and class-substring selectors with descendant parts (the button
 * system's `[class*=...]` variant match), so every rewrite restyles the whole
 * page at the start and end of each scroll: a hitch under the finger (N37,
 * docs/solutions/integration-issues/smooth-scroll-jitter-has-invalidation-2026-11-30.md).
 *
 * Nothing on the site styles the scrolling or smooth states, so the root keeps
 * only `lenis` and `lenis-stopped` (lenis-stopped.css), and its class
 * attribute changes only when scrolling is stopped or started (modals, menu).
 *
 * Dropping `lenis-scrolling` also dropped Lenis' own
 * `.lenis.lenis-scrolling iframe { pointer-events: none }`, so an iframe under
 * the pointer (OpenTable's booking widget) caught the wheel mid-scroll and the
 * page stalled (C4, 8 Dec). `pauseIframesWhileScrolling` puts that rule back
 * per iframe, inline, with no class change on `<html>`: every iframe on the
 * page, queried fresh at each scroll start so late-injected embeds are covered.
 * New embeds need nothing extra.
 * docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md
 */

export const KEPT_ROOT_CLASS = 'lenis'
export const STOPPED_ROOT_CLASS = 'lenis-stopped'
const LENIS_CLASS_PATTERN = /(^|\s)lenis(-[\w-]+)?(?=\s|$)/g

interface LenisClassOwner {
  isStopped: boolean
  /** Lenis sets this to false, 'smooth' or 'native' (typed boolean in gsap.d.ts); any truthy value is a scroll. */
  isScrolling?: unknown
  velocity?: number
  updateClassName: () => void
}

interface PointerEventsTarget {
  style: { pointerEvents: string }
}

/**
 * Lenis 1.3.4 sets isScrolling to 'native' on a scroll event that does not move the page (velocity 0) and starts
 * no reset timer, so it can stay 'native' long after the page stopped (seen on staging 8 Dec, about 370ms after
 * a wheel scroll ended). That is not a scroll: counting it would leave the booking widget unclickable.
 */
export const isReallyScrolling = (lenisInstance: LenisClassOwner) =>
  Boolean(lenisInstance.isScrolling) && !(lenisInstance.isScrolling === 'native' && !lenisInstance.velocity)

export type FindIframes = () => Iterable<PointerEventsTarget>

const findPageIframes: FindIframes = () => document.querySelectorAll('iframe')

/**
 * Returns a handler for the scrolling state. On the change to scrolling it sets
 * `pointer-events: none` on every iframe `findIframes` returns now; on the
 * change back it restores each iframe's own inline value. Repeated calls with
 * the same state write nothing.
 */
export const pauseIframesWhileScrolling = (findIframes: FindIframes) => {
  let pausedIframes: Map<PointerEventsTarget, string> | null = null
  return (scrolling: boolean) => {
    if (scrolling && !pausedIframes) {
      pausedIframes = new Map()
      for (const iframe of findIframes()) {
        pausedIframes.set(iframe, iframe.style.pointerEvents)
        iframe.style.pointerEvents = 'none'
      }
    } else if (!scrolling && pausedIframes) {
      for (const [iframe, previousValue] of pausedIframes) iframe.style.pointerEvents = previousValue
      pausedIframes = null
    }
  }
}

interface RootClassTarget {
  className: string
  classList: { add: (name: string) => void; toggle: (name: string, force?: boolean) => boolean }
}

export const quietLenisRootClass = (
  lenisInstance: LenisClassOwner,
  root: RootClassTarget,
  findIframes: FindIframes = findPageIframes,
) => {
  const updateIframes = pauseIframesWhileScrolling(findIframes)
  root.className = root.className.replace(LENIS_CLASS_PATTERN, ' ').replace(/\s+/g, ' ').trim()
  root.classList.add(KEPT_ROOT_CLASS)
  root.classList.toggle(STOPPED_ROOT_CLASS, lenisInstance.isStopped)
  // classList.toggle with force writes the attribute only when the state really changes.
  // Lenis calls updateClassName on every isScrolling change.
  lenisInstance.updateClassName = () => {
    root.classList.toggle(STOPPED_ROOT_CLASS, lenisInstance.isStopped)
    updateIframes(isReallyScrolling(lenisInstance))
  }
}
