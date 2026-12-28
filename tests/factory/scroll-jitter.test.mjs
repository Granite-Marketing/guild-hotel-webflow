import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { quietLenisRootClass } from '../../src/utils/lenisRootClass.ts'

// N37 (smooth scroll jitter): measured causes, see
// src/utils/CLAUDE.md

const readSource = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
/** CSS rules only: the comments explain the rule and may name the selector it replaced. */
const readRules = (path) => readSource(path).replace(/\/\*[\s\S]*?\*\//g, '')

/** A root element whose class attribute counts every write, like a real `<html>`. */
const fakeRoot = (initial) => {
  const root = { className: initial, writes: 0 }
  const tokens = () => root.className.split(/\s+/).filter(Boolean)
  root.classList = {
    add: (name) => {
      if (tokens().includes(name)) return
      root.className = [...tokens(), name].join(' ')
      root.writes++
    },
    toggle: (name, force) => {
      const present = tokens().includes(name)
      const wanted = force === undefined ? !present : force
      if (wanted === present) return present
      root.className = wanted ? [...tokens(), name].join(' ') : tokens().filter((token) => token !== name).join(' ')
      root.writes++
      return wanted
    },
  }
  return root
}

test('the html class is not rewritten when scrolling starts or stops', () => {
  // MUTATION: making updateClassName rewrite the class (as Lenis does) or add lenis-scrolling turns this red.
  const root = fakeRoot('w-mod-js is-day lenis lenis-scrolling lenis-smooth')
  const lenisInstance = { isStopped: false, updateClassName: () => {} }
  quietLenisRootClass(lenisInstance, root)
  assert.equal(root.className, 'w-mod-js is-day lenis')
  const writesBefore = root.writes
  // Lenis calls updateClassName on every isScrolling change: start, smooth, stop.
  for (let change = 0; change < 6; change++) lenisInstance.updateClassName()
  assert.equal(root.writes, writesBefore, 'no class write while only the scroll state changes')
  assert.equal(root.className, 'w-mod-js is-day lenis')
})

test('lenis-stopped still follows stop and start (lenis-stopped.css relies on it)', () => {
  // MUTATION: dropping the lenis-stopped toggle from updateClassName turns this red.
  const root = fakeRoot('w-mod-js')
  const lenisInstance = { isStopped: false, updateClassName: () => {} }
  quietLenisRootClass(lenisInstance, root)
  lenisInstance.isStopped = true
  lenisInstance.updateClassName()
  assert.match(root.className, /(^|\s)lenis-stopped(\s|$)/)
  lenisInstance.isStopped = false
  lenisInstance.updateClassName()
  assert.doesNotMatch(root.className, /lenis-stopped/)
  assert.match(root.className, /(^|\s)lenis(\s|$)/)
})

test('lenisGsap installs the quiet root class on its instance', () => {
  // MUTATION: removing the quietLenisRootClass call from lenisGsap turns this red.
  assert.match(readSource('src/utils/lenisGsap.ts'), /quietLenisRootClass\(instance, document\.documentElement\)/)
})

test('a wheel turn before load calls off the late restoring jump, and only then', () => {
  // MUTATION: setting 'manual' without a wheel turn, never handing 'auto' back, or writing
  // history.scrollRestoration (ScrollTrigger overwrites it when scrolling stops) turns this red.
  const source = readSource('src/utils/lenisGsap.ts')
  assert.match(source, /\): void => \{\n  keepVisitorsPlace\(scrollTrigger\)/)
  const code = stripTypeScriptTypes(source.match(/const keepVisitorsPlace = [\s\S]*?\n\}\n/)[0])
  const start = (readyState = 'interactive') => {
    const listeners = {}
    const calls = []
    const window = {
      addEventListener: (type, listener) => { listeners[type] = listener },
      removeEventListener: (type) => { delete listeners[type] },
    }
    const scrollTrigger = { clearScrollMemory: (value) => calls.push(value) }
    new Function('window', 'document', 'scrollTrigger', 'setTimeout', 'RESTORE_PASSED_MS', `${code}\nkeepVisitorsPlace(scrollTrigger)`)(
      window, { readyState }, scrollTrigger, (run) => run(), 0,
    )
    return { listeners, calls }
  }
  for (const ending of ['load', 'pagehide']) {
    const { listeners, calls } = start()
    listeners.wheel({ deltaY: 100, ctrlKey: true })
    listeners.wheel({ deltaY: 0 })
    assert.deepEqual(calls, [], 'zoom and sideways wheels are not scrolling')
    listeners.wheel({ deltaY: 100 })
    assert.deepEqual(calls, ['manual'])
    assert.equal(listeners.wheel, undefined, 'set once, not on every wheel event')
    listeners[ending]()
    assert.deepEqual(calls, ['manual', 'auto'], ending)

    const still = start()
    still.listeners[ending]()
    assert.deepEqual(still.calls, ['auto'], 'no wheel turn: the browser restores the place')
    assert.equal(still.listeners.wheel, undefined)
  }
  assert.deepEqual(start('complete').listeners, {})
})

test('the underline button rule keys off a marker, not :has(), so DOM changes mid-scroll do not restyle the page', () => {
  // MUTATION: restoring [data-btn-label]:has([data-underline]) in underline-hover.css turns this red.
  const css = readRules('docs/reference/site-head/underline-hover.css')
  assert.doesNotMatch(css, /:has\(/)
  assert.match(css, /\[data-btn-label\]\[data-underline-label\]>\[data-btn-copy\]\{display:none\}/)
  assert.match(css, /\[data-btn\] \[data-btn-label\]\[data-underline-label\]>:first-child\{transform:none!important\}/)
  // The CSS marker is the attribute underlineHover sets (dataset.underlineLabel -> data-underline-label).
  assert.match(readSource('src/utils/underlineHover.ts'), /label\.dataset\.underlineLabel = ''/)
})

test('the phone venue-stage overrides use no :not(:has()), which restyled the whole page on every DOM change', () => {
  // MUTATION: restoring .venue-card-fullbleed_stage.is-media-center:not(:has(.is-strip)) turns this red.
  const css = readRules('docs/reference/site-head/mobile-variant-overrides.css')
  assert.doesNotMatch(css, /:not\(:has\(/)
  // Home's strip still opts out of the centred-stage pull-up and pointer pass-through.
  assert.match(css, /\.venue-card-fullbleed_stage\.is-media-center:has\(\.is-strip\)\{pointer-events:auto;margin-top:0\}/)
  assert.match(css, /\.pin-spacer:has\(>\.venue-card-fullbleed_stage\.is-media-center \.is-strip\)\{pointer-events:auto\}/)
})

test('idle text splits wait for wheel, touch and key input as well as scroll events', () => {
  // MUTATION: shrinking SCROLL_INTENT_EVENTS back to scroll only turns this red.
  const source = readSource('src/utils/lineMaskReveal.ts')
  const events = source.match(/SCROLL_INTENT_EVENTS = \[([^\]]*)\]/)?.[1] ?? ''
  for (const type of ['scroll', 'wheel', 'touchstart', 'touchmove', 'keydown']) assert.ok(events.includes(`'${type}'`), type)
})
