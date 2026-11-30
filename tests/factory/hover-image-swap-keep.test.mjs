import test from 'node:test'
import assert from 'node:assert/strict'
import { restoresDefaultOnLeave } from '../../src/utils/hoverImageSwap.ts'

test('rooms quiz and nav roots restore the default photo on leave', () => {
  assert.equal(restoresDefaultOnLeave({ dataset: {} }), true)
})

// MUTATION: make restoresDefaultOnLeave always return true and this goes red.
test('a root with data-hover-swap-keep keeps the last photo on leave', () => {
  assert.equal(restoresDefaultOnLeave({ dataset: { hoverSwapKeep: '' } }), false)
})
