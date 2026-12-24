import test from 'node:test'
import assert from 'node:assert/strict'
import { lottieRestFrame } from '../../src/utils/lottieOnScroll.ts'

test('reduced motion rests on the finished drawing (last frame)', () => {
  assert.equal(lottieRestFrame(true, 59), 58)
})

test('otherwise it rests on the blank first frame until scrolled to', () => {
  assert.equal(lottieRestFrame(false, 59), 0)
})

test('a file with no frames never asks for a negative frame', () => {
  assert.equal(lottieRestFrame(true, 0), 0)
})
