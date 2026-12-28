import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * Sticky tab bar (stickyTabs). V15 (23 Dec round 2): the pin ends at the
 * section the last tab links to, so /neighborhood's "map" tab after dining
 * turns active while the bar is still pinned and the bar fades after the map.
 * /happenings, /blog and /press keep the pin, active tab and fade at the
 * scroll positions measured on the code before V15. GSAP and Lenis load from
 * jsDelivr, so this needs network.
 *
 * Fixture geometry (sticky-tabs.html, 800px tall window): the bar's natural
 * bottom is 1024px down the page; pinned, it rests 2rem above the window
 * bottom (bottom edge at 768px) and fades over a quarter window once the
 * section after the pinned range comes into view.
 */

const PATH = '/tests/visual/fixtures/sticky-tabs.html'
const NAV_HEIGHT = 80
const PINNED_BOTTOM = 768

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/sticky-tabs.ts'],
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

const load = async (page: Page, pageName: string) => {
  await page.goto(`${origin}${PATH}?page=${pageName}`)
  await page.waitForTimeout(400)
}

const scrollTo = async (page: Page, top: number) => {
  await page.evaluate((target) => window.scrollTo(0, target), top)
  await page.waitForTimeout(200)
}

/** What a visitor sees of the bar: where its bottom edge sits, how opaque it is, which tab is current. */
// Headings on /blog and /press are short, so their tab turns current only while
// the heading crosses the reading line (40% down the window); the steps land there.
const barState = (page: Page) =>
  page.locator('[data-sticky-tabs="true"]').evaluate((bar) => ({
    bottom: Math.round(bar.getBoundingClientRect().bottom),
    opacity: Number(getComputedStyle(bar).opacity),
    active: bar.querySelector('a.is-active')?.textContent?.trim() ?? null,
  }))

type Expected = { scroll: number; bottom: number; opacity: number; active: string }

/** Scrolls down through each position in order and checks the bar there. */
const expectAlongTheWay = async (page: Page, steps: Expected[]) => {
  for (const step of steps) {
    await scrollTo(page, step.scroll)
    const state = await barState(page)
    const where = `at scroll ${step.scroll}`
    expect(Math.abs(state.bottom - step.bottom), `${where}: bar bottom ${state.bottom}, expected ${step.bottom}`).toBeLessThanOrEqual(2)
    expect(state.opacity, `${where}: bar opacity`).toBeCloseTo(step.opacity, 1)
    expect(state.active, `${where}: active tab`).toBe(step.active)
  }
}

for (const width of [390, 1440]) {
  test.describe(`at ${width}`, () => {
    test.use({ viewport: { width, height: 800 } })

    test.describe('neighborhood: tabs arts, landmarks, services, dining, map', () => {
      // Map section: 5000px to 5900px down the page; the FAQ section follows it.
      test('"map" turns active while the map is under the pinned bar, then the bar fades after the map', async ({ page }) => {
        await load(page, 'neighborhood')
        await expectAlongTheWay(page, [
          { scroll: 200, bottom: 824, opacity: 1, active: 'arts' },
          { scroll: 3600, bottom: PINNED_BOTTOM, opacity: 1, active: 'dining' },
          { scroll: 4300, bottom: PINNED_BOTTOM, opacity: 1, active: 'dining' },
          { scroll: 4800, bottom: PINNED_BOTTOM, opacity: 1, active: 'map' },
          { scroll: 5100, bottom: PINNED_BOTTOM, opacity: 1, active: 'map' },
          { scroll: 5200, bottom: 700, opacity: 0.5, active: 'map' },
          { scroll: 5400, bottom: 500, opacity: 0, active: 'map' },
        ])
      })

      test('scrolling back up from below the map brings the bar back with "map" active', async ({ page }) => {
        await load(page, 'neighborhood')
        await expectAlongTheWay(page, [
          { scroll: 4800, bottom: PINNED_BOTTOM, opacity: 1, active: 'map' },
          { scroll: 5400, bottom: 500, opacity: 0, active: 'map' },
        ])
        await scrollTo(page, 4900)
        const state = await barState(page)
        expect(state).toEqual({ bottom: PINNED_BOTTOM, opacity: 1, active: 'map' })
      })

      test('clicking "map" lands the map just under the nav', async ({ page }) => {
        await load(page, 'neighborhood')
        await scrollTo(page, 1000)
        await page.locator('[data-sticky-tabs="true"] a[href="#map"]').click()
        const mapTop = () => page.locator('#map').evaluate((map) => Math.round(map.getBoundingClientRect().top))
        await expect.poll(mapTop, { timeout: 6000 }).toBe(NAV_HEIGHT)
        await page.waitForTimeout(400)
        expect(await mapTop()).toBe(NAV_HEIGHT)
        expect((await barState(page)).active).toBe('map')
      })
    })

    // Positions below were measured on the code before V15 (pin, active tab and fade unchanged).
    test('happenings: last tab targets the last rendered card section; pin, active tab and fade as before', async ({ page }) => {
      await load(page, 'happenings')
      await expectAlongTheWay(page, [
        { scroll: 200, bottom: 824, opacity: 1, active: 'featured' },
        { scroll: 1000, bottom: PINNED_BOTTOM, opacity: 1, active: 'featured' },
        { scroll: 2100, bottom: PINNED_BOTTOM, opacity: 1, active: 'daily' },
        { scroll: 3000, bottom: PINNED_BOTTOM, opacity: 1, active: 'daily' },
        { scroll: 3100, bottom: 700, opacity: 0.5, active: 'daily' },
        { scroll: 3300, bottom: 500, opacity: 0, active: 'daily' },
      ])
    })

    test('blog: tabs target headings in the one card section; pin, active tab and fade as before', async ({ page }) => {
      await load(page, 'blog')
      await expectAlongTheWay(page, [
        { scroll: 200, bottom: 824, opacity: 1, active: 'news' },
        { scroll: 1500, bottom: PINNED_BOTTOM, opacity: 1, active: 'news' },
        { scroll: 1610, bottom: PINNED_BOTTOM, opacity: 1, active: 'culture' },
        { scroll: 2810, bottom: PINNED_BOTTOM, opacity: 1, active: 'guides' },
        { scroll: 3100, bottom: PINNED_BOTTOM, opacity: 1, active: 'guides' },
        { scroll: 3200, bottom: 700, opacity: 0.5, active: 'guides' },
        { scroll: 3400, bottom: 500, opacity: 0, active: 'guides' },
      ])
    })

    test('press: tabs target headings in the one card section, contact form after; pin, active tab and fade as before', async ({ page }) => {
      await load(page, 'press')
      await expectAlongTheWay(page, [
        { scroll: 200, bottom: 824, opacity: 1, active: 'press' },
        { scroll: 1900, bottom: PINNED_BOTTOM, opacity: 1, active: 'press' },
        { scroll: 2010, bottom: PINNED_BOTTOM, opacity: 1, active: 'design' },
        { scroll: 2700, bottom: PINNED_BOTTOM, opacity: 1, active: 'design' },
        { scroll: 2800, bottom: 700, opacity: 0.5, active: 'design' },
        { scroll: 2815, bottom: 685, opacity: 0.43, active: 'community' },
        { scroll: 2900, bottom: 600, opacity: 0, active: 'community' },
        { scroll: 3100, bottom: 400, opacity: 0, active: 'community' },
      ])
    })

    // 28 Dec 2026: Contact is only a jump link. The test above (same fixture) proves the pin, fade and active tab ignore it.
    test('press: "contact" lands on the form at once, keeps the active tab and holds while cards above grow', async ({ page }) => {
      await load(page, 'press')
      await scrollTo(page, 1000)
      const before = (await barState(page)).active
      const formTop = () => page.locator('#press-contact').evaluate((form) => Math.round(form.getBoundingClientRect().top))
      await page.locator('a[data-tab-jump]').click()
      expect(await formTop()).toBe(NAV_HEIGHT)
      expect(new URL(page.url()).hash).toBe('#press-contact')
      await page.evaluate(() => document.querySelectorAll<HTMLElement>('.article-card-staggered_item').forEach((card) => (card.style.height = '520px')))
      await expect.poll(formTop).toBe(NAV_HEIGHT)
      expect(await page.locator('a[data-tab-jump].is-active').count()).toBe(0)
      expect(before).toBe('press')
      await page.mouse.wheel(0, -500)
      await expect.poll(formTop).toBeGreaterThan(NAV_HEIGHT + 300)
    })
  })
}
