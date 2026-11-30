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
 */

export const KEPT_ROOT_CLASS = 'lenis'
export const STOPPED_ROOT_CLASS = 'lenis-stopped'
const LENIS_CLASS_PATTERN = /(^|\s)lenis(-[\w-]+)?(?=\s|$)/g

interface LenisClassOwner {
  isStopped: boolean
  updateClassName: () => void
}

interface RootClassTarget {
  className: string
  classList: { add: (name: string) => void; toggle: (name: string, force?: boolean) => boolean }
}

export const quietLenisRootClass = (lenisInstance: LenisClassOwner, root: RootClassTarget) => {
  root.className = root.className.replace(LENIS_CLASS_PATTERN, ' ').replace(/\s+/g, ' ').trim()
  root.classList.add(KEPT_ROOT_CLASS)
  root.classList.toggle(STOPPED_ROOT_CLASS, lenisInstance.isStopped)
  // classList.toggle with force writes the attribute only when the state really changes.
  lenisInstance.updateClassName = () => {
    root.classList.toggle(STOPPED_ROOT_CLASS, lenisInstance.isStopped)
  }
}
