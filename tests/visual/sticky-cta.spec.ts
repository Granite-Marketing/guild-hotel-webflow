import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'
import { RESERVE_PHONE_SHOW_AFTER } from '../../src/utils/stickyCta'

/**
 * stickyCta (M21, M22, Stephen 17 Nov): on desktop the Reserve a table button
 * docks at its own spot under the hero copy from first load; on phones it is
 * hidden at the top and shows docked after a short scroll (it covered the copy
 * or was cropped at the screen edge). It stays docked while scrolling, hides
 * once "Other dining options" comes into view, and returns on scrolling back.
 *
 * Serves the repo root with esbuild (fixture entry built in memory). GSAP
 * loads from jsDelivr, so this needs network.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/sticky-cta.html'

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/sticky-cta.ts'],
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

const button = (page: Page) => page.locator('[data-reserve]')

/** The button is inside the viewport, painted, and the topmost thing at its centre. */
const isOnScreen = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-reserve]')!
    const rect = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    if (style.visibility === 'hidden' || Number(style.opacity) < 0.95) return false
    if (rect.top < 0 || rect.bottom > window.innerHeight) return false
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
    return hit === el
  })

const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((top) => window.scrollTo(0, top), y)
  await page.waitForTimeout(700)
}

const sectionTop = (page: Page, selector: string) =>
  page.evaluate((sel) => document.querySelector(sel)!.getBoundingClientRect().top + window.scrollY, selector)

for (const viewport of [
  { width: 390, height: 700 },
  { width: 1440, height: 700 },
]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport })

    test.beforeEach(async ({ page }) => {
      await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(900)
    })

    if (viewport.width >= 768) {
      test('is docked at its own spot on first load, before any scroll', async ({ page }) => {
        expect(await page.evaluate(() => window.scrollY)).toBe(0)
        await expect(button(page)).toHaveAttribute('data-sticky-cta-docked', '')
        expect(await isOnScreen(page)).toBe(true)
      })
    } else {
      test('is hidden at the top and shows docked after a short scroll', async ({ page }) => {
        expect(await page.evaluate(() => window.scrollY)).toBe(0)
        await expect(button(page)).toHaveCSS('visibility', 'hidden')

        await scrollTo(page, RESERVE_PHONE_SHOW_AFTER + 80)
        await expect(button(page)).toHaveAttribute('data-sticky-cta-docked', '')
        expect(await isOnScreen(page)).toBe(true)
      })
    }

    test('stays on screen above later z-indexed sections while scrolling', async ({ page }) => {
      await scrollTo(page, 500)
      expect(await isOnScreen(page)).toBe(true)
    })

    test('hides at "Other dining options" and returns on scrolling back up', async ({ page }) => {
      const endTop = await sectionTop(page, '.section_card-carousel-header-left')
      await scrollTo(page, endTop - viewport.height + 100)
      await expect(button(page)).toHaveCSS('opacity', '0')
      await expect(button(page)).toHaveCSS('visibility', 'hidden')

      await scrollTo(page, endTop - viewport.height - 300)
      await expect(button(page)).toHaveCSS('opacity', '1')
      expect(await isOnScreen(page)).toBe(true)
    })

    test('keeps its docked position after the inline style is rewritten and the page refreshes', async ({ page }) => {
      // Phones show the button only past the short scroll, so start there.
      if (viewport.width < 768) await scrollTo(page, RESERVE_PHONE_SHOW_AFTER + 80)
      await page.evaluate(() => {
        document.querySelector<HTMLElement>('[data-reserve]')!.removeAttribute('style')
        window.ScrollTrigger.refresh()
      })
      await page.waitForTimeout(300)
      await expect(button(page)).toHaveAttribute('data-sticky-cta-docked', '')
      expect(await isOnScreen(page)).toBe(true)
    })
  })
}

// Stephen 16 Dec: the Rooms hero left empty photo under its copy where the button's slot was kept.
for (const width of [390, 800, 1440]) {
  test(`delayAllWidths at ${width}px: no slot in the hero, shows docked after a short scroll, hides again at the top`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto(`${origin}${FIXTURE_PATH}?delay-all-widths`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(900)
    await expect(button(page)).toHaveCSS('visibility', 'hidden')
    // Not just empty: an empty footer still takes the flex gap under the copy.
    await expect(page.locator('.hero_footer')).toHaveCSS('display', 'contents')

    await scrollTo(page, RESERVE_PHONE_SHOW_AFTER + 80)
    expect(await isOnScreen(page)).toBe(true)

    await scrollTo(page, 0)
    await expect(button(page)).toHaveCSS('visibility', 'hidden')
  })
}
