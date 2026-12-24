import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * Page load and scroll (ticket #176), offline fixture:
 * - the page scrolls from the first wheel input while an image is still
 *   loading (window.load has not fired);
 * - only text in or near the first screen is split up front, the rest is
 *   plain text until it nears the screen (splitting every block at load froze
 *   the main thread for seconds on the real pages);
 * - a block is split before it scrolls into view, and each reveal plays once;
 * - an underlined link's line arrives with its words, never before (LA1).
 * Needs the GSAP CDN tags, like the other fixtures.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/line-mask-lazy-split.html'

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/line-mask-lazy-split.ts', 'tests/visual/fixtures/line-mask-underline.ts'],
    bundle: true,
    outdir: 'tests/visual/fixtures',
    tsconfig: 'tsconfig.json',
    logLevel: 'silent',
  })
  const server = await context.serve({ servedir: '.', host: '127.0.0.1' })
  origin = `http://127.0.0.1:${server.port}`
})

test.afterAll(async () => {
  await context?.dispose()
})

/** Holds the image request open, so `window.load` never fires. */
const holdImageOpen = (page: Page) => page.route('**/never-finishes.png', () => undefined)

const isSplit = (page: Page, id: string) =>
  page.locator(`[data-fixture-reveal="${id}"]`).evaluate((element) => element.querySelector('div') !== null)

const splitCount = (page: Page) =>
  page.locator('[data-fixture-reveal]').evaluateAll(
    (elements) => elements.filter((element) => element.querySelector('div') !== null).length,
  )

test('scroll responds from the first wheel input, before the page has loaded', async ({ page }) => {
  await holdImageOpen(page)
  await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.fixtureReady === true)
  expect(await page.evaluate(() => document.readyState)).not.toBe('complete')

  await page.mouse.move(400, 300)
  await page.mouse.wheel(0, 600)
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 2000 }).toBeGreaterThan(300)
  expect(await page.evaluate(() => document.readyState)).not.toBe('complete')
})

test('only text near the first screen is split at load', async ({ page }) => {
  await holdImageOpen(page)
  await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.fixtureReady === true)
  await expect.poll(() => isSplit(page, 'hero')).toBe(true)
  // First screen plus one viewport ahead is a handful of blocks, never all 31.
  expect(await splitCount(page)).toBeLessThanOrEqual(6)
  expect(await isSplit(page, 'p30')).toBe(false)
})

test('an empty caption is never split or animated (stray gallery number, 24 Dec)', async ({ page }) => {
  await holdImageOpen(page)
  await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.fixtureReady === true)
  await expect.poll(() => isSplit(page, 'p1')).toBe(true)
  expect(await isSplit(page, 'empty')).toBe(false)
})

test('a block is split before it scrolls into view, and each reveal plays once', async ({ page }) => {
  await holdImageOpen(page)
  await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.fixtureReady === true)

  const farTop = await page.locator('[data-fixture-reveal="p20"]').evaluate((element) => element.getBoundingClientRect().top + window.scrollY)
  const viewport = page.viewportSize()?.height ?? 900
  // Stop one and a half screens above p20: not in view yet, but close enough to be split.
  await page.evaluate((top) => window.scrollTo(0, top), farTop - viewport * 1.5)
  await expect.poll(() => isSplit(page, 'p20')).toBe(true)
  expect(await page.evaluate(() => window.fixturePlays?.p20)).toBeUndefined()

  await page.evaluate(([top, height]) => window.scrollTo(0, top - height * 0.5), [farTop, viewport])
  await expect.poll(() => page.evaluate(() => window.fixturePlays?.p20)).toBe(1)
  await page.waitForTimeout(1800)
  const hidden = async () =>
    page.locator('[data-fixture-reveal="p20"] div div').evaluateAll(
      (words) => words.filter((word) => getComputedStyle(word).transform.replace(/[^\d.,-]/g, '').split(',').some((part, index) => index === 5 && Math.abs(Number(part)) > 1)).length,
    )
  expect(await hidden()).toBe(0)

  // Away and back: the block stays shown and its reveal does not run again.
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.evaluate(([top, height]) => window.scrollTo(0, top - height * 0.5), [farTop, viewport])
  await page.waitForTimeout(600)
  expect(await page.evaluate(() => window.fixturePlays?.p20)).toBe(1)
  expect(await hidden()).toBe(0)
})

test.describe('underlined links in masked text (LA1)', () => {
  type RevealId = 'once' | 'toggle'
  interface Frame {
    /** Share of the link piece's width its line covers, 0 to 1. */
    width: number
    /** How far the piece's first word has risen, 0 hidden to 1 in place. */
    risen: number
  }

  const open = async (page: Page) => {
    await page.goto(`${origin}/tests/visual/fixtures/line-mask-underline.html`)
    await page.waitForFunction(() => window.fixtureReveals !== undefined)
  }

  /** Samples every piece of the link's underline on each frame for `duration` ms (0: once), after an optional action. */
  const record = (page: Page, id: string, duration = 0, action?: 'play' | 'reverse') =>
    page.evaluate(
      ({ id, duration, action }) =>
        new Promise<Frame[]>((resolve) => {
          const frames: Frame[] = []
          const started = performance.now()
          const sample = () => {
            document.querySelectorAll(`[data-fixture-text="${id}"] [data-underline]`).forEach((line) => {
              const word = line.querySelector<HTMLElement>('div')
              const transform = word ? getComputedStyle(word).transform : 'none'
              const drop = transform === 'none' ? 0 : new DOMMatrix(transform).m42
              frames.push({
                width: parseFloat(getComputedStyle(line).backgroundSize) / 100,
                risen: word ? 1 - drop / word.offsetHeight : 1,
              })
            })
            if (performance.now() - started < duration) requestAnimationFrame(sample)
            else resolve(frames)
          }
          if (action === 'reverse') window.fixtureReveals!.toggle.reverse()
          else if (action) window.fixtureReveals![id as RevealId].play()
          sample()
        }),
      { id, duration, action },
    )

  const widths = async (page: Page, id: string) => (await record(page, id)).map(({ width }) => width)
  const play = (page: Page, id: RevealId) => record(page, id, 0, 'play')
  const early = (frames: Frame[]) => frames.filter(({ width, risen }) => width > 0 && risen < 0.4)

  const expectHidden = (page: Page, id: RevealId) =>
    expect.poll(async () => (await record(page, id)).every(({ width, risen }) => width === 0 && risen < 0)).toBe(true)
  const expectFull = (page: Page, id: string) =>
    expect
      .poll(async () => (await record(page, id)).every(({ width, risen }) => width === 1 && risen > 0.99), { timeout: 3000 })
      .toBe(true)

  for (const id of ['once', 'toggle'] as const) {
    test(`${id}: the line has no width before the reveal, follows its words and ends full`, async ({ page }) => {
      await open(page)
      await expectHidden(page, id)
      const frames = await record(page, id, 1500, 'play')
      expect(early(frames)).toEqual([])
      // It draws in, it does not pop in.
      expect(frames.some(({ width }) => width > 0.05 && width < 0.95)).toBe(true)
      await expectFull(page, id)
    })
  }

  test('reversing never leaves a line without its words, and playing again brings it back', async ({ page }) => {
    await open(page)
    await play(page, 'toggle')
    await expectFull(page, 'toggle')
    expect(early(await record(page, 'toggle', 1200, 'reverse'))).toEqual([])
    await expectHidden(page, 'toggle')
    await play(page, 'toggle')
    await expectFull(page, 'toggle')
  })

  for (const moment of ['before', 'during', 'after'] as const) {
    test(`a resize ${moment} the reveal leaves a full line on every row of a wrapped link`, async ({ page }) => {
      await open(page)
      await expectHidden(page, 'toggle')
      const rows = (await widths(page, 'toggle')).length
      expect(rows).toBeGreaterThan(1)
      const resize = async () => {
        await page.setViewportSize({ width: 300, height: 844 })
        await expect.poll(async () => (await widths(page, 'toggle')).length).toBeGreaterThan(rows)
      }

      if (moment === 'before') {
        await resize()
        await expectHidden(page, 'toggle')
      }
      await play(page, 'toggle')
      if (moment === 'during') await page.waitForTimeout(250)
      if (moment === 'after') await expectFull(page, 'toggle')
      if (moment !== 'before') await resize()
      await expectFull(page, 'toggle')
    })
  }

  test('after the reveal, hover still wipes the line out and draws it back', async ({ page }) => {
    // MUTATION: leave `animationName: 'none'` on the line after the reveal; the hover wipe then never runs.
    await open(page)
    await play(page, 'once')
    await expectFull(page, 'once')
    await page.locator('[data-fixture-text="once"] a').hover()
    const frames = await record(page, 'once', 1200)
    expect(Math.min(...frames.map(({ width }) => width))).toBeLessThan(0.2)
    await expectFull(page, 'once')
  })

  test('a pointer already resting on the link does not bring its line in early', async ({ page }) => {
    await open(page)
    await expectHidden(page, 'once')
    const box = (await page.locator('[data-fixture-text="once"] a').boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    expect(await page.locator('[data-fixture-text="once"] a').evaluate((link) => link.matches(':hover'))).toBe(true)
    expect(early(await record(page, 'once', 300))).toEqual([])
    expect(early(await record(page, 'once', 1500, 'play'))).toEqual([])
    await expectFull(page, 'once')
  })

  test('reduced motion, and text without a reveal, show words and line at once', async ({ page }) => {
    // MUTATION: drop the reduced-motion return in createLineMaskTimeline; the line then starts at zero width.
    await open(page)
    expect(await record(page, 'plain')).toEqual([{ width: 1, risen: 1 }])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    for (const id of ['once', 'toggle', 'plain']) expect(await record(page, id)).toEqual([{ width: 1, risen: 1 }])
  })

  test('the line takes the text colour when the page turns to night', async ({ page }) => {
    // MUTATION: write the line's `backgroundImage` inline in the reveal; it then keeps the day colour.
    await open(page)
    await play(page, 'once')
    await expectFull(page, 'once')
    await page.evaluate(() => document.body.classList.add('is-night'))
    const line = page.locator('[data-fixture-text="once"] [data-underline]')
    await expect(line).toHaveCSS('color', 'rgb(240, 230, 210)')
    await expect(line).toHaveCSS('background-image', /rgb\(240, 230, 210\)/)
  })
})
