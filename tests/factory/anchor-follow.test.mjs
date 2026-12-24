import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// #849: residuals from the E3 anchor-scroll follow (lenisGsap.ts) and the subnav jump (stickyTabs.ts).
const readSource = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const lenis = readSource('src/utils/lenisGsap.ts')
const sticky = readSource('src/utils/stickyTabs.ts')

test('849-1: the follow observer stops once the scroll is well past its deadline', () => {
  assert.match(lenis, /performance\.now\(\) > deadline \+ FOLLOW_GRACE_MS\) return stop\(\)/)
})

test('849-1: a subnav jump ends any anchor follow before it scrolls', () => {
  assert.match(sticky, /stopAnchorFollow\(\)/)
  assert.match(lenis, /export const stopAnchorFollow = \(\) => stopFollowing\?\.\(\)/)
})

test('849-2: retargets ease out instead of restarting from zero speed', () => {
  assert.match(lenis, /easing: retargetEasing/)
  const retargetEasing = (progress) => Math.sin((progress * Math.PI) / 2)
  assert.match(lenis, /const retargetEasing = \(progress: number\) => Math\.sin\(\(progress \* Math\.PI\) \/ 2\)/)
  // Starts at speed (slope about 1.57 at 0), ends at 1.
  assert.ok(retargetEasing(0.01) > 0.015)
  assert.equal(Math.round(retargetEasing(1) * 1000) / 1000, 1)
})
