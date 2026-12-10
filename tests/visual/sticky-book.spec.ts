import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * GM1 (Trello round 9 Dec). The Sticky Book component, any element with
 * `data-sticky-book`: phones only, hidden at the top, docked bottom centre
 * after the hero's height of scroll, hidden over the booking CTA and footer,
 * back on scroll up, never shown at desktop widths, opens the booking dialog.
 * Needs network for GSAP from jsDelivr.
 */

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/sticky-book.ts'],
    bundle: true,
    outdir: 'tests/visual/fixtures',
    tsconfig: 'tsconfig.json',
    logLevel: 'silent',
  })
  const server = await context.serve({ servedir: '.', host: '127.0.0.1' })
  origin = `http://127.0.0.1:${server.port}`
})

test.afterAll(async () => {
  await context.dispose()
})

const stickyBook = (page: Page) => page.locator('[data-sticky-book]')

const isOnScreen = (page: Page) =>
  page.evaluate(() => {
    const element = document.querySelector<HTMLElement>('[data-sticky-book]')!
    const rect = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    if (style.visibility === 'hidden' || Number(style.opacity) < 0.95) return false
    if (rect.top < 0 || rect.bottom > window.innerHeight || rect.left < 0 || rect.right > window.innerWidth) return false
    return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === element
  })

const scrollTo = async (page: Page, top: number) => {
  await page.evaluate((target) => window.scrollTo(0, target), top)
  await page.waitForTimeout(700)
}

const sectionTop = (page: Page, selector: string) =>
  page.evaluate((target) => document.querySelector(target)!.getBoundingClientRect().top + window.scrollY, selector)

const loadFixture = async (page: Page, consoleErrors: string[]) => {
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => consoleErrors.push(error.message))
  await page.goto(`${origin}/tests/visual/fixtures/sticky-book.html`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
}

test.describe('GM1 sticky Book at 390px', () => {
  test.use({ viewport: { width: 390, height: 700 }, hasTouch: true })
  let consoleErrors: string[] = []

  test.beforeEach(async ({ page }) => {
    consoleErrors = []
    await loadFixture(page, consoleErrors)
  })

  test('hidden at the top of the page', async ({ page }) => {
    await expect(stickyBook(page)).toHaveCSS('visibility', 'hidden')
  })

  test('docked bottom centre after scrolling the hero height', async ({ page }) => {
    await scrollTo(page, 100)
    await expect(stickyBook(page)).toHaveCSS('visibility', 'hidden')
    await scrollTo(page, 900)
    expect(await isOnScreen(page)).toBe(true)
    const placement = await page.evaluate(() => {
      const rect = document.querySelector('[data-sticky-book]')!.getBoundingClientRect()
      return {
        centreOffset: Math.abs(rect.x + rect.width / 2 - window.innerWidth / 2),
        bottomGap: window.innerHeight - rect.bottom,
      }
    })
    expect(placement.centreOffset).toBeLessThan(2)
    expect(placement.bottomGap).toBeLessThan(40)
  })

  test('hidden over the booking CTA and footer, back on scroll up', async ({ page }) => {
    const endTop = await sectionTop(page, '.section_cta-booking-newsletter')
    await scrollTo(page, endTop - 700 + 100)
    await expect(stickyBook(page)).toHaveCSS('visibility', 'hidden')
    await scrollTo(page, endTop - 700 - 300)
    expect(await isOnScreen(page)).toBe(true)
  })

  test('hidden again when scrolling back to the top', async ({ page }) => {
    await scrollTo(page, 900)
    expect(await isOnScreen(page)).toBe(true)
    await scrollTo(page, 0)
    await expect(stickyBook(page)).toHaveCSS('visibility', 'hidden')
  })

  test('tapping it opens the booking dialog, and the hero Book button stays in the hero', async ({ page }) => {
    await scrollTo(page, 900)
    await stickyBook(page).tap()
    await expect(page.locator('#book')).toHaveClass(/is-open/)
    const heroInHero = await page.evaluate(
      () => document.querySelector('[data-hero-book]')!.closest('.section_hero') !== null,
    )
    expect(heroInHero).toBe(true)
  })

  test('no console errors', async () => {
    expect(consoleErrors).toEqual([])
  })
})

test.describe('GM1 sticky Book on tablet and desktop', () => {
  for (const width of [1440, 992]) {
    test(`absent at ${width}px at every scroll position`, async ({ page }) => {
      // MUTATION: a build that docks the button on every width (the phone-only guard removed) shows it after the first scroll and fails this test.
      await page.setViewportSize({ width, height: 700 })
      await loadFixture(page, [])
      for (const top of [0, 900, 2000]) {
        await scrollTo(page, top)
        await expect(stickyBook(page)).toHaveCSS('visibility', 'hidden')
      }
    })
  }
})
