/**
 * Auto Advance
 *
 * A small timer shared by the phone carousels (home Meetings & Events venues,
 * the Image Trio Text slider on home and /dining/*): it calls `advance` every
 * `intervalMs` (3s, Omar 28 Nov) while running, pauses the moment a finger
 * touches the element, and after the touch ends starts a fresh full interval,
 * so a swipe is never cut short by a tick. It also stays idle while the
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
) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const timer = createAutoAdvance(advance, intervalMs)
  let visible = false
  let touching = false
  const sync = () => (visible && !touching ? timer.start() : timer.stop())

  const touchStart = () => {
    touching = true
    sync()
  }
  const touchEnd = () => {
    touching = false
    // A fresh interval after the finger lifts, so a swipe is never cut short.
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
  observer.observe(element)

  return () => {
    observer.disconnect()
    element.removeEventListener('pointerdown', touchStart)
    element.removeEventListener('pointerup', touchEnd)
    element.removeEventListener('pointercancel', touchEnd)
    timer.stop()
  }
}
