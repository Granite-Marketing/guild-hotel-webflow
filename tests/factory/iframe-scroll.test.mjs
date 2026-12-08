import test from 'node:test'
import assert from 'node:assert/strict'
import { quietLenisRootClass } from '../../src/utils/lenisRootClass.ts'

// C4 (8 Dec): iframes (OpenTable's "Make a Reservation") caught the wheel mid-scroll, so the page stalled.
// See docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md

/** A root element with the classList calls quietLenisRootClass makes. */
const fakeRoot = () => {
  const root = { className: 'w-mod-js' }
  root.classList = {
    add: (name) => {
      if (!root.className.split(' ').includes(name)) root.className += ` ${name}`
    },
    toggle: (name, force) => {
      const tokens = root.className.split(' ').filter((token) => token !== name)
      if (force) tokens.push(name)
      root.className = tokens.join(' ')
      return Boolean(force)
    },
  }
  return root
}

/** An iframe whose inline pointer-events counts every write. */
const fakeIframe = (inlineValue = '') => {
  const iframe = { writes: 0, value: inlineValue }
  iframe.style = {
    get pointerEvents() {
      return iframe.value
    },
    set pointerEvents(next) {
      iframe.value = next
      iframe.writes++
    },
  }
  return iframe
}

/** The page's iframes, queried fresh on every call like document.querySelectorAll('iframe'). */
const fakePage = (iframes) => ({ iframes, findIframes: () => iframes })

const setup = (iframes) => {
  const page = fakePage(iframes)
  const lenisInstance = { isStopped: false, isScrolling: false, velocity: 0, updateClassName: () => {} }
  quietLenisRootClass(lenisInstance, fakeRoot(), page.findIframes)
  // Lenis sets velocity and isScrolling, then calls updateClassName.
  const setScrolling = (state, velocity = state ? 3 : 0) => {
    lenisInstance.velocity = velocity
    lenisInstance.isScrolling = state
    lenisInstance.updateClassName()
  }
  return { page, setScrolling }
}

test('iframes stop taking pointer events while scrolling and get their own value back when it stops', () => {
  // MUTATION: removing the iframe pause from updateClassName (or restoring '' instead of the saved value) turns this red.
  const plainIframe = fakeIframe('')
  const styledIframe = fakeIframe('auto')
  const { setScrolling } = setup([plainIframe, styledIframe])
  setScrolling('smooth')
  assert.equal(plainIframe.value, 'none')
  assert.equal(styledIframe.value, 'none')
  setScrolling(false)
  assert.equal(plainIframe.value, '')
  assert.equal(styledIframe.value, 'auto')
})

test('an iframe injected after init (OpenTable loads late) is covered at the next scroll', () => {
  // MUTATION: querying the iframes once at init instead of at each scroll start turns this red.
  const { page, setScrolling } = setup([])
  setScrolling('smooth')
  setScrolling(false)
  const lateIframe = fakeIframe('')
  page.iframes.push(lateIframe)
  setScrolling('native')
  assert.equal(lateIframe.value, 'none')
  setScrolling(false)
  assert.equal(lateIframe.value, '')
})

test('no pointer-events writes while the scrolling state does not change', () => {
  // MUTATION: writing pointer-events on every updateClassName call (no state check) turns this red.
  const iframe = fakeIframe('')
  const { setScrolling } = setup([iframe])
  setScrolling(false)
  assert.equal(iframe.writes, 0, 'nothing to restore before the first scroll')
  setScrolling('smooth')
  const writesAfterStart = iframe.writes
  assert.equal(writesAfterStart, 1)
  // Lenis moves between smooth and native without stopping: still one scroll.
  setScrolling('native')
  setScrolling('smooth')
  assert.equal(iframe.writes, writesAfterStart)
  setScrolling(false)
  setScrolling(false)
  assert.equal(iframe.writes, writesAfterStart + 1)
})

test('a native scroll event that does not move the page leaves the iframes clickable', () => {
  // Lenis 1.3.4 sets isScrolling 'native' on a scroll event at the same position (velocity 0) and starts no
  // reset timer, so it stays 'native' until the next real scroll (seen on staging 8 Dec, 370ms after a wheel ended).
  // MUTATION: treating every truthy isScrolling as scrolling (ignoring velocity on 'native') turns this red.
  const iframe = fakeIframe('')
  const { setScrolling } = setup([iframe])
  setScrolling('smooth')
  setScrolling(false)
  setScrolling('native', 0)
  assert.equal(iframe.value, '')
  // The next real scroll still pauses the iframe, and its stop restores it.
  setScrolling('smooth')
  assert.equal(iframe.value, 'none')
  setScrolling(false)
  assert.equal(iframe.value, '')
})
