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

// Browser stand-ins so bindAutoAdvance can run under node (D8).
const bindWithFakes = ({ hoverElement = true } = {}) => {
  const clock = fakeTimers()
  const originalSetInterval = globalThis.setInterval
  const originalClearInterval = globalThis.clearInterval
  globalThis.setInterval = clock.api.setInterval
  globalThis.clearInterval = clock.api.clearInterval
  globalThis.window = { matchMedia: () => ({ matches: false }), addEventListener: () => {}, removeEventListener: () => {} }
  let reportVisibility
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      reportVisibility = callback
    }
    observe() {}
    disconnect() {}
  }
  const fakeElement = () => {
    const listeners = new Map()
    return {
      addEventListener: (name, listener) => listeners.set(name, listener),
      removeEventListener: (name) => listeners.delete(name),
      fire: (name, event = {}) => listeners.get(name)?.(event),
    }
  }
  return import('../../src/utils/autoAdvance.ts').then(({ bindAutoAdvance }) => {
    const element = fakeElement()
    const hover = hoverElement ? fakeElement() : null
    let advances = 0
    bindAutoAdvance(element, () => advances++, 3000, hover)
    reportVisibility([{ isIntersecting: true }])
    return {
      clock,
      element,
      hover,
      advances: () => advances,
      restore: () => {
        globalThis.setInterval = originalSetInterval
        globalThis.clearInterval = originalClearInterval
      },
    }
  })
}

// MUTATION: drop the `hovering` term from sync() and the paused ticks below go red.
test('a mouse over the hover element pauses the carousel, leaving gives a fresh interval', async () => {
  const rig = await bindWithFakes()
  try {
    rig.clock.tick(3000)
    assert.equal(rig.advances(), 1)
    rig.hover.fire('pointerenter', { pointerType: 'mouse' })
    rig.clock.tick(30000)
    assert.equal(rig.advances(), 1)
    rig.hover.fire('pointerleave', { pointerType: 'mouse' })
    rig.clock.tick(2999)
    assert.equal(rig.advances(), 1)
    rig.clock.tick(1)
    assert.equal(rig.advances(), 2)
  } finally {
    rig.restore()
  }
})

// MUTATION: remove the pointerType check and a tap leaves the carousel paused for good.
test('a touch pointer entering the hover element does not pause the carousel', async () => {
  const rig = await bindWithFakes()
  try {
    rig.hover.fire('pointerenter', { pointerType: 'touch' })
    rig.clock.tick(3000)
    assert.equal(rig.advances(), 1)
  } finally {
    rig.restore()
  }
})

// MUTATION: make touchStart skip its sync() call and the 30s of ticks while touching go red.
test('a touch (or arrow click) pauses, then a full fresh interval follows', async () => {
  const rig = await bindWithFakes({ hoverElement: false })
  try {
    rig.clock.tick(2000)
    rig.element.fire('pointerdown')
    rig.clock.tick(30000)
    assert.equal(rig.advances(), 0)
    rig.element.fire('pointerup')
    rig.clock.tick(2999)
    assert.equal(rig.advances(), 0)
    rig.clock.tick(1)
    assert.equal(rig.advances(), 1)
  } finally {
    rig.restore()
  }
})

// #558 P2 #2: a mouse press released outside the slider must not leave auto-play paused.
import { bindAutoAdvance } from '../../src/utils/autoAdvance.ts'

const listenerTarget = () => {
  const handlers = {}
  return {
    handlers,
    addEventListener: (name, handler) => ((handlers[name] ||= new Set()).add(handler)),
    removeEventListener: (name, handler) => handlers[name]?.delete(handler),
    fire: (name) => [...(handlers[name] ?? [])].forEach((handler) => handler({ pointerType: 'mouse' })),
  }
}

test('a press released outside the element resumes auto-play, and cleanup removes the window listeners', () => {
  // MUTATION: dropping the window pointerup listener leaves the interval stopped, and this goes red.
  const clock = fakeTimers()
  const windowTarget = listenerTarget()
  let observerCallback
  globalThis.window = { ...windowTarget, matchMedia: () => ({ matches: false }) }
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      observerCallback = callback
    }
    observe() {}
    disconnect() {}
  }
  const saved = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval }
  Object.assign(globalThis, clock.api)
  try {
    const element = listenerTarget()
    const cleanup = bindAutoAdvance(element, () => {})
    observerCallback([{ isIntersecting: true }])
    assert.equal(clock.activeCount(), 1)
    element.fire('pointerdown')
    assert.equal(clock.activeCount(), 0)
    windowTarget.fire('pointerup')
    assert.equal(clock.activeCount(), 1)
    cleanup()
    assert.equal(windowTarget.handlers.pointerup?.size ?? 0, 0)
    assert.equal(windowTarget.handlers.pointercancel?.size ?? 0, 0)
  } finally {
    Object.assign(globalThis, saved)
  }
})
