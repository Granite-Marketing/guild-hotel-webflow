// Headless whole-page shake check (docs/solutions/integration-issues/scroll-shake-mid-scroll-freezes-2026-12-03.md).
// Under Lenis the page moves from JavaScript, so any frame the main thread misses makes the whole page jump.
// Wheel-scrolls each page in trackpad-like flicks on a 10 Mbit/s connection (so the last images land mid-scroll,
// as on a first visit) and reports, during the scroll: forced layout from bundle and page reads, the worst frame
// spent splitting text (IntersectionObserver callbacks), frames over 50ms, extraDrop layout reads, and
// ScrollTrigger refreshes.
// Usage: node scripts/scroll-shake.mjs [--bundle dist/index.js] [--pages /,/history] [--widths 1440,390] [--throttle 4] [--network 10] [--flicks 16]
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback)
const bundle = opt('--bundle', null)
const base = opt('--base', 'https://the-guild-hotel-c34e71.webflow.io')
const pages = opt('--pages', '/,/rooms,/rooms/guild-corner-loft-suite,/dining,/meetings,/history,/arts,/gallery').split(',')
const widths = opt('--widths', '1440,390').split(',').map(Number)
const throttle = Number(opt('--throttle', 4))
const network = Number(opt('--network', 10))
const flicks = Number(opt('--flicks', 16))
const FLICK = [4, 12, 30, 50, 60, 55, 48, 40, 33, 27, 22, 18, 14, 11, 9, 7, 5, 4, 3, 2, 2, 1, 1].map((delta) => delta * 2)

const probe = () => {
  const record = (window.__shake = { on: false, frames: [], layoutMs: 0, extraDropMs: 0, refreshes: 0, splitFrames: [] })
  const timed = (owner, name, getter) => {
    const descriptor = Object.getOwnPropertyDescriptor(owner, name)
    const original = getter ? descriptor.get : descriptor.value
    const wrapped = function (...rest) {
      if (!record.on) return original.apply(this, rest)
      const start = performance.now()
      const result = original.apply(this, rest)
      const spent = performance.now() - start
      if (spent > 0.5) {
        record.layoutMs += spent
        if (/extraDrop/.test(new Error().stack)) record.extraDropMs += spent
      }
      return result
    }
    Object.defineProperty(owner, name, getter ? { ...descriptor, get: wrapped } : { ...descriptor, value: wrapped })
  }
  timed(Element.prototype, 'getBoundingClientRect')
  timed(Element.prototype, 'getClientRects')
  timed(window, 'getComputedStyle')
  timed(HTMLElement.prototype, 'offsetHeight', true)
  timed(HTMLElement.prototype, 'offsetWidth', true)
  new PerformanceObserver((list) =>
    list.getEntries().forEach((entry) => {
      if (!record.on) return
      const split = entry.scripts.filter((script) => script.invoker === 'IntersectionObserverCallback').reduce((sum, script) => sum + script.duration, 0)
      if (split) record.splitFrames.push(split)
    }),
  ).observe({ type: 'long-animation-frame' })
  const hook = setInterval(() => {
    if (!window.ScrollTrigger?.addEventListener) return
    clearInterval(hook)
    window.ScrollTrigger.addEventListener('refreshInit', () => record.on && record.refreshes++)
  }, 2)
  const loop = (time) => {
    if (record.on) record.frames.push(time)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}

const browser = await chromium.launch({ headless: true })
const errors = []
for (const width of widths) {
  for (const path of pages) {
    const context = await browser.newContext({ viewport: { width, height: width > 500 ? 900 : 844 } })
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(`${width} ${path}: ${error.message}`))
    await page.addInitScript(probe)
    const cdp = await context.newCDPSession(page)
    if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle })
    if (network) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (network * 1e6) / 8, uploadThroughput: 1e6 })
    if (bundle) await page.route(/guild-hotel-webflow@[^/]+\/dist\/index\.js/, (route) => route.fulfill({ body: readFileSync(bundle), contentType: 'application/javascript' }))
    await page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 90000 })
    // A visitor starts scrolling almost at once, before every image has landed.
    await page.waitForTimeout(800)
    await page.mouse.move(width / 2, 400)
    await page.evaluate(() => (window.__shake.on = true))
    for (let flick = 0; flick < flicks; flick++) {
      for (const delta of FLICK) {
        await page.mouse.wheel(0, delta)
        await page.waitForTimeout(16)
      }
      // A pause between flicks, so gesture-driven sections (scrollEnlargeSnap) release.
      await page.waitForTimeout(400)
    }
    const record = await page.evaluate(() => ((window.__shake.on = false), window.__shake))
    const gaps = record.frames.slice(1).map((time, index) => time - record.frames[index])
    console.log(
      JSON.stringify({
        width,
        path,
        forcedLayoutMs: Math.round(record.layoutMs),
        extraDropLayoutMs: Math.round(record.extraDropMs),
        worstSplitFrameMs: Math.round(Math.max(0, ...record.splitFrames)),
        framesOver50: gaps.filter((gap) => gap > 50).length,
        refreshesWhileScrolling: record.refreshes,
      }),
    )
    await context.close()
  }
}
if (errors.length) console.log('PAGE ERRORS:\n' + [...new Set(errors)].join('\n'))
await browser.close()
