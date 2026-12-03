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

export const FRAME = '.hero-fullbleed-centered_figure'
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

/**
 * D6 video heroes. mediaVideo marks a hero frame with `data-video-hero` when its video will play;
 * the live-only CSS rule then hides the photo (the Designer never runs code, so it keeps showing it).
 * mediaVideo dispatches HERO_VIDEO_SHOWN_EVENT on the frame when the video starts to dissolve in
 * (or when it gave up and the photo is back); the nav and the hero copy follow that (afterHeroVideo),
 * and no later than HERO_VIDEO_NAV_WAIT, so neither can stay hidden.
 */
export const HERO_VIDEO_ATTRIBUTE = 'data-video-hero'
export const HERO_VIDEO_SHOWN_EVENT = 'hero-video-shown'
export const HERO_VIDEO_NAV_WAIT = 1.5

/** Runs `then` once the video hero has shown (or given up), at the latest after HERO_VIDEO_NAV_WAIT; at once without a video hero. */
export const afterHeroVideo = (
  then: () => void,
  frame = document.querySelector<HTMLElement>(`${FRAME}[${HERO_VIDEO_ATTRIBUTE}]`),
) => {
  if (!frame) return then()
  let done = false
  const run = () => {
    if (done) return
    done = true
    then()
  }
  frame.addEventListener(HERO_VIDEO_SHOWN_EVENT, run, { once: true })
  window.setTimeout(run, HERO_VIDEO_NAV_WAIT * 1000)
}

const fadeNavIn = (nav: HTMLElement, delaySeconds: number) =>
  nav.animate([{ opacity: 0 }, { opacity: 1 }], {
    delay: delaySeconds * 1000,
    duration: HERO_NAV_DURATION * 1000,
    easing: 'ease-out',
    fill: 'backwards',
  })

export const heroImageScale = () => {
  const frames = document.querySelectorAll<HTMLElement>(FRAME)
  if (!frames.length) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  let videoFrame: HTMLElement | null = null
  frames.forEach((frame) => {
    const image = frame.querySelector<HTMLElement>(IMAGE)
    if (!image) return
    frame.style.overflow = 'hidden'
    if (frame.hasAttribute(HERO_VIDEO_ATTRIBUTE)) {
      // D6: photo and video zoom together (same centre, same curve); the video's own dissolve is in mediaVideo.
      videoFrame = frame
      frame.querySelectorAll<HTMLElement>('img, video, iframe').forEach((media) => {
        // A YouTube or Vimeo player is centred with a translate; keep it through the zoom.
        const centre = media instanceof HTMLIFrameElement ? 'translate(-50%, -50%) ' : ''
        media.animate([{ transform: `${centre}scale(${HERO_IMAGE_START_SCALE})` }, { transform: centre ? 'translate(-50%, -50%)' : 'none' }], {
          duration: HERO_IMAGE_DURATION * 1000,
          easing: POWER2_OUT,
        })
      })
      return
    }
    // A1 (Stephen 19 Nov: jittery during load): a Web Animation of transform runs on the
    // compositor, so page-load work on the main thread cannot drop its frames as a GSAP tween's.
    image.animate([{ transform: `scale(${HERO_IMAGE_START_SCALE})` }, { transform: 'none' }], {
      duration: HERO_IMAGE_DURATION * 1000,
      easing: POWER2_OUT,
    })
    image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: HERO_IMAGE_FADE_DURATION * 1000, easing: 'ease-out' })
  })

  const nav = document.querySelector<HTMLElement>(NAV)
  if (!nav) return
  if (!videoFrame) {
    // The nav waits behind the photo; `backwards` fill holds it hidden through the delay, then nothing is left on it.
    fadeNavIn(nav, HERO_NAV_DELAY)
    return
  }
  // D6: the nav waits for the video to start dissolving in (or the wait runs out), then follows it as usual.
  nav.style.opacity = '0'
  afterHeroVideo(() => {
    nav.style.opacity = ''
    fadeNavIn(nav, HERO_NAV_DELAY)
  }, videoFrame as HTMLElement)
}
