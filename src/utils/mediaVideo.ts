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
 * An empty or blank link changes nothing. Reduced motion keeps the image.
 * `data-video-src` is an alias (D7, art and gallery items). Links: file (.mp4, .webm, .mov), Dropbox, YouTube, Vimeo (see embedVideo.ts).
 * Inside a hexagon scroll mask panel, scrollEnlargeSnap scales the whole frame
 * (image and video together) when `hasVideoLink(frame)` is true (#428).
 *
 * Legacy markup (Dinings): a hidden `[data-section-video="{url}"]` marker
 * sits just before the section; its first image's parent is the frame.
 */

import { embedVideo, frameVideoUrl, parseVideoUrl } from '$utils/embedVideo'
import {
  HERO_IMAGE_FADE_DURATION,
  HERO_VIDEO_ATTRIBUTE,
  HERO_VIDEO_SHOWN_EVENT,
} from '$utils/heroImageScale'

export const FRAME_SELECTOR = '[data-video-link], [data-video-src]'
const LEGACY_MARKER_SELECTOR = '[data-section-video]'

const HERO_FRAME_SELECTOR = '.hero-fullbleed-centered_figure'
/** If the video cannot play within this time, the photo comes back instead of an empty frame. */
const HERO_VIDEO_GIVE_UP_MS = 6000

/**
 * D6: on a hero frame the photo stays hidden on the live site (the CSS rule keyed on HERO_VIDEO_ATTRIBUTE;
 * the Designer never runs this code, so it keeps showing the photo) and the video dissolves in once it can play.
 */
const dissolveHeroVideo = (frame: HTMLElement, video: HTMLElement, ready: Promise<void>) => {
  frame.setAttribute(HERO_VIDEO_ATTRIBUTE, '')
  video.style.opacity = '0'
  let settled = false
  const finish = (played: boolean) => {
    if (settled) return
    settled = true
    if (played) {
      video.style.opacity = ''
      video.animate([{ opacity: 0 }, { opacity: 1 }], { duration: HERO_IMAGE_FADE_DURATION * 1000, easing: 'ease-out' })
    } else {
      // Never played (blocked, offline): show the photo again rather than an empty frame.
      video.remove()
      frame.removeAttribute(HERO_VIDEO_ATTRIBUTE)
    }
    frame.dispatchEvent(new CustomEvent(HERO_VIDEO_SHOWN_EVENT))
  }
  void ready.then(() => finish(true))
  window.setTimeout(() => finish(false), HERO_VIDEO_GIVE_UP_MS)
}

const coverFrame = (frame: HTMLElement, image: HTMLImageElement, url: string) => {
  const player = embedVideo(url, frame)
  if (!player) return
  if (getComputedStyle(frame).position === 'static') frame.style.position = 'relative'
  frame.style.overflow = 'hidden'

  const video = player.element
  if (video instanceof HTMLVideoElement) {
    const imageStyle = getComputedStyle(image)
    video.autoplay = true
    video.preload = 'auto'
    video.poster = image.currentSrc || image.src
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
  if (frame.matches(HERO_FRAME_SELECTOR)) dissolveHeroVideo(frame, video, player.ready)
  player.play()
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
    coverFrame(frame, image, url)
  })

  markers.forEach((marker) => {
    const url = marker.dataset.sectionVideo?.trim()
    const image = marker.nextElementSibling?.querySelector<HTMLImageElement>('img')
    const frame = image?.parentElement
    if (!url || !image || !frame || frame.querySelector('video, iframe')) return
    coverFrame(frame, image, url)
  })
}
