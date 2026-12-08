// Headless check that wheel-scrolling past an embedded iframe stays smooth (C4, 8 Dec;
// docs/solutions/integration-issues/iframe-scroll-jitter-lenis-2026-12-08.md).
// Parks the pointer where the page's first iframe (OpenTable's booking widget on the dining pages) will pass under it,
// wheel-scrolls in trackpad-like flicks (the scroll-shake pattern), and reports, from timed frames:
//   wheelsOverIframe / wheelsReachedPage: wheel events sent while the pointer was over the iframe, and how many of
//     all sent wheels the page itself received (an iframe that catches the wheel swallows it);
//   stallsOverIframe: frames during a flick, pointer over the iframe, where scrollY did not move (stallsElsewhere is
//     the same count with the pointer off the iframe, the headless baseline);
//   jumps: frames whose step is over twice the median moving step; maxStepPx.
// Then, once scrolling stops, whether the iframe is clickable (elementFromPoint hits it, computed pointer-events).
// OpenTable's bot wall refuses headless Chrome's HTTP/2 requests, so opentable.com is fetched through Node.
// Usage: node scripts/iframe-scroll.mjs [--bundle dist/index.js] [--page /dining/garden-terrace] [--widths 1440,390] [--throttle 1] [--flicks 4]
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback)
const bundle = opt('--bundle', null)
const base = opt('--base', 'https://the-guild-hotel-c34e71.webflow.io')
const path = opt('--page', '/dining/garden-terrace')
const widths = opt('--widths', '1440,390').split(',').map(Number)
const throttle = Number(opt('--throttle', 1))
const flicks = Number(opt('--flicks', 4))
const FLICK = [4, 12, 30, 50, 60, 55, 48, 40, 33, 27, 22, 18, 14, 11, 9, 7, 5, 4, 3, 2, 2, 1, 1]
const BROWSER_AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const DROPPED_HEADERS = /^(content-encoding|content-length|transfer-encoding)$/i

const proxyThroughNode = async (route) => {
  try {
    const upstream = await fetch(route.request().url(), { headers: { 'user-agent': BROWSER_AGENT, accept: '*/*' }, signal: AbortSignal.timeout(20000) })
    const headers = Object.fromEntries([...upstream.headers].filter(([name]) => !DROPPED_HEADERS.test(name)))
    await route.fulfill({ status: upstream.status, headers, body: Buffer.from(await upstream.arrayBuffer()) })
  } catch {
    await route.abort()
  }
}

const probe = () => {
  const record = (window.__iframeScroll = { on: false, inFlick: false, frames: [], wheelsReachedPage: 0, pointer: { x: 0, y: 0 } })
  const pointerOverIframe = () => {
    const iframe = document.querySelector('iframe')
    if (!iframe) return false
    const rect = iframe.getBoundingClientRect()
    return record.pointer.x >= rect.left && record.pointer.x <= rect.right && record.pointer.y >= rect.top && record.pointer.y <= rect.bottom
  }
  record.pointerOverIframe = pointerOverIframe
  window.addEventListener('wheel', () => record.on && record.wheelsReachedPage++, { capture: true, passive: true })
  const loop = (time) => {
    if (record.on) record.frames.push({ time, scrollY: window.scrollY, overIframe: pointerOverIframe(), inFlick: record.inFlick })
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}

const median = (values) => {
  const sorted = [...values].sort((first, second) => first - second)
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0
}

const browser = await chromium.launch({ headless: true })

/** Opens the page with the probe, the bundle swap and the OpenTable proxy, and waits for the late iframe. */
const openPage = async (width, height) => {
  const context = await browser.newContext({ viewport: { width, height } })
  await context.route(/opentable\.com/, proxyThroughNode)
  const page = await context.newPage()
  await page.addInitScript(probe)
  const cdp = await context.newCDPSession(page)
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  if (bundle) await page.route(/guild-hotel-webflow@[^/]+\/dist\/index\.js/, (route) => route.fulfill({ body: readFileSync(bundle), contentType: 'application/javascript' }))
  await page.goto(base + path, { waitUntil: 'load', timeout: 90000 })
  await page.waitForFunction(() => document.querySelector('iframe')?.getBoundingClientRect().height > 50, null, { timeout: 30000 })
  return { context, page }
}

for (const width of widths) {
  const height = width > 500 ? 900 : 844
  const { context, page } = await openPage(width, height)
  // Iframe just below the fold, pointer over the column it will scroll through.
  const start = await page.evaluate((viewportHeight) => {
    const rect = document.querySelector('iframe').getBoundingClientRect()
    window.scrollTo(0, rect.top + window.scrollY - viewportHeight + 40)
    return { pointerX: Math.round(rect.left + rect.width / 2) }
  }, height)
  await page.waitForTimeout(1500)
  const pointerY = Math.round(height / 2)
  await page.mouse.move(start.pointerX, pointerY)
  await page.evaluate(({ x, y }) => Object.assign(window.__iframeScroll, { pointer: { x, y }, on: true }), { x: start.pointerX, y: pointerY })
  let wheelsSent = 0
  let wheelsOverIframe = 0
  for (let flick = 0; flick < flicks; flick++) {
    await page.evaluate(() => (window.__iframeScroll.inFlick = true))
    for (const delta of FLICK) {
      if (await page.evaluate(() => window.__iframeScroll.pointerOverIframe())) wheelsOverIframe++
      await page.mouse.wheel(0, delta)
      wheelsSent++
      await page.waitForTimeout(16)
    }
    await page.evaluate(() => (window.__iframeScroll.inFlick = false))
    await page.waitForTimeout(400)
  }
  const record = await page.evaluate(() => ((window.__iframeScroll.on = false), { frames: window.__iframeScroll.frames, wheelsReachedPage: window.__iframeScroll.wheelsReachedPage }))
  const steps = record.frames.slice(1).map((frame, index) => ({ ...frame, step: Math.abs(frame.scrollY - record.frames[index].scrollY) }))
  const movingMedian = median(steps.filter((frame) => frame.step > 0).map((frame) => frame.step))
  await context.close()
  // Once Lenis has stopped, the iframe must take clicks again. Fresh load, jump to the widget, one short wheel scroll:
  // the sequence that left Lenis 1.3.4 in isScrolling 'native' with velocity 0 (see isReallyScrolling).
  const clickCheck = await openPage(width, height)
  await clickCheck.page.locator('section:has(iframe)').first().scrollIntoViewIfNeeded()
  await clickCheck.page.mouse.wheel(0, 40)
  await clickCheck.page.waitForTimeout(2500)
  const clickable = await clickCheck.page.evaluate(() => {
    const iframe = document.querySelector('iframe')
    const rect = iframe.getBoundingClientRect()
    return {
      elementFromPointIsIframe: document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2) === iframe,
      pointerEvents: getComputedStyle(iframe).pointerEvents,
      inlinePointerEvents: iframe.style.pointerEvents,
    }
  })
  console.log(
    JSON.stringify({
      width,
      path,
      bundle: bundle ?? 'staging',
      wheelsSent,
      wheelsOverIframe,
      wheelsReachedPage: record.wheelsReachedPage,
      framesOverIframe: steps.filter((frame) => frame.inFlick && frame.overIframe).length,
      stallsOverIframe: steps.filter((frame) => frame.inFlick && frame.overIframe && frame.step === 0).length,
      framesElsewhere: steps.filter((frame) => frame.inFlick && !frame.overIframe).length,
      stallsElsewhere: steps.filter((frame) => frame.inFlick && !frame.overIframe && frame.step === 0).length,
      jumps: steps.filter((frame) => frame.step > movingMedian * 2 && frame.step > 20).length,
      maxStepPx: Math.round(Math.max(0, ...steps.map((frame) => frame.step))),
      scrolledPx: Math.round(record.frames.at(-1).scrollY - record.frames[0].scrollY),
      ...clickable,
    }),
  )
  await clickCheck.context.close()
}
await browser.close()
