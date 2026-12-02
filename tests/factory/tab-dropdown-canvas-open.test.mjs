import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../../src/utils/tabDropdown.ts', import.meta.url), 'utf8')
const styles = source.match(/const STYLES = `([\s\S]*?)`\n/)?.[1] ?? ''

test('canvas filter panel keeps its header row on the top edge while it grows or shrinks (D2)', () => {
  // MUTATION: delete the `[data-gallery-canvas] [data-tab-dropdown-panel]{...justify-content:flex-start}` rule; the header row (toggle, order -1) is then pushed above the panel's top edge by flex-end packing, clipped while the panel animates, and the "All" and "Filter by" text pops in at the end of the open and out at the start of the close.
  assert.ok(styles.length > 0, 'STYLES block found')
  const rule = styles.match(/\[data-gallery-canvas\] \[data-tab-dropdown-panel\]\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /justify-content:\s*flex-start/)
})
