import test from 'node:test'
import assert from 'node:assert/strict'
import { createAutoAdvance, AUTO_ADVANCE_MS } from '../../src/utils/autoAdvance.ts'

const fakeTimers = () => {
  let nextHandle = 1
  const active = new Map()
  return {
    api: {
      setInterval: (callback, delay) => {
        active.set(nextHandle, { callback, delay, elapsed: 0 })
        return nextHandle++
      },
      clearInterval: (handle) => active.delete(handle),
    },
    tick: (milliseconds) => {
      active.forEach((timer) => {
        timer.elapsed += milliseconds
        while (timer.elapsed >= timer.delay) {
          timer.elapsed -= timer.delay
          timer.callback()
        }
      })
    },
    activeCount: () => active.size,
  }
}

test('advances once per 3 seconds while running', () => {
  const clock = fakeTimers()
  let advances = 0
  const timer = createAutoAdvance(() => advances++, AUTO_ADVANCE_MS, clock.api)
  assert.equal(AUTO_ADVANCE_MS, 3000)
  timer.start()
  clock.tick(2999)
  assert.equal(advances, 0)
  clock.tick(1)
  assert.equal(advances, 1)
  clock.tick(6000)
  assert.equal(advances, 3)
})

// MUTATION: make stop() a no-op, or let start() add a second interval, and these go red.
test('a stopped timer never advances, and start twice does not double the pace', () => {
  const clock = fakeTimers()
  let advances = 0
  const timer = createAutoAdvance(() => advances++, 3000, clock.api)
  timer.start()
  timer.start()
  assert.equal(clock.activeCount(), 1)
  clock.tick(3000)
  assert.equal(advances, 1)
  timer.stop()
  clock.tick(30000)
  assert.equal(advances, 1)
  assert.equal(clock.activeCount(), 0)
})

// MUTATION: make restart() keep the running interval and the 2s of elapsed time makes this advance early.
test('restart gives a full fresh interval after a pause', () => {
  const clock = fakeTimers()
  let advances = 0
  const timer = createAutoAdvance(() => advances++, 3000, clock.api)
  timer.start()
  clock.tick(2000)
  timer.restart()
  clock.tick(2999)
  assert.equal(advances, 0)
  clock.tick(1)
  assert.equal(advances, 1)
})
