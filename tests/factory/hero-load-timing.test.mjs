import test from 'node:test'
import assert from 'node:assert/strict'
import { HERO_NAV_DELAY, HERO_TEXT_DELAY } from '../../src/utils/heroImageScale.ts'

test('the nav fades in 0.1s and the hero copy starts 0.3s after the bundle runs (NEW-02, 26 Dec)', () => {
  // MUTATION: the old 0.7s and 1.1s turn this red.
  assert.equal(HERO_NAV_DELAY, 0.1)
  assert.equal(HERO_TEXT_DELAY, 0.3)
})
