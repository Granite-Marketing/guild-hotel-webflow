/**
 * Media Video (Y1, Y2, Y3; generalises the F106 Dinings section video)
 *
 * Any media frame can show a video instead of its image. The frame carries
 * `data-video-link="{url}"`, bound to a CMS link field or a component text
 * prop (so it works inside components, Collection List items and on plain
 * elements, the hero frame included). When the link is set, a muted, looping,
 * playsinline video covers the frame with the image's own object-fit and
 * object-position; the image stays underneath as poster and fallback and is
 * never moved or replaced (heroImageScale keeps animating it).
 *
 * Optional `data-video-poster="{image url}"` (the CMS "Video poster" field,
 * the video's first frame, filled by `pnpm video-posters`) is the `<video>`
 * poster instead of the photo. The photo itself is never replaced.
 *
 * Hero frames load at once and dissolve the video in when it plays.
 * With a poster (3 Dec): CSS shows the poster from the first paint and hides
 * the photo (reveal-prehide.css), so there is never a grey frame or a photo;
 * the video dissolves in over the poster whenever it can play, with no time
 * limit, and a refused autoplay (Low Power Mode) or a broken file simply
 * leaves the poster. The nav and heading do not wait for it.
 * Without a poster (D6): the photo stays hidden on the live site while the
 * video loads; a refused autoplay, a broken file or a video still not playing
 * after HERO_VIDEO_GIVE_UP_MS brings the photo back. Every other frame (gallery and art tiles, panels) loads and
 * plays only near the viewport and pauses when it leaves; until then its
 * poster (or photo) shows.
 *
 * The Site Nav menu frame ("Menu Video Link", 24 Dec) is left paused here; navToggle plays it while the menu is open.
 *
 * An empty or blank link changes nothing. Reduced motion keeps the image.
 * `data-video-src` is an alias (D7, art and gallery items). Links: file (.mp4, .webm, .mov), Dropbox, YouTube, Vimeo (see embedVideo.ts).
 * Inside a hexagon scroll mask panel, scrollEnlargeSnap scales the whole frame
 * (image and video together) when `hasVideoLink(frame)` is true (#428).
 *
 * In the default carousel (HC1) a slide's file video is laid and played by
 * carouselVideo.ts instead; it runs first, and a frame that already holds a
 * video is skipped here.
 *
 * Legacy markup (Dinings): a hidden `[data-section-video="{url}"]` marker
 * sits just before the section; its first image's parent is the frame.
 */

import { embedVideo, frameVideoPoster, frameVideoUrl, parseVideoUrl, type EmbeddedVideo } from '$utils/embedVideo'
import {
  FRAME as HERO_FRAME_SELECTOR,
  HERO_IMAGE_FADE_DURATION,
  HERO_VIDEO_ATTRIBUTE,
  HERO_VIDEO_SHOWN_EVENT,
} from '$utils/heroImageScale'

export const FRAME_SELECTOR = '[data-video-link], [data-video-src]'
const LEGACY_MARKER_SELECTOR = '[data-section-video]'

/** If the video cannot play within this time, the photo comes back instead of an empty frame (decision 5, 3 Dec). */
export const HERO_VIDEO_GIVE_UP_MS = 3000
/** Non-hero players start loading this far outside the viewport (decision 6, 3 Dec). */
export const NEAR_VIEWPORT_MARGIN = '50% 0px'

const fadeIn = (video: HTMLElement) => {
  video.style.opacity = ''
  video.animate([{ opacity: 0 }, { opacity: 1 }], { duration: HERO_IMAGE_FADE_DURATION * 1000, easing: 'ease-out' })
}

/**
 * D6: on a hero frame the photo stays hidden on the live site (the CSS rule keyed on HERO_VIDEO_ATTRIBUTE;
 * the Designer never runs this code, so it keeps showing the photo) and the video dissolves in once it can play.
 */
export const dissolveHeroVideo = (frame: HTMLElement, video: HTMLElement, player: EmbeddedVideo) => {
  frame.setAttribute(HERO_VIDEO_ATTRIBUTE, '')
  video.style.opacity = '0'
  let settled = false
  const finish = (played: boolean) => {
    if (settled) return
    settled = true
    if (played) fadeIn(video)
    else {
      // Never played (blocked, offline): show the photo again rather than an empty frame.
      video.remove()
      frame.removeAttribute(HERO_VIDEO_ATTRIBUTE)
    }
    frame.dispatchEvent(new CustomEvent(HERO_VIDEO_SHOWN_EVENT))
  }
  void player.ready.then(() => finish(true))
  player.play().catch(() => finish(false))
  video.addEventListener('error', () => finish(false), { once: true })
  window.setTimeout(() => finish(false), HERO_VIDEO_GIVE_UP_MS)
}

/** A poster hero: the poster (shown by CSS) stays until the video plays, however long that takes. */
export const playOverPoster = (video: HTMLElement, player: EmbeddedVideo) => {
  video.style.opacity = '0'
  const giveUp = () => video.remove()
  void player.ready.then(() => video.isConnected && fadeIn(video))
  player.play().catch(giveUp)
  video.addEventListener('error', giveUp, { once: true })
}

/** Decision 6: load and play only near the viewport, pause off screen. */
const playNearViewport = (frame: HTMLElement, player: EmbeddedVideo) => {
  new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return player.pause()
      if (player.element instanceof HTMLVideoElement) player.element.preload = 'auto'
      player.play().catch(() => {})
    },
    { rootMargin: NEAR_VIEWPORT_MARGIN },
  ).observe(frame)
}

/** Lays the video over the frame without starting it; who plays it is the caller's choice (carouselVideo.ts). */
export const coverFrame = (frame: HTMLElement, image: HTMLImageElement, url: string) => {
  const player = embedVideo(url, frame)
  if (!player) return null
  if (getComputedStyle(frame).position === 'static') frame.style.position = 'relative'
  frame.style.overflow = 'hidden'

  const video = player.element
  if (video instanceof HTMLVideoElement) {
    const imageStyle = getComputedStyle(image)
    // Only the hero loads at once; other players keep embedVideo's preload none until they come near.
    if (frame.matches(HERO_FRAME_SELECTOR)) {
      video.autoplay = true
      video.preload = 'auto'
    }
    video.poster = frameVideoPoster(frame) || image.currentSrc || image.src
    Object.assign(video.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      objectFit: imageStyle.objectFit === 'fill' ? 'cover' : imageStyle.objectFit,
      objectPosition: imageStyle.objectPosition,
    })
  }
  video.setAttribute('aria-hidden', 'true')
  frame.append(video)
  return player
}

/** The menu is a fixed overlay hidden by visibility, so it always "intersects"; navToggle plays its video on open instead. */
export const MENU_SELECTOR = '[data-nav="menu"]'

const showVideo = (frame: HTMLElement, image: HTMLImageElement, url: string) => {
  const player = coverFrame(frame, image, url)
  if (!player) return
  if (frame.closest(MENU_SELECTOR)) return
  if (!frame.matches(HERO_FRAME_SELECTOR)) playNearViewport(frame, player)
  else if (frameVideoPoster(frame)) playOverPoster(player.element, player)
  else dissolveHeroVideo(frame, player.element, player)
}

/** True when this frame will show a video: its link is set and playable. */
export const hasVideoLink = (frame: HTMLElement) => {
  const url = frameVideoUrl(frame)
  return Boolean(url && parseVideoUrl(url))
}

export const mediaVideo = () => {
  const frames = document.querySelectorAll<HTMLElement>(FRAME_SELECTOR)
  const markers = document.querySelectorAll<HTMLElement>(LEGACY_MARKER_SELECTOR)
  if (!frames.length && !markers.length) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  frames.forEach((frame) => {
    const url = frameVideoUrl(frame)
    const image = frame.querySelector<HTMLImageElement>('img')
    if (!url || !image || frame.querySelector('video, iframe')) return
    showVideo(frame, image, url)
  })

  markers.forEach((marker) => {
    const url = marker.dataset.sectionVideo?.trim()
    const image = marker.nextElementSibling?.querySelector<HTMLImageElement>('img')
    const frame = image?.parentElement
    if (!url || !image || !frame || frame.querySelector('video, iframe')) return
    showVideo(frame, image, url)
  })
}
