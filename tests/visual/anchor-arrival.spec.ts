import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * E3 (#843): a same-page link to a section far down the page arrives within a
 * second and rests clear of the fixed nav, even when content above the target
 * gains height after the scroll has started (lazy images, a late embed).
 * GSAP and Lenis load from jsDelivr, so this needs network.
 */

const PATH = '/tests/visual/fixtures/anchor-arrival.html'
const NAV_HEIGHT = 80
const ARRIVAL_SECONDS = 1

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/anchor-arrival.ts'],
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

/** Gap between the target top and the nav bottom, read in the page. */
const gapBelowNav = (page: Page) =>
  page.locator('#target').evaluate((section, navHeight) => section.getBoundingClientRect().top - navHeight, NAV_HEIGHT)

for (const width of [390, 1440]) {
  test.describe(`at ${width}`, () => {
    test.use({ viewport: { width, height: 800 } })

    test('a long link arrives within a second and rests clear of the nav', async ({ page }) => {
      await page.goto(`${origin}${PATH}`)
      await page.locator('#go').click()
      const startedAt = Date.now()
      await expect.poll(() => gapBelowNav(page).then(Math.abs), { timeout: 6000, intervals: [25] }).toBeLessThanOrEqual(4)
      const secondsToArrive = (Date.now() - startedAt) / 1000
      console.log(`anchor-arrival ${width}: arrived in ${secondsToArrive.toFixed(2)}s`)
      expect(secondsToArrive).toBeLessThan(ARRIVAL_SECONDS)
      // It stays there once the late content has settled.
      await page.waitForTimeout(800)
      const gap = await gapBelowNav(page)
      console.log(`anchor-arrival ${width}: final gap ${gap}px`)
      expect(gap).toBeGreaterThanOrEqual(-1)
      expect(gap).toBeLessThanOrEqual(4)
    })
  })
}
