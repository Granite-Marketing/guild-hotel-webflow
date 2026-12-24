import test from 'node:test'
import assert from 'node:assert/strict'
import { restingKey } from '../../src/utils/propertyMap.ts'

test('the spot marked active in the Designer is the resting area', () => {
  assert.equal(
    restingKey([
      { key: 'pool', active: false },
      { key: 'lobby', active: true },
    ]),
    'lobby'
  )
})

test('with no spot marked active the first spot rests', () => {
  assert.equal(restingKey([{ key: 'pool', active: false }, { key: 'zuma', active: false }]), 'pool')
})
