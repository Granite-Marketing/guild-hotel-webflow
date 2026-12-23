import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as hero from '../../src/utils/heroImageScale.ts'

const { HERO_IMAGE_DURATION, HERO_NAV_DELAY, HERO_NAV_DURATION, HERO_TEXT_DELAY } = hero

test('hero load order: photo zoom first, the nav starts before the zoom is done, the copy starts after the nav has begun', () => {
  // MUTATION: setting HERO_NAV_DELAY to 0 or HERO_TEXT_DELAY below HERO_NAV_DELAY turns this red.
  assert.ok(HERO_NAV_DELAY > 0, 'nav starts after the photo zoom has begun')
  assert.ok(HERO_NAV_DELAY < HERO_IMAGE_DURATION, 'nav starts while the photo is still settling, no dead gap')
  assert.ok(HERO_TEXT_DELAY > HERO_NAV_DELAY, 'copy starts after the nav has begun')
  assert.ok(HERO_TEXT_DELAY <= HERO_NAV_DELAY + HERO_NAV_DURATION, 'copy does not wait for the nav to finish')
})

test('the first-screen pre-hide zooms the photo but never hides it, and holds the nav until the bundle runs, with a fail-safe (V9)', () => {
  // MUTATION: adding opacity: 0 back to the hero photo pre-hide or its fail-safe, or removing the nav rule, turns this red.
  const css = readFileSync(new URL('../../docs/reference/site-head/reveal-prehide.css', import.meta.url), 'utf8')
  // The video poster (img[data-video-poster]) is left out: it shows from the first paint (3 Dec).
  const photoRule = css.match(/\.hero-fullbleed-centered_figure :is\(img:not\(\[data-video-poster\]\), video\) \{([^}]*)\}/)
  assert.ok(photoRule, 'the photo pre-hide rule exists')
  assert.match(photoRule[1], /transform: scale\(1\.12\)/)
  assert.doesNotMatch(photoRule[1], /opacity/, 'the photo is visible from the first paint (V9)')
  const zoomFailsafe = css.match(/@keyframes hero-zoom-failsafe \{ to \{([^}]*)\}/)
  assert.ok(zoomFailsafe, 'the zoom fail-safe exists')
  assert.match(zoomFailsafe[1], /transform: none/)
  assert.doesNotMatch(zoomFailsafe[1], /opacity/, 'the fail-safe has no opacity to restore')
  assert.match(css, /:has\(\.hero-fullbleed-centered_figure\) \[data-nav="header"\] \{[^}]*opacity: 0[^}]*animation: hero-nav-failsafe/)
  assert.match(css, /@keyframes hero-nav-failsafe \{ to \{ opacity: 1/)
})

test('the FAQ rows are held hidden until the bundle runs (they flashed on /faq, 16 Dec)', () => {
  const css = readFileSync(new URL('../../docs/reference/site-head/reveal-prehide.css', import.meta.url), 'utf8')
  assert.match(css, /html\.w-mod-js:not\(\.reveal-ready\) :is\(\[data-reveal\][^{]*\.faq-accordion_list \.accordion_item[^{]*\{\s*visibility: hidden/)
})
