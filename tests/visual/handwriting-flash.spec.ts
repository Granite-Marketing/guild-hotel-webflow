import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

// Handwriting headings never show before their drawing starts (Stephen, 28 Dec 2026). Runs the real site stylesheet
// (reveal-prehide.css) and the real scriptReveal, with the bundle arriving late. Also runs in WebKit (WEBKIT=1).
const LIBRARIES = ['gsap', 'ScrollTrigger', 'SplitText'].map((name) => `https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/${name}.min.js`)
const FAILSAFE = 3000

let head = ''
let bundle = ''
test.beforeAll(async () => {
  const result = await esbuild.build({
    stdin: { contents: `import { keepReadHeadings, scriptReveal } from './src/utils/scriptReveal'; gsap.registerPlugin(ScrollTrigger, SplitText); keepReadHeadings(); window.growPage?.(); scriptReveal(); document.documentElement.classList.add('reveal-ready'); window.started = true`, resolveDir: process.cwd() },
    bundle: true, write: false, tsconfig: 'tsconfig.json',
  })
  bundle = result.outputFiles[0].text
  const css = await esbuild.build({ entryPoints: ['src/site.css'], bundle: true, write: false })
  // Webflow's own head script adds w-mod-js before the first paint.
  head = `<script>document.documentElement.className += ' w-mod-js'</script><style>${css.outputFiles[0].text}</style>`
})

interface Frame { id: string; seen: number; height: number }
declare global { interface Window { frames: Frame[]; started?: boolean; growPage?: () => void } }

/** Every frame: how much of each heading a visitor can read, 0 to 1. */
const record = () => {
  window.frames = []
  const frame = () => {
    document.querySelectorAll<HTMLElement>('[id^=heading]').forEach((heading) => {
      const line = heading.querySelector<HTMLElement>('div')
      const right = line && getComputedStyle(line).clipPath.match(/inset\(\S+ (-?[\d.]+)%/)
      const drawn = right ? Math.min(1, Math.max(0, (100 - Number(right[1])) / 110)) : 1
      window.frames.push({ id: heading.id, seen: Number(getComputedStyle(heading).opacity) * drawn, height: heading.offsetHeight })
    })
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

const open = async (page: Page, { bundleAfter = 700, libraries = true, slowFont = false } = {}) => {
  const late = bundleAfter === Infinity ? '' : `<script>setTimeout(function(){var s=document.createElement('script');s.src='/bundle.js';document.body.append(s)},${bundleAfter})</script>`
  await page.route('https://guild.test/**', (route) => {
    if (route.request().url().endsWith('/bundle.js')) return route.fulfill({ contentType: 'text/javascript', body: bundle })
    if (route.request().url().endsWith('.woff2')) return new Promise((resolve) => setTimeout(resolve, 1800)).then(() => route.abort())
    return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta name="viewport" content="width=device-width">${head}
      <style>${slowFont ? "@font-face{font-family:'Morello Pen';src:url(/late.woff2)}" : ''}body{margin:0}h2,p{font:60px 'Morello Pen',serif;margin:0}</style></head><body>
      <div style="height:200px"></div><h2 id="heading-first" class="text-style-script">Request for Proposal</h2>
      <div role="dialog"><h2 id="heading-skipped" class="text-style-script">Skipped</h2></div><div style="height:2000px"></div><p id="heading-below" class="cta-script-centered-dark_heading">Come and stay</p><div style="height:2000px"></div>
      ${libraries ? LIBRARIES.map((source) => `<script src="${source}"></script>`).join('') : ''}${late}</body></html>` })
  })
  await page.addInitScript(record)
  await page.goto('https://guild.test/')
}
const seen = (page: Page, id = 'heading-first') => page.evaluate((heading) => window.frames.filter((frame) => frame.id === heading).map((frame) => frame.seen), id)
const settled = (page: Page, id = 'heading-first') => expect.poll(async () => (await seen(page, id)).at(-1), { timeout: 6000 }).toBeGreaterThan(0.99)
/** The text only ever grows into view: any drop means it showed and then vanished. */
const drops = (values: number[]) => values.filter((value, index) => index > 0 && value < values[index - 1] - 0.001)

for (const width of [390, 1440]) {
  // MUTATION: without the head rule, or with scriptReveal hiding by itself, the first frames read 1 and then drop to 0.
  test(`the heading is never readable before it draws, and nothing moves, at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await open(page)
    await settled(page)
    const values = await seen(page)
    expect(values[0]).toBe(0)
    expect(drops(values)).toEqual([])
    expect(values.some((value) => value > 0.05 && value < 0.95)).toBe(true) // it draws, it does not pop in
    expect(new Set(await page.evaluate(() => window.frames.filter((frame) => frame.id === 'heading-first').map((frame) => frame.height))).size).toBe(1)
  })
}

// MUTATION: without the .script-line clip rule, the lines SplitText makes again when the font lands show whole.
test('a font that lands while the heading draws does not flash it', async ({ page }) => {
  await open(page, { bundleAfter: 100, slowFont: true })
  await page.waitForFunction(() => window.started)
  await settled(page)
  expect((await seen(page))[0]).toBe(0)
  expect(drops(await seen(page))).toEqual([])
})

test('a heading the script skips is never left hidden', async ({ page }) => {
  await open(page)
  expect(await seen(page, 'heading-skipped')).not.toContain(0)
})

test('a heading further down waits hidden, draws on arrival, goes when scrolled back above, and survives a resize', async ({ page }) => {
  await open(page)
  await settled(page)
  expect(Math.max(...(await seen(page, 'heading-below')))).toBe(0)
  await page.locator('#heading-below').scrollIntoViewIfNeeded()
  await settled(page, 'heading-below')
  expect(drops(await seen(page, 'heading-below'))).toEqual([])
  await page.setViewportSize({ width: 320, height: 844 })
  await page.waitForTimeout(500)
  await settled(page, 'heading-below')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(async () => (await seen(page, 'heading-below')).at(-1), { timeout: 6000 }).toBeLessThan(0.01)
})

test('the text appears if the main script never loads', async ({ page }) => {
  await open(page, { bundleAfter: Infinity, libraries: false })
  await expect(page.locator('#heading-first')).toHaveCSS('opacity', '0')
  await expect(page.locator('#heading-first')).toHaveCSS('opacity', '1', { timeout: FAILSAFE + 2000 })
  await expect(page.locator('#heading-below')).toHaveCSS('opacity', '1')
})

test('a script that arrives after the fail-safe never takes the text away again', async ({ page }) => {
  await open(page, { bundleAfter: FAILSAFE + 700 })
  await page.waitForFunction(() => window.started, null, { timeout: 12000 })
  await page.waitForTimeout(1000)
  const values = await seen(page)
  expect(values.at(-1)).toBe(1)
  expect(drops(values)).toEqual([])
})

// Live on /meetings#request-for-proposal: pins added at start-up push the heading off screen, then the page lands on it again.
// MUTATION: reading the headings inside scriptReveal, after the page has grown, turns this red.
test('nor when start-up makes the page longer above the heading', async ({ page }) => {
  await page.addInitScript(() => {
    window.growPage = () => {
      document.documentElement.style.overflowAnchor = 'none'
      document.body.style.paddingTop = '3000px'
      requestAnimationFrame(() => window.scrollTo(0, 3000))
    }
  })
  await open(page, { bundleAfter: FAILSAFE + 700 })
  await page.waitForFunction(() => window.started, null, { timeout: 12000 })
  await page.waitForTimeout(1000)
  expect(drops(await seen(page))).toEqual([])
})

test('reduced motion shows the text straight away', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await page.waitForFunction(() => window.started)
  expect(Math.min(...(await seen(page)))).toBe(1)
})

test('with JavaScript off the text shows', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.setContent(`<html><head>${head}</head><body><h2 class="text-style-script">Request for Proposal</h2></body></html>`)
  await expect(page.locator('h2')).toHaveCSS('opacity', '1')
  await context.close()
})
