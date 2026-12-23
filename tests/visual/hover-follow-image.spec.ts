import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * Hover follow image (V21, V22): "why teams choose the Guild" on the Legal
 * Corporates template. Offline fixture with the staging markup and classes,
 * running the real hoverFollowImage module. The floating photo is each
 * item's own photo, in a frame the module makes itself.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/hover-follow-image.html'
const ITEM = '[data-hover-image-item]'
const FRAME = '[data-hover-image-frame]'
const LEGACY_FIGURE = '[data-test="legacy-figure"]'

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/hover-follow-image.ts'],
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

const load = async (page: Page, width: number, query = '') => {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(`${origin}${FIXTURE_PATH}${query}`, { waitUntil: 'load' })
  await page.waitForFunction(() => (window as unknown as { fixtureReady?: boolean }).fixtureReady === true)
  await page.locator('[data-test="zone"]').scrollIntoViewIfNeeded()
}

// What a visitor sees: rendered, not hidden, not transparent, with a box.
const isShown = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const element = document.querySelector(target)
    if (!element) return false
    const style = getComputedStyle(element)
    const box = element.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0.9 && box.width > 0 && box.height > 0
  }, selector)

const anyFloatingPhotoShown = async (page: Page) => (await isShown(page, FRAME)) || (await isShown(page, LEGACY_FIGURE))

const itemPhoto = (page: Page, index: number) =>
  page
    .locator(ITEM)
    .nth(index)
    .locator('img')
    .evaluate((image: HTMLImageElement) => ({ src: image.src, alt: image.alt }))

const framePhoto = (page: Page) =>
  page.locator(`${FRAME} img`).evaluate((image: HTMLImageElement) => ({ src: image.src, alt: image.alt }))

const hoverItem = async (page: Page, index: number) => {
  const box = await page.locator(ITEM).nth(index).locator('p').first().boundingBox()
  if (!box) throw new Error(`item ${index} has no box`)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 })
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test.describe('desktop at 1440', () => {
  test('hovering each item shows that item\'s own photo, never the typed address', async ({ page }) => {
    await load(page, 1440)
    const itemCount = await page.locator(ITEM).count()
    expect(itemCount).toBe(8)
    for (let index = 0; index < itemCount; index += 1) {
      await hoverItem(page, index)
      await expect.poll(() => isShown(page, FRAME)).toBe(true)
      expect(await framePhoto(page)).toEqual(await itemPhoto(page, index))
    }
    // The first item still carries an old typed address and alt; neither is used.
    await hoverItem(page, 0)
    await expect.poll(() => framePhoto(page).then((photo) => photo.src)).toContain('central-courthouse')
    expect((await framePhoto(page)).alt).toBe("The Guild Hotel's historic stone facade and entrance")
  })

  test('changing an item\'s photo changes what its hover shows', async ({ page }) => {
    await load(page, 1440)
    const replacement =
      'https://cdn.prod.website-files.com/6ad6405eae8eac6d7b7c41a3/6ad66ff96684c3e22ea4e1af_3a8a13fffa6bb106dd00f736e22e0aae384f5bda.png'
    await page.locator(ITEM).nth(2).locator('img').evaluate((image: HTMLImageElement, source) => {
      image.src = source
      image.alt = 'Replaced photo'
    }, replacement)
    await hoverItem(page, 2)
    await expect.poll(() => isShown(page, FRAME)).toBe(true)
    expect(await framePhoto(page)).toEqual({ src: replacement, alt: 'Replaced photo' })
  })

  test('the photo follows the pointer and hides when the pointer leaves the items', async ({ page }) => {
    await load(page, 1440)
    const pointer = await hoverItem(page, 4)
    await expect.poll(() => isShown(page, FRAME)).toBe(true)
    await expect
      .poll(async () => {
        const box = await page.locator(FRAME).boundingBox()
        if (!box) return Infinity
        return Math.hypot(box.x + box.width / 2 - pointer.x, box.y + box.height / 2 - pointer.y)
      })
      .toBeLessThan(4)
    // Portrait frame, the size of the old Designer figure (377 x 486).
    const frameBox = await page.locator(FRAME).boundingBox()
    expect(Math.round(frameBox?.width ?? 0)).toBe(377)
    expect(Math.round(frameBox?.height ?? 0)).toBe(486)
    await page.mouse.move(5, 5)
    await expect.poll(() => isShown(page, FRAME)).toBe(false)
  })

  test('the old shared hover figure is never shown', async ({ page }) => {
    await load(page, 1440)
    expect(await isShown(page, LEGACY_FIGURE)).toBe(false)
    await hoverItem(page, 1)
    await expect.poll(() => isShown(page, FRAME)).toBe(true)
    expect(await isShown(page, LEGACY_FIGURE)).toBe(false)
  })

  test('with no shared figure in the markup the module makes the frame and hover still works', async ({ page }) => {
    await load(page, 1440, '?figure=none')
    expect(await page.locator(LEGACY_FIGURE).count()).toBe(0)
    await hoverItem(page, 3)
    await expect.poll(() => isShown(page, FRAME)).toBe(true)
    expect(await framePhoto(page)).toEqual(await itemPhoto(page, 3))
  })
})

test.describe('phone at 390', () => {
  test('each item\'s photo shows under the item and nothing follows the pointer', async ({ page }) => {
    await load(page, 390)
    const itemCount = await page.locator(ITEM).count()
    for (let index = 0; index < itemCount; index += 1) {
      const figure = page.locator(ITEM).nth(index).locator('figure')
      await expect(figure).toBeVisible()
      const figureBox = await figure.boundingBox()
      expect(figureBox?.width ?? 0).toBeGreaterThan(300)
    }
    await hoverItem(page, 0)
    await page.waitForTimeout(800)
    expect(await anyFloatingPhotoShown(page)).toBe(false)
  })
})

test.describe('no floating photo where hover is off', () => {
  test('reduced motion at 1440', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page, 1440)
    await hoverItem(page, 2)
    await page.waitForTimeout(800)
    expect(await anyFloatingPhotoShown(page)).toBe(false)
  })

  test('touch device at 1024', async ({ browser }) => {
    const touchContext = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 1024, height: 900 } })
    const page = await touchContext.newPage()
    await load(page, 1024)
    const box = await page.locator(ITEM).nth(2).boundingBox()
    if (!box) throw new Error('item has no box')
    await page.touchscreen.tap(box.x + box.width / 2, box.y + 20)
    await page.waitForTimeout(800)
    expect(await anyFloatingPhotoShown(page)).toBe(false)
    await touchContext.close()
  })
})
