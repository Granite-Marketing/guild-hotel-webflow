/**
 * Hero Image Scale (M23) and hero load order (N33)
 *
 * On load the hero plays in a fixed order: the full-bleed hero photo dissolves
 * in (opacity) while it settles from a slight zoom to its normal size, then
 * the nav fades in, then the hero heading and text reveal (scrollReveal
 * text-mask on `.hero-fullbleed-centered_component`, started at
 * HERO_TEXT_DELAY). The photo, the nav and the copy are all hidden before the
 * bundle runs (docs/reference/site-head/reveal-prehide.css), so nothing shows
 * early and then jumps. Pages without a hero photo leave the nav alone.
 *
 * DOM contract (Hero Fullbleed Centered component, every page that uses it):
 *   <figure class="hero-fullbleed-centered_figure">   the frame
 *     <img> or <video>                                  the photo (u-image)
 *
 * The frame gets `overflow: hidden` from code, so the zoomed photo never
 * leaves it. Reduced motion leaves the photo still. The zoom is a Web
 * Animation (no fill), so nothing is left on the photo when it ends and CSS
 * hover zooms and later layout are not affected.
 */

const FRAME = '.hero-fullbleed-centered_figure'
const NAV = '[data-nav="header"]'
// The photo carries the shared u-image class, not a family class.
const IMAGE = 'img, video'

/** Keep in sync with the pre-load zoom in docs/reference/site-head/reveal-prehide.css. */
export const HERO_IMAGE_START_SCALE = 1.12
export const HERO_IMAGE_DURATION = 1.8
/** GSAP's power2.out as a CSS easing. */
const POWER2_OUT = 'cubic-bezier(0.215, 0.61, 0.355, 1)'

/** Load order, in seconds from the moment the bundle runs: photo dissolve, then nav, then hero copy. */
export const HERO_IMAGE_FADE_DURATION = 0.9
export const HERO_NAV_DELAY = 0.7
export const HERO_NAV_DURATION = 0.5
/** Used by scrollReveal as the hero text start delay; later than the nav fade has begun. */
export const HERO_TEXT_DELAY = 1.1

export const heroImageScale = () => {
  const frames = document.querySelectorAll<HTMLElement>(FRAME)
  if (!frames.length) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  frames.forEach((frame) => {
    const image = frame.querySelector<HTMLElement>(IMAGE)
    if (!image) return
    frame.style.overflow = 'hidden'
    // A1 (Stephen 19 Nov: jittery during load): a Web Animation of transform runs on the
    // compositor, so page-load work on the main thread cannot drop its frames as a GSAP tween's.
    image.animate([{ transform: `scale(${HERO_IMAGE_START_SCALE})` }, { transform: 'none' }], {
      duration: HERO_IMAGE_DURATION * 1000,
      easing: POWER2_OUT,
    })
    image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: HERO_IMAGE_FADE_DURATION * 1000, easing: 'ease-out' })
  })

  // The nav waits behind the photo; `backwards` fill holds it hidden through the delay, then nothing is left on it.
  document.querySelector<HTMLElement>(NAV)?.animate([{ opacity: 0 }, { opacity: 1 }], {
    delay: HERO_NAV_DELAY * 1000,
    duration: HERO_NAV_DURATION * 1000,
    easing: 'ease-out',
    fill: 'backwards',
  })
}
