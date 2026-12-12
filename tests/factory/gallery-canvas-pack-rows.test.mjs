import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

// packRows is module-private (one named export per module), so the test lifts
// its source out of galleryCanvas.ts and runs it on plain numbers.
const source = readFileSync(new URL('../../src/utils/galleryCanvas.ts', import.meta.url), 'utf8')
const start = source.indexOf('const packRows = ')
const end = source.indexOf('\n}\n', start) + 2
const packRows = new Function(`${stripTypeScriptTypes(source.slice(start, end))}; return packRows`)()

const rowWidth = (row, widths, gap) => row.reduce((total, index) => total + widths[index], 0) + gap * (row.length - 1)

test('a lone last photo never pushes a row past maxWidth', () => {
  const widths = [450, 450, 450, 450, 500]
  const rows = packRows(widths, 0, 900, 1000)
  assert.deepEqual(rows.flat(), [0, 1, 2, 3, 4])
  for (const row of rows) assert.ok(rowWidth(row, widths, 0) <= 1000, `row ${row} is ${rowWidth(row, widths, 0)} wide`)
})

test('a lone photo borrows from a previous row of three that fits', () => {
  const widths = [300, 300, 300, 500]
  const rows = packRows(widths, 0, 900, 1000)
  assert.deepEqual(rows, [[0, 1], [2, 3]])
})

test('a lone photo still joins its neighbour when the merge fits', () => {
  const widths = [400, 400, 100]
  const rows = packRows(widths, 0, 800, 1000)
  assert.deepEqual(rows, [[0, 1, 2]])
})

test('without a maxWidth no row holds a lone photo', () => {
  const widths = [450, 450, 450, 450, 500]
  const rows = packRows(widths, 0, 900)
  for (const row of rows) assert.ok(row.length >= 2)
})
