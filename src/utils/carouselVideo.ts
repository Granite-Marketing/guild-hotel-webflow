/**
 * Carousel Video (HC1)
 *
 * The default carousel (`swiperSliders`) waits for a slide's video to play once
 * before it moves on. A slide takes a video the way any frame does, through
 * `data-video-link` (see mediaVideo.ts), on the slide itself or inside it.
 *
 * - File and Dropbox links: the video starts from its beginning each time its
 *   slide becomes the current one, and its end moves the carousel on.
 * - Image slides stay CAROUSEL_STILL_MS (3 seconds).
 * - YouTube and Vimeo slides also stay 3 seconds: their players give no end
 *   signal. mediaVideo plays them, as everywhere else.
 * - A video that cannot play (broken link, refused autoplay) is hidden, so the
 *   slide shows its image and moves on after 3 seconds. One that makes no
 *   progress for CAROUSEL_STALL_MS moves on too. The limit counts from the last
 *   progress, so a long video that keeps playing is never cut off.
 * - Off screen or in a hidden tab the video and the timer pause; both carry on
 *   when the carousel is back. A finger or mouse button held down pauses the timer.
 *
 * A carousel without a file video, and any carousel under reduced motion, keeps
 * Swiper's own autoplay and never gets here.
 *
 * These videos have one owner, this module: `swiperSliders` must run before
 * `mediaVideo` (src/index.ts), which skips a frame that already holds a video.
 */

import { frameVideoUrl, parseVideoUrl } from '$utils/embedVideo'
import { coverFrame, FRAME_SELECTOR, NEAR_VIEWPORT_MARGIN } from '$utils/mediaVideo'

export const CAROUSEL_STILL_MS = 3000
/** A healthy video still loading or buffering gets longer than a picture, but never for ever. */
export const CAROUSEL_STALL_MS = 6000

/** Only when it has moved: seeking a half-loaded video to the 0 it is already at makes it wait for more data. */
const rewind = (video: HTMLVideoElement) => {
  if (video.currentTime) video.currentTime = 0
}

/** Lays a video over every slide frame with a file or Dropbox link; an empty map means nothing to wait for. */
export const layCarouselVideos = (container: HTMLElement) => {
  const videos = new Map<HTMLElement, HTMLVideoElement>()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return videos
  container.querySelectorAll<HTMLElement>('.swiper-slide').forEach((slide) => {
    const frames = [slide, ...slide.querySelectorAll<HTMLElement>(FRAME_SELECTOR)]
    const frame = frames.find((element) => parseVideoUrl(frameVideoUrl(element))?.kind === 'file')
    const image = frame?.querySelector<HTMLImageElement>('img')
    if (!frame || !image || frame.querySelector('video, iframe')) return
    const video = coverFrame(frame, image, frameVideoUrl(frame))?.element
    if (!(video instanceof HTMLVideoElement)) return
    video.loop = false
    videos.set(slide, video)
  })
  return videos
}

/** Moves the carousel on: at a video's end, or when nothing on the slide has moved for a while. */
export const runCarousel = (
  swiper: SwiperInstance,
  container: HTMLElement,
  videos: Map<HTMLElement, HTMLVideoElement>,
) => {
  let slide: HTMLElement | undefined
  let video: HTMLVideoElement | undefined
  let failed = false
  let lastTime = 0
  let onScreen = false
  let pressed = false
  let timer = 0

  const running = () => onScreen && !document.hidden
  // Without loop (two slides) the last one goes back to the first, as Swiper's autoplay does.
  const advance = () => (swiper.isEnd && !swiper.params.loop ? swiper.slideTo(0) : swiper.slideNext())

  /** Counts from now; every sign of progress calls it again. */
  const hold = () => {
    window.clearTimeout(timer)
    if (!running() || pressed) return
    const waiting = video && !failed && !video.error && !video.ended
    timer = window.setTimeout(advance, waiting ? CAROUSEL_STALL_MS : CAROUSEL_STILL_MS)
  }

  const fail = (broken: HTMLVideoElement) => {
    broken.style.visibility = 'hidden'
    if (broken !== video) return
    failed = true
    hold()
  }

  const play = () => {
    const playing = video
    playing?.play().catch((error: DOMException) => {
      // AbortError is only an interruption (our own pause while it was still loading), not a refusal.
      if (error.name !== 'AbortError') fail(playing)
    })
  }

  const sync = () => {
    if (!running()) video?.pause()
    else if (!video?.ended) play()
    hold()
  }

  const showSlide = () => {
    const next = swiper.slides[swiper.activeIndex]
    if (next === slide) return
    video?.pause()
    slide = next
    video = videos.get(next)
    failed = false
    lastTime = 0
    if (video) rewind(video)
    sync()
  }

  videos.forEach((element) => {
    element.addEventListener('playing', () => (element.style.visibility = ''))
    element.addEventListener('error', () => fail(element))
    element.addEventListener('timeupdate', () => {
      if (element !== video || element.currentTime === lastTime) return
      lastTime = element.currentTime
      hold()
    })
    element.addEventListener('ended', () => {
      if (element === video && running() && !pressed) advance()
    })
  })

  swiper.on('slideChange', showSlide)
  swiper.on('transitionEnd', () => {
    // Rewound out of sight, so a slide never comes in on its last frame.
    videos.forEach((element) => {
      if (element !== video) rewind(element)
    })
    hold()
  })

  const release = () => {
    pressed = false
    hold()
  }
  container.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    pressed = true
    hold()
    window.addEventListener('pointerup', release, { once: true })
    window.addEventListener('pointercancel', release, { once: true })
    // The menu a ctrl-click opens can swallow the release. A long press also opens it, with the finger still down.
    if (event.pointerType === 'mouse') window.addEventListener('contextmenu', release, { once: true })
  })
  document.addEventListener('visibilitychange', sync)

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  }).observe(container)
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      videos.forEach((element) => (element.preload = 'auto'))
    },
    { rootMargin: NEAR_VIEWPORT_MARGIN },
  ).observe(container)

  // Swiper sets "polite" when its own autoplay is off; a carousel that moves by itself must not announce every slide.
  container.querySelector('.swiper-wrapper')?.setAttribute('aria-live', 'off')
  showSlide()
}
