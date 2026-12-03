/**
 * Embed video: turns a CMS video link into a muted, looping, silent
 * background player. Clients paste whatever they have, so it accepts a
 * direct file (.mp4, .webm, .mov), any Dropbox link (made direct), a YouTube link (watch, youtu.be, shorts,
 * embed) or a Vimeo link (vimeo.com/123, unlisted vimeo.com/123/hash, player
 * URLs). YouTube and Vimeo play in a chrome-free iframe scaled to cover the
 * frame like object-fit: cover.
 */

type Source = { kind: 'file'; url: string } | { kind: 'youtube'; id: string } | { kind: 'vimeo'; id: string; hash?: string }

export type EmbeddedVideo = {
  element: HTMLElement
  // Rejects when a file video refuses to play (autoplay blocked, broken file); iframes always resolve.
  play: () => Promise<void>
  pause: () => void
  // Resolves once the player can show moving frames (iframes: shortly after load).
  ready: Promise<void>
}

// YouTube draws its title and spinner for a moment after load; wait it out before showing.
const IFRAME_SETTLE_MS = 900
const VIDEO_RATIO = 16 / 9

export const parseVideoUrl = (raw: string): Source | null => {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\.|^m\./, '')
  const parts = url.pathname.split('/').filter(Boolean)
  if (host === 'youtu.be' && parts[0]) return { kind: 'youtube', id: parts[0] }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = url.searchParams.get('v') ?? (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : undefined)
    return id ? { kind: 'youtube', id } : null
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const index = parts.findIndex((part) => /^\d+$/.test(part))
    if (index < 0) return null
    const hash = url.searchParams.get('h') ?? (parts[index + 1] && /^[0-9a-f]+$/i.test(parts[index + 1]) ? parts[index + 1] : undefined)
    return { kind: 'vimeo', id: parts[index], hash }
  }
  if (DROPBOX_HOSTS.includes(url.hostname)) return { kind: 'file', url: dropboxFileUrl(url) }
  return { kind: 'file', url: url.href }
}

// V1 (#428): a Dropbox share link opens a web page, not the file. The same path
// on dl.dropboxusercontent.com serves the file itself with byte ranges, so a
// plain video element plays it. rlkey is the access key and stays; dl, raw and
// st (a per-share session token) are dropped. Old /s/ links work the same way.
const DROPBOX_HOSTS = ['www.dropbox.com', 'dropbox.com', 'dl.dropbox.com', 'dl.dropboxusercontent.com']
const DROPBOX_DROPPED_PARAMS = ['dl', 'raw', 'st']

const dropboxFileUrl = (url: URL) => {
  const direct = new URL(url.href)
  direct.hostname = 'dl.dropboxusercontent.com'
  DROPBOX_DROPPED_PARAMS.forEach((name) => direct.searchParams.delete(name))
  return direct.href
}

const iframeSrc = (source: Exclude<Source, { kind: 'file' }>) =>
  source.kind === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${source.id}&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&enablejsapi=1`
    : `https://player.vimeo.com/video/${source.id}?background=1&autoplay=1&muted=1&loop=1&dnt=1${source.hash ? `&h=${source.hash}` : ''}`

// Iframes cannot use object-fit, so size the 16:9 player to cover its frame and centre it.
const coverFrame = (iframe: HTMLIFrameElement, frame: HTMLElement) => {
  const fit = () => {
    const { width, height } = frame.getBoundingClientRect()
    const wide = width / height > VIDEO_RATIO
    Object.assign(iframe.style, {
      width: `${wide ? width : height * VIDEO_RATIO}px`,
      height: `${wide ? width / VIDEO_RATIO : height}px`,
    })
  }
  new ResizeObserver(fit).observe(frame)
  fit()
}

export const embedVideo = (raw: string, frame: HTMLElement): EmbeddedVideo | null => {
  const source = parseVideoUrl(raw)
  if (!source) return null

  if (source.kind === 'file') {
    const video = document.createElement('video')
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none' })
    video.src = source.url
    const ready = new Promise<void>((resolve) => video.addEventListener('playing', () => resolve(), { once: true }))
    return { element: video, play: () => video.play(), pause: () => video.pause(), ready }
  }

  const iframe = document.createElement('iframe')
  iframe.src = iframeSrc(source)
  iframe.allow = 'autoplay; fullscreen; picture-in-picture'
  iframe.tabIndex = -1
  iframe.title = ''
  // Players off screen (gallery tiles, lower sections) wait until the page scrolls near them.
  iframe.loading = 'lazy'
  Object.assign(iframe.style, {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    border: '0',
    pointerEvents: 'none',
  })
  coverFrame(iframe, frame)
  const post = (message: object) =>
    iframe.contentWindow?.postMessage(JSON.stringify(message), source.kind === 'youtube' ? 'https://www.youtube-nocookie.com' : 'https://player.vimeo.com')
  const command = (action: 'play' | 'pause') =>
    source.kind === 'youtube' ? post({ event: 'command', func: `${action}Video`, args: '' }) : post({ method: action })
  const ready = new Promise<void>((resolve) =>
    iframe.addEventListener('load', () => window.setTimeout(resolve, IFRAME_SETTLE_MS), { once: true }),
  )
  return {
    element: iframe,
    play: () => {
      command('play')
      return Promise.resolve()
    },
    pause: () => command('pause'),
    ready,
  }
}

/**
 * The frame's video link. `data-video-src` (D7: art and gallery items, bound to
 * the Dropbox video field) is read exactly like `data-video-link`.
 */
export const frameVideoUrl = (frame: { dataset: DOMStringMap }) =>
  (frame.dataset.videoLink?.trim() || frame.dataset.videoSrc?.trim()) ?? ''

/**
 * The frame's optional video poster (the video's first frame); empty when unset. Read from
 * `data-video-poster="{url}"` on the frame, or from a hidden `<img data-video-poster>` inside it:
 * Webflow cannot bind a CMS image field or image prop to an attribute, so the Designer binds the
 * "Video poster" field to that hidden image instead (same pattern as the night image).
 */
export const frameVideoPoster = (frame: Pick<HTMLElement, 'dataset' | 'querySelector'>) =>
  frame.dataset.videoPoster?.trim() || frame.querySelector('img[data-video-poster]')?.getAttribute('src')?.trim() || ''

const VIDEO_WIDTH = 1280
const VIDEO_HEIGHT = 720

const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

/**
 * D7: a photo whose frame carries `data-video-src` opens its video in the
 * lightbox. Webflow's lightbox only embeds YouTube and Vimeo by itself, but a
 * `video` item takes ready-made embed html, so a Dropbox (or plain file) link
 * becomes a muted, looping, playing `<video>`. Anything else stays a photo.
 * The video's poster is the frame's video poster when set, else the photo.
 */
export const lightboxItem = (imageUrl: string, videoLink: string, posterUrl = '') => {
  const source = videoLink ? parseVideoUrl(videoLink) : null
  if (source?.kind !== 'file') return { type: 'image', url: imageUrl }
  const html = `<video src="${escapeAttribute(source.url)}" poster="${escapeAttribute(posterUrl || imageUrl)}" autoplay muted loop playsinline controls style="width:100%;height:100%"></video>`
  return { type: 'video', url: source.url, html, width: VIDEO_WIDTH, height: VIDEO_HEIGHT }
}
