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
