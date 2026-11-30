import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../../docs/reference/site-head/gallery-canvas.css', import.meta.url), 'utf8')

test('phone canvas window tracks the visible height, with svh as the fallback (N24)', () => {
  // MUTATION: delete the `height: 100dvh;` line from the max-width 767px block; the canvas then leaves a strip when the browser bar hides.
  const phoneBlock = css.slice(css.indexOf('@media screen and (max-width: 767px)'))
  const scrollerRule = phoneBlock.match(/\.gallery-all_scroller \{([^}]*)\}/)?.[1] ?? ''
  const fallbackIndex = scrollerRule.indexOf('height: 100svh;')
  const dynamicIndex = scrollerRule.indexOf('height: 100dvh;')
  assert.ok(fallbackIndex >= 0, 'svh fallback present')
  assert.ok(dynamicIndex > fallbackIndex, 'dvh declared after svh so it wins where supported')
})

test('canvas photos and their links use the hand pointer on /gallery and /arts (N31)', () => {
  // MUTATION: remove the `cursor: pointer` rule; Webflow's lightbox link then shows zoom-in on /gallery.
  const rule = css.match(/\[data-gallery-canvas\] \.gallery-all_item a,\s*\[data-gallery-canvas\] \.gallery-all_item img \{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /cursor:\s*pointer/)
})
