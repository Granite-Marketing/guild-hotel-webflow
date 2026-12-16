import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as hero from '../../src/utils/heroImageScale.ts'

const { HERO_IMAGE_FADE_DURATION, HERO_NAV_DELAY, HERO_NAV_DURATION, HERO_TEXT_DELAY } = hero

test('hero load order: photo dissolves first, the nav starts before the photo is done, the copy starts after the nav has begun', () => {
  // MUTATION: setting HERO_NAV_DELAY to 0 or HERO_TEXT_DELAY below HERO_NAV_DELAY turns this red.
  assert.ok(HERO_NAV_DELAY > 0, 'nav starts after the photo dissolve has begun')
  assert.ok(HERO_NAV_DELAY < HERO_IMAGE_FADE_DURATION, 'nav overlaps the end of the dissolve, no dead gap')
  assert.ok(HERO_TEXT_DELAY > HERO_NAV_DELAY, 'copy starts after the nav has begun')
  assert.ok(HERO_TEXT_DELAY <= HERO_NAV_DELAY + HERO_NAV_DURATION, 'copy does not wait for the nav to finish')
})

test('the first-screen pre-hide holds the photo and the nav until the bundle runs, with a fail-safe', () => {
  // MUTATION: removing the opacity: 0 on the hero photo or the nav rule from reveal-prehide.css turns this red.
  const css = readFileSync(new URL('../../docs/reference/site-head/reveal-prehide.css', import.meta.url), 'utf8')
  // The video poster (img[data-video-poster]) is left out: it shows from the first paint (3 Dec).
  assert.match(css, /\.hero-fullbleed-centered_figure :is\(img:not\(\[data-video-poster\]\), video\) \{[^}]*opacity: 0/)
  assert.match(css, /:has\(\.hero-fullbleed-centered_figure\) \[data-nav="header"\] \{[^}]*opacity: 0[^}]*animation: hero-nav-failsafe/)
  assert.match(css, /@keyframes hero-zoom-failsafe \{ to \{[^}]*opacity: 1/)
  assert.match(css, /@keyframes hero-nav-failsafe \{ to \{ opacity: 1/)
})

test('the FAQ rows are held hidden until the bundle runs (they flashed on /faq, 16 Dec)', () => {
  const css = readFileSync(new URL('../../docs/reference/site-head/reveal-prehide.css', import.meta.url), 'utf8')
  assert.match(css, /html\.w-mod-js:not\(\.reveal-ready\) :is\(\[data-reveal\][^{]*\.faq-accordion_list \.accordion_item[^{]*\{\s*visibility: hidden/)
})
