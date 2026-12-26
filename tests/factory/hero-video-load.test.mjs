import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { heroImageScale, HERO_VIDEO_ATTRIBUTE, HERO_VIDEO_SHOWN_EVENT } from '../../src/utils/heroImageScale.ts'

// D6: a hero whose video will play hides the photo on the live site only, and zooms photo and video together.

test('the photo is hidden by a live-only rule keyed on the video attribute', () => {
  // MUTATION: deleting the data-video-hero rule from reveal-prehide.css, or dropping its opacity: 0, turns this red.
  const css = readFileSync(new URL('../../docs/reference/site-head/reveal-prehide.css', import.meta.url), 'utf8')
  assert.match(css, /html\.w-mod-js \.hero-fullbleed-centered_figure\[data-video-hero\] img \{ opacity: 0; \}/)
  assert.equal(HERO_VIDEO_ATTRIBUTE, 'data-video-hero')
})

const makeMedia = (tag, log) => ({
  tag,
  style: {},
  animate: (keyframes) => {
    log.push({ tag, keyframes })
    return {}
  },
})

const runHero = ({ videoHero }) => {
  const log = []
  const listeners = {}
  const photo = makeMedia('img', log)
  const video = makeMedia('video', log)
  const frame = {
    style: {},
    hasAttribute: (name) => videoHero && name === HERO_VIDEO_ATTRIBUTE,
    querySelector: () => photo,
    querySelectorAll: () => [photo, video],
    addEventListener: (name, handler) => {
      listeners[name] = handler
    },
  }
  const nav = { style: {}, animate: (keyframes) => log.push({ tag: 'nav', keyframes }) }
  globalThis.window = { matchMedia: () => ({ matches: false }), setTimeout: () => 0 }
  globalThis.HTMLIFrameElement = class {}
  globalThis.document = { querySelectorAll: () => [frame], querySelector: () => nav }
  heroImageScale()
  return { log, listeners, nav }
}

test('a video hero zooms photo and video together and never dissolves the photo', () => {
  // MUTATION: removing the data-video-hero branch in heroImageScale makes the photo animate its own opacity again, and this goes red.
  const { log } = runHero({ videoHero: true })
  const zooms = log.filter((entry) => entry.keyframes[0].transform)
  assert.deepEqual(zooms.map((entry) => entry.tag), ['img', 'video'])
  assert.equal(zooms[0].keyframes[0].transform, zooms[1].keyframes[0].transform)
  const photoDissolves = log.filter((entry) => entry.tag === 'img' && 'opacity' in entry.keyframes[0])
  assert.equal(photoDissolves.length, 0)
})

test('on a video hero the nav is held until the video event, then fades in', () => {
  // MUTATION: starting the nav fade straight away for video heroes turns this red.
  const { log, listeners, nav } = runHero({ videoHero: true })
  assert.equal(nav.style.opacity, '0')
  assert.equal(log.filter((entry) => entry.tag === 'nav').length, 0)
  listeners[HERO_VIDEO_SHOWN_EVENT]()
  assert.equal(nav.style.opacity, '')
  assert.equal(log.filter((entry) => entry.tag === 'nav').length, 1)
})

test('a photo hero is unchanged: the photo zooms and dissolves, the nav fades on its timer', () => {
  const { log, listeners } = runHero({ videoHero: false })
  assert.equal(log.filter((entry) => entry.tag === 'img' && 'opacity' in entry.keyframes[0]).length, 1)
  assert.equal(log.filter((entry) => entry.tag === 'video').length, 0)
  assert.equal(log.filter((entry) => entry.tag === 'nav').length, 1)
  assert.equal(Object.keys(listeners).length, 0)
})

// Decisions 4 and 5 (3 Dec): the hero copy waits with the nav; a refused or broken video gives the photo back at once, a slow one after 3s.

import { afterHeroVideo, HERO_VIDEO_NAV_WAIT } from '../../src/utils/heroImageScale.ts'
import { build } from 'esbuild'

test('afterHeroVideo runs at once without a video hero', () => {
  globalThis.document = { querySelector: () => null }
  let ran = 0
  afterHeroVideo(() => ran++)
  assert.equal(ran, 1)
})

test('afterHeroVideo waits for the video event, once, with the nav wait as the cap', () => {
  // MUTATION: dropping the timeout (the copy could stay hidden) or the once guard turns this red.
  const listeners = {}
  const timers = []
  globalThis.window = { setTimeout: (callback, delay) => timers.push({ callback, delay }) }
  const frame = { addEventListener: (name, handler) => (listeners[name] = handler) }
  let ran = 0
  afterHeroVideo(() => ran++, frame)
  assert.equal(ran, 0)
  assert.equal(timers[0].delay, HERO_VIDEO_NAV_WAIT * 1000)
  listeners[HERO_VIDEO_SHOWN_EVENT]()
  timers[0].callback()
  assert.equal(ran, 1)
})

test('scrollReveal holds the hero copy behind afterHeroVideo', () => {
  // MUTATION: calling gsap.delayedCall for the hero directly again turns this red.
  const source = readFileSync(new URL('../../src/utils/scrollReveal.ts', import.meta.url), 'utf8')
  assert.match(source, /afterHeroVideo\(\(\) => gsap\.delayedCall\(0, \(\) => gsap\.delayedCall\(delay \+ HERO_TEXT_DELAY, reveal\.play\)\)\)/)
})

const loadMediaVideo = async () => {
  const result = await build({
    entryPoints: [new URL('../../src/utils/mediaVideo.ts', import.meta.url).pathname],
    bundle: true,
    format: 'esm',
    write: false,
    logLevel: 'silent',
  })
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`)
}

const runDissolve = async ({ play = () => new Promise(() => {}) } = {}) => {
  const { dissolveHeroVideo, HERO_VIDEO_GIVE_UP_MS } = await loadMediaVideo()
  const timers = []
  globalThis.window = { setTimeout: (callback, delay) => timers.push({ callback, delay }) }
  const attributes = new Set()
  const events = []
  const frame = {
    setAttribute: (name) => attributes.add(name),
    removeAttribute: (name) => attributes.delete(name),
    dispatchEvent: (event) => events.push(event.type),
  }
  const videoListeners = {}
  const video = {
    style: {},
    removed: false,
    remove() {
      this.removed = true
    },
    animate: () => ({}),
    addEventListener: (name, handler) => (videoListeners[name] = handler),
  }
  const player = { ready: new Promise(() => {}), play, pause: () => {}, element: video }
  dissolveHeroVideo(frame, video, player)
  await new Promise((resolve) => setImmediate(resolve))
  return { HERO_VIDEO_GIVE_UP_MS, timers, attributes, events, video, videoListeners }
}

test('a slow hero video gives up after 3s', async () => {
  const { HERO_VIDEO_GIVE_UP_MS, timers, video, attributes } = await runDissolve()
  assert.equal(HERO_VIDEO_GIVE_UP_MS, 3000)
  assert.equal(timers[0].delay, 3000)
  assert.equal(video.removed, false)
  timers[0].callback()
  assert.equal(video.removed, true)
  assert.equal(attributes.has(HERO_VIDEO_ATTRIBUTE), false)
})

test('a refused autoplay brings the photo back at once', async () => {
  // MUTATION: swallowing the play() rejection again leaves the frame empty until the timer, and this goes red.
  const { video, attributes, events } = await runDissolve({ play: () => Promise.reject(new Error('NotAllowedError')) })
  assert.equal(video.removed, true)
  assert.equal(attributes.has(HERO_VIDEO_ATTRIBUTE), false)
  assert.deepEqual(events, [HERO_VIDEO_SHOWN_EVENT])
})

test('a broken video file brings the photo back at once', async () => {
  const { video, videoListeners, events } = await runDissolve()
  videoListeners.error()
  assert.equal(video.removed, true)
  assert.deepEqual(events, [HERO_VIDEO_SHOWN_EVENT])
})

test('without a poster the video starts hidden to dissolve in', async () => {
  assert.equal((await runDissolve()).video.style.opacity, '0')
})

// 3 Dec: with a poster the poster stays until the video plays; the photo never comes back and nothing waits.
const runPoster = async ({ play = () => new Promise(() => {}), ready = new Promise(() => {}) } = {}) => {
  const { playOverPoster } = await loadMediaVideo()
  const timers = []
  globalThis.window = { setTimeout: (callback, delay) => timers.push({ callback, delay }) }
  const listeners = {}
  const animations = []
  const video = {
    style: {},
    isConnected: true,
    removed: false,
    remove() {
      this.removed = true
      this.isConnected = false
    },
    animate: (keyframes) => animations.push(keyframes),
    addEventListener: (name, handler) => (listeners[name] = handler),
  }
  playOverPoster(video, { ready, play, pause: () => {}, element: video })
  await new Promise((resolve) => setImmediate(resolve))
  return { video, timers, listeners, animations }
}

test('a poster hero never gives up on a slow video and dissolves it in when it plays', async () => {
  // MUTATION: adding the 3s give-up timer to the poster path turns this red.
  const { video, timers, animations } = await runPoster({ ready: Promise.resolve() })
  assert.equal(timers.length, 0)
  assert.equal(video.removed, false)
  assert.equal(video.style.opacity, '')
  assert.equal(animations.length, 1)
})

test('a refused autoplay on a poster hero only drops the video; the poster stays', async () => {
  const { video, animations } = await runPoster({ play: () => Promise.reject(new Error('NotAllowedError')) })
  assert.equal(video.removed, true)
  assert.equal(animations.length, 0)
})

test('the poster shows from first paint by CSS and hides the photo; the pre-hide leaves it alone', () => {
  // MUTATION: dropping the :not([data-video-poster]) from the pre-hide, or the poster display rule, turns this red.
  const css = readFileSync(new URL('../../docs/reference/site-head/reveal-prehide.css', import.meta.url), 'utf8')
  assert.match(css, /:not\(\.reveal-ready\) \.hero-fullbleed-centered_figure :is\(img:not\(\[data-video-poster\]\), video\)/)
  assert.match(css, /:has\(> img\[data-video-poster\]:not\(\[src=""\]\)\) > img\[data-video-poster\] \{ display: block !important;/)
  assert.match(css, /:has\(> img\[data-video-poster\]:not\(\[src=""\]\)\) > img:not\(\[data-video-poster\]\) \{ visibility: hidden; \}/)
})
