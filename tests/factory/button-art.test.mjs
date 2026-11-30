import assert from 'node:assert/strict'
import test from 'node:test'

import { buttonArt, chamferPoints } from '../../src/utils/buttonHover.ts'

// Omar's shapes (docs/feedback/images/2026-11-28/cta-fill.svg and sub-nav-base.svg), N38.
const OMAR_FILL_159_BY_35 = [[0, 7], [7, 0], [152, 0], [159, 7], [159, 28], [152, 35], [7, 35], [0, 28]]
const OMAR_SUB_NAV_622_BY_35 = [[0, 7], [7, 0], [615, 0], [622, 7], [622, 28], [615, 35], [7, 35], [0, 28]]

const readPolygonPoints = (svg) => {
  const attribute = /<polygon points="([^"]+)"/.exec(svg)?.[1] ?? ''
  return attribute.split(' ').map((pair) => pair.split(',').map(Number))
}

const sortPoints = (points) => [...points].sort((first, second) => first[0] - second[0] || first[1] - second[1])

test('the filled shape is Omar\'s cta-fill octagon: fixed 7px corners', () => {
  // MUTATION: scale the corner with the width (cornerX * width / 159) and the legs stop being 7px.
  const { mask } = buttonArt(159, 35, 7, 7, 1, '#4a1217')
  assert.deepEqual(sortPoints(readPolygonPoints(mask)), sortPoints(OMAR_FILL_159_BY_35))
})

test('a wide bar keeps the same 7px corners as a small button (sub-nav-base)', () => {
  const { mask } = buttonArt(622, 35, 7, 7, 1, '#4a1217')
  assert.deepEqual(sortPoints(readPolygonPoints(mask)), sortPoints(OMAR_SUB_NAV_622_BY_35))
})

test('the outline sits half a stroke inside the octagon and carries the line colour', () => {
  const { ring } = buttonArt(159, 35, 7, 7, 1, '#4a1217')
  assert.deepEqual(readPolygonPoints(ring), chamferPoints(159, 35, 7, 7, 0.5).map((point) => point.map((value) => +value.toFixed(3))))
  assert.match(ring, /stroke="#4a1217" stroke-width="1"/)
  // Every corner leg is 7px plus the diagonal's inset, the same at the four corners.
  const points = readPolygonPoints(ring)
  assert.equal(points[0][1], 7.207)
  assert.equal(points[2][0] - points[1][0], 159 - 2 * 7.207)
})

test('fractional button sizes still give even corners', () => {
  const { mask } = buttonArt(215.7, 36, 7, 7, 1, '#000')
  const points = readPolygonPoints(mask)
  assert.deepEqual(points[0], [0, 7])
  assert.deepEqual(points[1], [7, 0])
  assert.deepEqual(points[2], [208.7, 0])
})
