import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/** Floating day and night pill (Stephen, 10 Dec): clear of bottom menus and docked buttons, hidden over galleries and closing sections. Needs network for GSAP. */

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/day-night-picker.ts'],
    bundle: true,
    outdir: 'tests/visual/fixtures',
    tsconfig: 'tsconfig.json',
    logLevel: 'silent',
  })
  const server = await context.serve({ servedir: '.', host: '127.0.0.1' })
  origin = `http://127.0.0.1:${server.port}`
})
test.afterAll(async () => context.dispose())

const pill = (page: Page) => page.locator('[data-day-night-picker]')
const scrollTo = async (page: Page, top: number) => {
  await page.evaluate((y) => window.scrollTo(0, y), top)
  await page.waitForTimeout(600)
}
const setClass = async (page: Page, selector: string, name: string, on: boolean) => {
  await page.evaluate(([s, n, o]) => document.querySelector(s as string)!.classList.toggle(n as string, o as boolean), [selector, name, on])
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')))
  await page.waitForTimeout(600)
}
const gapBelow = (page: Page) => pill(page).evaluate((element) => Math.round(innerHeight - element.getBoundingClientRect().bottom))

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 700 } })
  test.beforeEach(async ({ page }) => {
    await page.goto(`${origin}/tests/visual/fixtures/day-night-picker.html`, { waitUntil: 'networkidle' })
  })

  test('hidden on the hero, shown after a short scroll', async ({ page }) => {
    await expect(pill(page)).toHaveCSS('visibility', 'hidden')
    await scrollTo(page, 1200)
    await expect(pill(page)).toHaveCSS('visibility', 'visible')
    expect(await gapBelow(page)).toBe(20)
  })

  for (const selector of ['.tab-pills-intro_tabs', '.docked']) {
    test(`sits above ${selector} and comes back down`, async ({ page }) => {
      await scrollTo(page, 1200)
      await setClass(page, selector, 'show', true)
      expect(await gapBelow(page)).toBe(20 + 40 + 12)
      await setClass(page, selector, 'show', false)
      expect(await gapBelow(page)).toBe(20)
    })
  }

  test('hidden while the bottom menu is open', async ({ page }) => {
    await scrollTo(page, 1200)
    await setClass(page, '.tab-pills-intro_tabs', 'show', true)
    await setClass(page, '.tab-pills-intro_tabs', 'is-open', true)
    await expect(pill(page)).toHaveCSS('visibility', 'hidden')
    await setClass(page, '.tab-pills-intro_tabs', 'is-open', false)
    await expect(pill(page)).toHaveCSS('visibility', 'visible')
  })

  test('hidden over the gallery board and the booking section', async ({ page }) => {
    await scrollTo(page, 3100)
    await expect(pill(page)).toHaveCSS('visibility', 'hidden')
    await scrollTo(page, 4100)
    await expect(pill(page)).toHaveCSS('visibility', 'visible')
    await scrollTo(page, 7200)
    await expect(pill(page)).toHaveCSS('visibility', 'hidden')
  })

  test('hidden while the History images come together, back once its caption has finished animating', async ({ page }) => {
    const setCaption = (on: boolean) =>
      page.evaluate((shown) => {
        document.querySelector('[data-history-collapse]')!.toggleAttribute('data-history-collapse-done', shown)
        if (shown) window.dispatchEvent(new Event('history-collapse-done'))
      }, on)
    await scrollTo(page, 5100)
    await expect(pill(page)).toHaveCSS('visibility', 'hidden')
    // Long after the last scroll: the signal alone brings it back.
    await page.waitForTimeout(1500)
    await setCaption(true)
    await expect(pill(page)).toHaveCSS('visibility', 'visible')
    await setCaption(false)
    await scrollTo(page, 5100)
    await expect(pill(page)).toHaveCSS('visibility', 'hidden')
    await scrollTo(page, 6100)
    await expect(pill(page)).toHaveCSS('visibility', 'visible')
  })
})

test('never shown on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 992, height: 700 })
  await page.goto(`${origin}/tests/visual/fixtures/day-night-picker.html`, { waitUntil: 'networkidle' })
  await scrollTo(page, 1200)
  await expect(pill(page)).toBeHidden()
})
