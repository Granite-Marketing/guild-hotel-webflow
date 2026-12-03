import assert from 'node:assert/strict'
import test from 'node:test'

import { buttonArt, chamferPoints, deviceArtMetrics } from '../../src/utils/buttonHover.ts'

// D5 (2 Dec 2026): on a zoomed browser one CSS pixel is a fractional number of device pixels, so a
// 1px outline and a 7px corner landed between pixels and the angled edges stepped unevenly.
const PIXEL_RATIOS = [1, 1.25, 1.5, 2, 2.5, 3, 3.125]

test('stroke, corners and size are whole device pixels at every pixel ratio', () => {
  // MUTATION: return the CSS values unscaled (cornerX: cssCornerX) and 7 * 3.125 style fractions come back.
  PIXEL_RATIOS.forEach((pixelRatio) => {
    const metrics = deviceArtMetrics(191.39, 37, 7, 7, 1, pixelRatio)
    Object.entries(metrics).forEach(([name, value]) => assert.ok(Number.isInteger(value), `${name} at ${pixelRatio}x is ${value}`))
    assert.ok(metrics.strokeWidth >= 1)
  })
})

test('the outline never drops below one device pixel and keeps its CSS thickness on a normal screen', () => {
  assert.equal(deviceArtMetrics(100, 30, 7, 7, 1, 0.5).strokeWidth, 1)
  assert.equal(deviceArtMetrics(100, 30, 7, 7, 1, 1).strokeWidth, 1)
  assert.equal(deviceArtMetrics(100, 30, 7, 7, 1, 2).strokeWidth, 2)
  assert.equal(deviceArtMetrics(100, 30, 7, 7, 1, 3.125).strokeWidth, 3)
})

test('the drawn outline lands on whole device pixels at a zoomed ratio', () => {
  const pixelRatio = 3.125
  const metrics = deviceArtMetrics(191.39, 37, 7, 7, 1, pixelRatio)
  const ring = chamferPoints(metrics.width, metrics.height, metrics.cornerX, metrics.cornerY, metrics.strokeWidth / 2)
  // Straight edges sit at half the (odd) stroke, so the stroke fills whole pixels.
  assert.equal(ring[1][1], metrics.strokeWidth / 2)
  assert.equal(ring[2][1], metrics.strokeWidth / 2)
  // Both corner legs are the same whole length: even 45 degree steps.
  assert.equal(Math.round(ring[0][1]) - ring[1][1], Math.round(ring[1][0]) - ring[0][0])
  const { mask } = buttonArt(metrics.width, metrics.height, metrics.cornerX, metrics.cornerY, metrics.strokeWidth, '#000')
  assert.match(mask, new RegExp(`viewBox="0 0 ${metrics.width} ${metrics.height}"`))
})
