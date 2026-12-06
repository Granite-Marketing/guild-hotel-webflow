/**
 * Auto Advance
 *
 * A small timer shared by the auto-playing carousels at every width (Stephen,
 * 2 Dec, overriding the 28 Nov phones-only scope): the Offers & Packages
 * split slider, the home Meetings & Events venues, and the Image Trio Text
 * slider on phones. It calls `advance` every
 * `intervalMs` (3s, Omar 28 Nov) while running, pauses the moment a finger
 * touches the element, and after the touch ends starts a fresh full interval,
 * so a swipe or an arrow click is never cut short by a tick. With
 * `hoverElement` it also pauses while a mouse pointer is over that element
 * (desktop hover previews). It also stays idle while the
 * element is off screen, and never runs under `prefers-reduced-motion`.
 *
 * `createAutoAdvance` is browser-free (injectable timers) so it can be tested;
 * `bindAutoAdvance` wires it to an element's touch and visibility.
 */

export const AUTO_ADVANCE_MS = 3000

type TimerApi = {
  setInterval: (callback: () => void, delay: number) => unknown
  clearInterval: (handle: unknown) => void
}

export type AutoAdvance = {
  /** Allow ticking (a no-op while already running). */
  start: () => void
  /** Stop ticking until `start` is called again. */
  stop: () => void
  /** Restart the interval from now (a tick will not follow for a full interval). */
  restart: () => void
}

export const createAutoAdvance = (
  advance: () => void,
  intervalMs: number = AUTO_ADVANCE_MS,
  timers: TimerApi = globalThis as unknown as TimerApi,
): AutoAdvance => {
  let handle: unknown = null
  const stop = () => {
    if (handle === null) return
    timers.clearInterval(handle)
    handle = null
  }
  const start = () => {
    if (handle !== null) return
    handle = timers.setInterval(advance, intervalMs)
  }
  return {
    start,
    stop,
    restart: () => {
      stop()
      start()
    },
  }
}

/**
 * Runs `advance` every interval while `element` is on screen and untouched.
 * Returns a cleanup that removes every listener and stops the timer.
 */
export const bindAutoAdvance = (
  element: HTMLElement,
  advance: () => void,
  intervalMs: number = AUTO_ADVANCE_MS,
  hoverElement?: HTMLElement | null,
) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const timer = createAutoAdvance(advance, intervalMs)
  let visible = false
  let touching = false
  let hovering = false
  const sync = () => (visible && !touching && !hovering ? timer.start() : timer.stop())

  const touchStart = () => {
    touching = true
    sync()
    // A mouse press released outside the element never fires pointerup on it; the window still hears it.
    window.addEventListener('pointerup', touchEnd, { once: true })
    window.addEventListener('pointercancel', touchEnd, { once: true })
  }
  const touchEnd = () => {
    touching = false
    // A fresh interval after the finger lifts, so a swipe is never cut short.
    timer.stop()
    sync()
  }
  // Only a real mouse counts: a tap fires pointerenter on touch screens too,
  // and no pointerleave would follow until the next tap elsewhere.
  const hoverEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    hovering = true
    sync()
  }
  const hoverLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    hovering = false
    // A fresh interval after the pointer leaves.
    timer.stop()
    sync()
  }
  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    sync()
  })

  element.addEventListener('pointerdown', touchStart)
  element.addEventListener('pointerup', touchEnd)
  element.addEventListener('pointercancel', touchEnd)
  // css-impossible: hovering pauses the auto-advance timer, which is script state
  hoverElement?.addEventListener('pointerenter', hoverEnter)
  // css-impossible: leaving restarts the auto-advance timer
  hoverElement?.addEventListener('pointerleave', hoverLeave)
  observer.observe(element)

  return () => {
    observer.disconnect()
    element.removeEventListener('pointerdown', touchStart)
    element.removeEventListener('pointerup', touchEnd)
    element.removeEventListener('pointercancel', touchEnd)
    window.removeEventListener('pointerup', touchEnd)
    window.removeEventListener('pointercancel', touchEnd)
    hoverElement?.removeEventListener('pointerenter', hoverEnter)
    hoverElement?.removeEventListener('pointerleave', hoverLeave)
    timer.stop()
  }
}
