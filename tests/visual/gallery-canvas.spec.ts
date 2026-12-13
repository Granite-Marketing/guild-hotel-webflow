import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'

/**
 * Gallery canvas: builds tests/visual/fixtures/gallery-canvas.{html,ts} the
 * way `pnpm dev` does, serves it from a fake origin and checks layout, mouse
 * pan, wheel behaviour, zoom steps, filter relayout, drag-vs-click on Arts
 * tiles and touch tap-to-enter. GSAP and its plugins load from jsDelivr.
 */

const FIXTURE_ORIGIN = 'http://fixture.test'
const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
}

let buildDirectory = ''

test.beforeAll(async () => {
  buildDirectory = mkdtempSync(join(tmpdir(), 'gallery-canvas-'))
  await esbuild.build({
    bundle: true,
    entryPoints: [
      'tests/visual/fixtures/gallery-canvas.html',
      'tests/visual/fixtures/gallery-canvas.ts',
    ],
    outdir: buildDirectory,
    target: 'esnext',
    loader: { '.html': 'copy' },
    logLevel: 'error',
  })
})

const openFixture = async (page: Page, sectionId = 'gallery', query = '') => {
  await page.route(`${FIXTURE_ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname
    route.fulfill({
      body: readFileSync(join(buildDirectory, path)),
      contentType: CONTENT_TYPES[extname(path)] ?? 'application/octet-stream',
    })
  })
  await page.goto(`${FIXTURE_ORIGIN}/gallery-canvas.html${query}`, { waitUntil: 'networkidle' })
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), sectionId)
  return page.locator(`#${sectionId}`)
}

const boardState = (page: Page, sectionId: string) =>
  page.evaluate((id) => {
    const board = document.querySelector<HTMLElement>(`#${id} .gallery-all_grid`)!
    const windowElement = board.parentElement!
    return {
      x: Number(gsap.getProperty(board, 'x')),
      y: Number(gsap.getProperty(board, 'y')),
      scale: Number(gsap.getProperty(board, 'scale')),
      boardWidth: board.offsetWidth,
      boardHeight: board.offsetHeight,
      windowWidth: windowElement.clientWidth,
      windowHeight: windowElement.clientHeight,
    }
  }, sectionId)

const settle = (page: Page) => page.waitForTimeout(900)

test('layout: brick rows at natural aspect, board sized by photo count, centred', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page)
  const state = await boardState(page, 'gallery')
  expect(state.windowHeight).toBe(900)
  // 24 photos: wider than the 1.5-window minimum, and about the window's shape.
  expect(state.boardWidth).toBeGreaterThanOrEqual(state.windowWidth * 1.5)
  const boardShape = state.boardWidth / state.boardHeight
  expect(boardShape).toBeGreaterThan((state.windowWidth / state.windowHeight) * 0.6)
  expect(boardShape).toBeLessThan((state.windowWidth / state.windowHeight) * 1.6)
  expect(state.x).toBeCloseTo((state.windowWidth - state.boardWidth) / 2, 0)

  const rows = await page.locator('#gallery .gallery-all_item').evaluateAll((items) =>
    items.map((item) => {
      const image = item.querySelector('img')!
      return {
        height: (item as HTMLElement).offsetHeight,
        ratio: (item as HTMLElement).offsetWidth / (item as HTMLElement).offsetHeight,
        natural: image.naturalWidth / image.naturalHeight,
      }
    }),
  )
  expect(rows.every((row) => row.height === 414)).toBe(true)
  // Rows stretch flush, so each photo stays within 15% of its natural shape.
  expect(rows.every((row) => Math.abs(row.ratio / row.natural - 1) < 0.15)).toBe(true)
  await page.screenshot({ path: 'test-results/gallery-canvas-1440.png' })
})

test('load: photos never change size once the board is visible (#180)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  // Log every size the first photo takes while the board is showing.
  await page.addInitScript(() => {
    const sizes: string[] = []
    ;(window as unknown as { visibleSizes: string[] }).visibleSizes = sizes
    new MutationObserver(() => {
      const item = document.querySelector<HTMLElement>('#gallery .gallery-all_item')
      if (!item) return
      const windowElement = item.parentElement!.parentElement!
      if (getComputedStyle(windowElement).visibility === 'hidden') return
      const size = `${item.style.width}x${item.style.height}`
      if (item.style.width && sizes[sizes.length - 1] !== size) sizes.push(size)
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ['style'] })
  })
  await openFixture(page)
  await settle(page)
  const sizes = await page.evaluate(() => (window as unknown as { visibleSizes: string[] }).visibleSizes)
  expect(sizes.length).toBe(1)
})

test('mouse: drag pans the board, plain wheel scrolls the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page)
  const before = await boardState(page, 'gallery')

  await page.mouse.move(700, 450)
  await page.mouse.down()
  await page.mouse.move(500, 350, { steps: 10 })
  await page.mouse.up()
  await settle(page)
  const afterDrag = await boardState(page, 'gallery')
  expect(afterDrag.x).toBeLessThan(before.x - 100)

  const scrollBefore = await page.evaluate(() => window.scrollY)
  await page.mouse.wheel(0, 400)
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBefore)
  expect((await boardState(page, 'gallery')).scale).toBe(1)
})

// The reset link reads "zoom" (Figma 19 Nov); its aria-label names the level.
test('zoom: minus and plus step and dim at the ends, the label names the level; ctrl+wheel does not zoom the board', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page)
  await page.mouse.move(720, 450)
  await page.keyboard.down('Control')
  await page.mouse.wheel(0, -40)
  await page.keyboard.up('Control')
  await settle(page)
  expect((await boardState(page, 'gallery')).scale).toBe(1)

  await page.locator('#gallery [data-gallery-canvas-zoom="in"]').click()
  await settle(page)
  expect((await boardState(page, 'gallery')).scale).toBeCloseTo(1.6)
  await expect(page.locator('#gallery [data-gallery-canvas-zoom="reset"]')).toHaveAttribute('aria-label', 'Zoom: close up. Reset to normal')
  await expect(page.locator('#gallery [data-gallery-canvas-zoom="in"]')).toHaveAttribute('aria-disabled', 'true')

  const zoomOut = page.locator('#gallery [data-gallery-canvas-zoom="out"]')
  await zoomOut.click()
  await settle(page)
  await zoomOut.click()
  await settle(page)
  const zoomedOut = await boardState(page, 'gallery')
  expect(zoomedOut.scale).toBeCloseTo(0.5)
  await expect(page.locator('#gallery [data-gallery-canvas-zoom="reset"]')).toHaveAttribute('aria-label', 'Zoom: overview. Reset to normal')
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'true')
  await expect(page.locator('#gallery [data-gallery-canvas-zoom="in"]')).toHaveAttribute('aria-disabled', 'false')
  await expect(page.locator('#gallery .gallery-all_zoom .is-active')).toHaveCount(0)
  // At 0.5 the whole board fits the window.
  expect(zoomedOut.boardWidth * 0.5).toBeLessThanOrEqual(zoomedOut.windowWidth)
  await page.screenshot({ path: 'test-results/gallery-canvas-zoomed-out.png' })
})

test('filter: board re-lays out and returns to centre at Normal', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page)
  await page.locator('#gallery [data-gallery-canvas-zoom="in"]').click()
  await page.locator('#gallery [data-gallery-filter-tag="dining"]').click()
  await page.waitForTimeout(1500)
  const state = await boardState(page, 'gallery')
  expect(state.scale).toBe(1)
  expect(await page.locator('#gallery .gallery-all_item:not(.hide)').count()).toBeLessThan(24)
  expect(state.x).toBeCloseTo((state.windowWidth - state.boardWidth) / 2, 0)
  expect(state.y).toBeCloseTo((state.windowHeight - state.boardHeight) / 2, 0)
  await expect(page.locator('#gallery [data-gallery-canvas-zoom="reset"]')).toHaveAttribute('aria-label', 'Zoom: normal. Reset to normal')
})

test('arts: a drag released on a tile does not open it, a click does', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'arts')
  const tile = page.locator('#arts .gallery-all_link').nth(1)
  const box = (await tile.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 - 80, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(200)
  await expect(page.locator('#art-1')).not.toHaveClass(/is-open/)

  await settle(page)
  await tile.click()
  await expect(page.locator('#art-1')).toHaveClass(/is-open/)
})

// Rows of the visible photos: those sharing a top, in reading order.
const visibleRows = (page: Page) =>
  page.evaluate(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('#gallery .gallery-all_item:not(.hide)'))
    const boardWidth = items[0]?.parentElement?.offsetWidth ?? 0
    const rows = new Map<number, Array<{ index: number; left: number; right: number; height: number; ratio: number; natural: number }>>()
    items.forEach((item, index) => {
      const image = item.querySelector('img')!
      const top = Number(gsap.getProperty(item, 'top'))
      const left = Number(gsap.getProperty(item, 'left'))
      const row = rows.get(top) ?? []
      row.push({
        index,
        left,
        right: boardWidth - left - item.offsetWidth,
        height: item.offsetHeight,
        ratio: item.offsetWidth / item.offsetHeight,
        natural: image.naturalWidth / image.naturalHeight,
      })
      rows.set(top, row)
    })
    return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, row]) => row)
  })

const expectNoLoneRows = async (page: Page, rowHeight: number) => {
  const rows = await visibleRows(page)
  const photos = rows.flat()
  expect(rows[rows.length - 1].length).toBeGreaterThanOrEqual(2)
  expect(rows.every((row) => row.length >= 2)).toBe(true)
  expect(photos.map((photo) => photo.index)).toEqual(photos.map((_, index) => index))
  expect(photos.every((photo) => photo.height === rowHeight)).toBe(true)
  await expectNaturalCentredRows(page)
}

// Stephen, 9 Dec: rows are never stretched to a shared width (stretching crops
// photos); every photo keeps its natural shape and each row sits centred.
const expectNaturalCentredRows = async (page: Page) => {
  const rows = await visibleRows(page)
  const photos = rows.flat()
  expect(photos.map((photo) => photo.ratio / photo.natural - 1).filter((change) => Math.abs(change) >= 0.02)).toEqual([])
  const offCentre = rows.map((row) => Math.abs(row[0].left - row[row.length - 1].right)).filter((gap) => gap > 2)
  expect(offCentre).toEqual([])
}

for (const { name, width, height } of [
  { name: '1440', width: 1440, height: 900 },
  { name: '800', width: 800, height: 900 },
  { name: '390', width: 390, height: 844 },
]) {
  test(`rows: 24 photos at ${name} keep their natural shape, each row centred`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await openFixture(page)
    await expectNaturalCentredRows(page)
  })
}

const LONE_LAST_CASES = [
  { name: '1440', width: 1440, height: 900, rowHeight: 414, counts: [6, 11] },
  { name: '800', width: 800, height: 900, rowHeight: 320, counts: [5, 8, 11] },
  { name: '390', width: 390, height: 844, rowHeight: 224, counts: [5, 9, 13] },
]
for (const { name, width, height, rowHeight, counts } of LONE_LAST_CASES) {
  for (const count of counts) {
    test(`last row: ${count} photos at ${name} never end on a lone photo`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await openFixture(page, 'gallery', `?photos=${count}`)
      await expectNoLoneRows(page, rowHeight)
    })
  }
}

test('last row: a filter that leaves a lone last photo is rebalanced', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page)
  await page.locator('#gallery [data-gallery-filter-tag="dining"]').click()
  await page.waitForTimeout(1500)
  expect(await page.locator('#gallery .gallery-all_item:not(.hide)').count()).toBe(5)
  await expectNoLoneRows(page, 414)
})

test('last row: one visible photo stays a single row', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'gallery', '?photos=1')
  expect((await visibleRows(page)).map((row) => row.length)).toEqual([1])
})

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  // Figma 19 Nov retired the joystick: a phone taps to enter the board, drags it, then exits.
  test('tap to enter: a swipe scrolls the page until entered, then a finger drags the board; exit leaves', async ({ page }) => {
    const root = await openFixture(page)
    // MUTATION: with `gated` forced to false in galleryCanvas.ts this fails at the first assertion.
    await expect(root).toHaveClass(/is-gated/)
    await expect(root).not.toHaveClass(/is-entered/)
    const before = await boardState(page, 'gallery')

    // Real touch input through CDP: one finger from centre towards the left.
    const windowBox = (await page.locator('#gallery .gallery-all_scroller').boundingBox())!
    const cdp = await page.context().newCDPSession(page)
    const touch = (type: string, x: number, y: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }],
      })
    const swipeLeft = async (startX: number, startY: number) => {
      await touch('touchStart', startX, startY)
      for (let stepIndex = 1; stepIndex <= 10; stepIndex += 1) {
        await touch('touchMove', startX - stepIndex * 15, startY)
      }
      await touch('touchEnd', startX - 150, startY)
      await page.waitForTimeout(400)
    }

    const visibleTop = Math.max(windowBox.y, 0)
    const visibleBottom = Math.min(windowBox.y + windowBox.height, 844)
    await swipeLeft(260, (visibleTop + visibleBottom) / 2)
    expect((await boardState(page, 'gallery')).x).toBeCloseTo(before.x, 0)

    await page.locator('#gallery [data-gallery-canvas-enter]').tap()
    await expect(root).toHaveClass(/is-entered/)
    await page.waitForTimeout(300)
    await swipeLeft(260, 422)
    const dragged = await boardState(page, 'gallery')
    expect(dragged.x).toBeLessThan(before.x - 20)

    // The fixture lacks the site's layout styles, so the fixed controls sit below
    // the emulated phone screen; a click event stands in for the tap.
    await page.locator('#gallery [data-gallery-canvas-exit]').dispatchEvent('click')
    await expect(root).not.toHaveClass(/is-entered/)
    await page.screenshot({ path: 'test-results/gallery-canvas-390.png' })
  })
})
