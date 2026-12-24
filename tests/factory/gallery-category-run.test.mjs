import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sharesCategory } from '../../src/utils/galleryFilter.ts'

// #893-1: a photo tagged with several categories continues a run when any of its categories matches its neighbour's.
test('neighbours share a run when their category lists overlap', () => {
  assert.equal(sharesCategory('Dining, Design', 'design'), true)
  assert.equal(sharesCategory('Rooms', 'Dining'), false)
  assert.equal(sharesCategory('Dining', 'dining'), true)
  assert.equal(sharesCategory('', ''), false)
  assert.equal(sharesCategory(null, 'Rooms'), false)
})

test('the canvas run check and shuffle use the shared category parser', () => {
  const canvas = readFileSync(new URL('../../src/utils/galleryCanvas.ts', import.meta.url), 'utf8')
  assert.match(canvas, /import \{ sharesCategory \} from '\$utils\/galleryFilter'/)
  assert.doesNotMatch(canvas, /categoryOf\(/)
})
