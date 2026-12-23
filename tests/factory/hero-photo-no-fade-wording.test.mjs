import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

test('no module comment still says the hero photo dissolves (V9 removed the photo fade, #854)', () => {
  // MUTATION: writing "photo dissolve" back into any src/utils comment turns this red.
  const dir = new URL('../../src/utils/', import.meta.url)
  const stale = readdirSync(dir)
    .filter((name) => name.endsWith('.ts'))
    .filter((name) => /photo dissolve/i.test(readFileSync(new URL(name, dir), 'utf8')))
  assert.deepEqual(stale, [])
})
