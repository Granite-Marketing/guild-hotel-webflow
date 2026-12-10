/**
 * Day Night Picker (Stephen, 10 Dec 2026)
 *
 * The floating sun and moon pill on phones and tablets (the "Day Night Picker"
 * component, inside Site Nav so every page has it). dayNight.ts owns the mode;
 * this only keeps the pill clear of whatever else is at the bottom of the screen:
 *   - a bottom menu or a docked button: the pill sits just above it, and above
 *     the slide's own buttons when those sit right over the menu;
 *   - an open bottom menu, the gallery and arts boards, the booking CTA and the
 *     footer: the pill is hidden;
 *   - the History images coming together: hidden until the photo fills the
 *     screen and shows its caption (historyStickyYear owns that moment);
 *   - the top of the page: hidden until a short scroll, because the hero's copy
 *     and button sit where the pill docks (same rule as the dining button).
 * Pop-ups and the open nav menu cover it by stacking order. Not wired at 992px
 * and wider, where the nav bar holds the picker (CSS hides the pill).
 *
 * DOM contract: `[data-day-night-picker]` on the pill. Runs after tabDropdown,
 * galleryCanvas and stickyCta.
 */

import { END_SELECTOR } from '$utils/stickyCta'

const BAR_SELECTOR = '.tab-pills-intro_tabs, .venue-card-fullbleed_tabs'
const OBSTACLE_SELECTOR = `${BAR_SELECTOR}, [data-sticky-cta-docked], .section_venue-card-fullbleed .button`
const HIDE_SELECTOR = `[data-gallery-canvas], ${END_SELECTOR}`
const COLLAPSE_SELECTOR = '[data-history-collapse]'
const GAP = 12
/** Same short scroll as the dining hero button (index.ts, Stephen 17 Nov). */
const SHOW_AFTER = 120
/** Keeps reading positions this long after the last input, so fades, pins and menu animations settle (ms). */
const TAIL_MS = 1200
const WAKE_EVENTS = ['scroll', 'resize', 'touchmove', 'click', 'keydown', 'load'] as const

const isShown = (element: HTMLElement) => {
  const style = getComputedStyle(element)
  return style.visibility !== 'hidden' && Number(style.opacity) > 0 && element.offsetHeight > 0
}

/** The History section hides the pill only until its caption shows, which is when the photo fills the screen. */
const isCollapseDone = (section: HTMLElement) => {
  const caption = section.querySelector<HTMLElement>('[data-history-collapse-caption]')
  return !!caption && isShown(caption)
}

export const dayNightPicker = () => {
  const picker = document.querySelector<HTMLElement>('[data-day-night-picker]')
  if (!picker) return

  gsap.matchMedia().add('(max-width: 991px)', () => {
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.25
    let lift = 0
    let hidden = window.scrollY < SHOW_AFTER
    let awakeUntil = 0
    let running = false
    if (hidden) gsap.set(picker, { autoAlpha: 0 })

    const place = () => {
      // The pill's own resting box, read without the current lift.
      const box = picker.getBoundingClientRect()
      const offset = Number(gsap.getProperty(picker, 'y'))
      const home = { left: box.left, right: box.right, top: box.top - offset, bottom: box.bottom - offset }

      const obstacles = Array.from(document.querySelectorAll<HTMLElement>(OBSTACLE_SELECTOR))
        .filter((element) => !picker.contains(element) && isShown(element))
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.right > home.left && rect.left < home.right)
        .sort((first, second) => second.bottom - first.bottom)

      // Lowest first: each one still in the way pushes the pill above itself.
      let nextLift = 0
      obstacles.forEach((rect) => {
        if (rect.bottom > home.top - nextLift - GAP && rect.top < home.bottom - nextLift + GAP) {
          nextLift = Math.round(home.bottom - rect.top + GAP)
        }
      })

      const nextHidden =
        window.scrollY < SHOW_AFTER ||
        !!document.querySelector(':is(.tab-pills-intro_tabs, .venue-card-fullbleed_tabs).is-open') ||
        Array.from(document.querySelectorAll<HTMLElement>(`${HIDE_SELECTOR}, ${COLLAPSE_SELECTOR}`)).some((element) => {
          if (element.matches(COLLAPSE_SELECTOR) && isCollapseDone(element)) return false
          const rect = element.getBoundingClientRect()
          return rect.height > 0 && rect.top < home.bottom && rect.bottom > home.top
        })

      if (nextLift !== lift) {
        lift = nextLift
        gsap.to(picker, { y: -lift, duration, ease: 'power2.out', overwrite: 'auto' })
      }
      if (nextHidden !== hidden) {
        hidden = nextHidden
        gsap.to(picker, { autoAlpha: hidden ? 0 : 1, duration, overwrite: 'auto' })
      }
    }

    const tick = () => {
      place()
      if (performance.now() < awakeUntil) return
      gsap.ticker.remove(tick)
      running = false
    }
    const wake = () => {
      awakeUntil = performance.now() + TAIL_MS
      if (running) return
      running = true
      gsap.ticker.add(tick)
    }

    WAKE_EVENTS.forEach((name) => window.addEventListener(name, wake, { passive: true }))
    wake()

    return () => {
      WAKE_EVENTS.forEach((name) => window.removeEventListener(name, wake))
      gsap.ticker.remove(tick)
      gsap.set(picker, { clearProps: 'transform,opacity,visibility' })
    }
  })
}
