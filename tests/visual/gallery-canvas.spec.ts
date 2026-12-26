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

  // V29: four steps, wide (about 0.33), overview (0.5), normal (1), close up (1.6).
  const zoomOut = page.locator('#gallery [data-gallery-canvas-zoom="out"]')
  const zoomIn = page.locator('#gallery [data-gallery-canvas-zoom="in"]')
  const reset = page.locator('#gallery [data-gallery-canvas-zoom="reset"]')
  await zoomOut.click()
  await settle(page)
  expect((await boardState(page, 'gallery')).scale).toBeCloseTo(1)
  await expect(reset).toHaveAttribute('aria-label', 'Zoom: normal. Reset to normal')
  await expect(zoomIn).toHaveAttribute('aria-disabled', 'false')
  await zoomOut.click()
  await settle(page)
  const zoomedOut = await boardState(page, 'gallery')
  expect(zoomedOut.scale).toBeCloseTo(0.5)
  await expect(reset).toHaveAttribute('aria-label', 'Zoom: overview. Reset to normal')
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'false')
  // At 0.5 the whole board fits the window.
  expect(zoomedOut.boardWidth * 0.5).toBeLessThanOrEqual(zoomedOut.windowWidth)
  await zoomOut.click()
  await settle(page)
  const widest = await boardState(page, 'gallery')
  expect(widest.scale).toBeCloseTo(0.33, 1)
  expect(widest.scale).toBeLessThan(0.4)
  await expect(reset).toHaveAttribute('aria-label', 'Zoom: wide. Reset to normal')
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'true')
  await expect(zoomIn).toHaveAttribute('aria-disabled', 'false')
  await expect(page.locator('#gallery .gallery-all_zoom .is-active')).toHaveCount(0)
  // Normal view keeps its rows: the board is the same size it was at the overview.
  expect(widest.boardWidth).toBe(zoomedOut.boardWidth)

  // Plus walks back up through all four.
  const expectedScales = [0.5, 1, 1.6]
  for (const expectedScale of expectedScales) {
    await zoomIn.click()
    await settle(page)
    expect((await boardState(page, 'gallery')).scale).toBeCloseTo(expectedScale)
  }
  await expect(zoomIn).toHaveAttribute('aria-disabled', 'true')
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'false')
  await zoomOut.click()
  await zoomOut.click()
  await settle(page)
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

// V27: photos come in a mixed order on every visit. On-screen order is the
// visible photos by row, then left to right; each entry is the photo's number
// (from its alt text), its category and its place in the page (the order the
// lightbox steps through).
const screenOrder = (page: Page) =>
  page.evaluate(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('#gallery .gallery-all_item:not(.hide)'))
    return items
      .map((item, pageIndex) => ({
        photo: Number(item.querySelector('img')!.alt.replace(/\D/g, '')),
        category: item.getAttribute('data-gallery-filter-item') ?? '',
        pageIndex,
        top: Number(gsap.getProperty(item, 'top')),
        left: Number(gsap.getProperty(item, 'left')),
      }))
      .sort((first, second) => first.top - second.top || first.left - second.left)
  })

const longestCategoryRun = (categories: string[]) => {
  let longest = 0
  let run = 0
  categories.forEach((category, index) => {
    run = index > 0 && categories[index - 1] === category ? run + 1 : 1
    longest = Math.max(longest, run)
  })
  return longest
}

for (const { name, width, height } of [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
]) {
  test(`order: two loads at ${name} give different mixed orders that the lightbox follows`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const orders: number[][] = []
    for (let load = 0; load < 2; load += 1) {
      await openFixture(page, 'gallery', '?order=grouped')
      const order = await screenOrder(page)
      // The lightbox steps through the page order, which is the on-screen order.
      expect(order.map((entry) => entry.pageIndex)).toEqual(order.map((_, index) => index))
      // The fixture groups categories in blocks of five; on screen no category runs past three.
      expect(longestCategoryRun(order.map((entry) => entry.category))).toBeLessThanOrEqual(3)
      orders.push(order.map((entry) => entry.photo))
    }
    expect(orders[0]).toHaveLength(24)
    expect(orders[1]).not.toEqual(orders[0])
    expect(orders[0]).not.toEqual(orders[0].toSorted((first, second) => first - second))
  })
}

test('order: category tabs filter the mixed set and All brings back the same mixed order', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'gallery', '?order=grouped')
  const before = await screenOrder(page)
  await page.locator('#gallery [data-gallery-filter-tag="dining"]').click()
  await page.waitForTimeout(1500)
  const dining = await screenOrder(page)
  expect(dining.map((entry) => entry.category)).toEqual(Array(5).fill('dining'))
  // The dining photos keep their mixed order, the same one the lightbox follows.
  expect(dining.map((entry) => entry.photo)).toEqual(
    before.filter((entry) => entry.category === 'dining').map((entry) => entry.photo),
  )
  expect(dining.map((entry) => entry.pageIndex)).toEqual(dining.map((_, index) => index))

  await page.locator('#gallery [data-gallery-filter-tag="all"]').click()
  await page.waitForTimeout(1500)
  const after = await screenOrder(page)
  expect(after.map((entry) => entry.photo)).toEqual(before.map((entry) => entry.photo))
  expect(longestCategoryRun(after.map((entry) => entry.category))).toBeLessThanOrEqual(3)
})

// V28: dragged to the very top, the first row sits fully below the fixed nav;
// dragged to the very bottom, the last row sits fully above the zoom and
// category bars. Measured on screen, at every zoom step.
const clearances = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('#gallery')!
    const photoBoxes = Array.from(root.querySelectorAll<HTMLElement>('.gallery-all_item:not(.hide)')).map((item) =>
      item.getBoundingClientRect(),
    )
    const barTops = Array.from(root.querySelectorAll<HTMLElement>('.gallery-all_controls, .gallery-all_tags-wrapper'))
      .map((bar) => bar.getBoundingClientRect())
      .filter((box) => box.height > 0)
      .map((box) => box.top)
    return {
      navBottom: document.querySelector('[data-nav="header"] .site-nav_bar')!.getBoundingClientRect().bottom,
      barsTop: Math.min(...barTops),
      firstRowTop: Math.min(...photoBoxes.map((box) => box.top)),
      lastRowBottom: Math.max(...photoBoxes.map((box) => box.bottom)),
    }
  })

const dragBoard = async (page: Page, width: number, height: number, direction: 1 | -1) => {
  const startY = height * (direction === 1 ? 0.3 : 0.7)
  for (let dragIndex = 0; dragIndex < 4; dragIndex += 1) {
    await page.mouse.move(width / 2, startY)
    await page.mouse.down()
    await page.mouse.move(width / 2, startY + direction * height * 0.4, { steps: 12 })
    await page.mouse.up()
    await page.waitForTimeout(150)
  }
  await page.waitForTimeout(1600)
}

for (const { name, width, height } of [
  { name: '1440', width: 1440, height: 900 },
  { name: '991', width: 991, height: 900 },
  { name: '390', width: 390, height: 844 },
]) {
  test(`edges: at ${name} the first row clears the nav and the last row clears the bars at every zoom step`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height })
    await openFixture(page, 'gallery', '?nav')
    const zoomOut = page.locator('#gallery [data-gallery-canvas-zoom="out"]')
    const zoomIn = page.locator('#gallery [data-gallery-canvas-zoom="in"]')
    // Widest step first (two below normal), then plus through the rest.
    await zoomOut.click()
    await zoomOut.click()
    for (let step = 0; step < 4; step += 1) {
      if (step > 0) await zoomIn.click()
      await settle(page)
      await dragBoard(page, width, height, 1)
      const atTop = await clearances(page)
      expect(atTop.firstRowTop, `step ${step}: first row below the nav`).toBeGreaterThanOrEqual(atTop.navBottom)
      await dragBoard(page, width, height, -1)
      const atBottom = await clearances(page)
      expect(atBottom.lastRowBottom, `step ${step}: last row above the bars`).toBeLessThanOrEqual(atBottom.barsTop)
    }
  })
}

// Stephen, 24 Dec: with the page scrolled so the gallery's top sits above the
// screen (its bottom and the footer in view), the top row still has to clear the nav.
test('edges: at 1440 with the gallery top scrolled above the screen, the first row clears the nav', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'gallery', '?nav')
  await page.evaluate(() => {
    document.body.style.paddingBottom = '400px'
    const top = document.querySelector<HTMLElement>('#gallery')!.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top + 80)
  })
  const zoomOut = page.locator('#gallery [data-gallery-canvas-zoom="out"]')
  await zoomOut.click()
  await zoomOut.click()
  await settle(page)
  await page.evaluate(() => {
    const top = document.querySelector<HTMLElement>('#gallery')!.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top + 80)
  })
  expect(await page.evaluate(() => document.querySelector<HTMLElement>('#gallery')!.getBoundingClientRect().top)).toBeLessThan(0)
  await dragBoard(page, 1440, 900, 1)
  const atTop = await clearances(page)
  expect(atTop.firstRowTop).toBeGreaterThanOrEqual(atTop.navBottom)
})

// Stephen, 24 Dec (live /gallery): the page loads with the gallery below the
// screen, the visitor scrolls to it and drags at Normal without touching zoom.
// The bounds must be measured at that drag, not at load.
test('edges: at 1440 a gallery that loaded below the screen still keeps its first row clear of the nav', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      document.body.style.paddingTop = '1500px'
    })
  })
  await openFixture(page, 'gallery', '?nav')
  await settle(page)
  await page.evaluate(() => {
    const top = document.querySelector<HTMLElement>('#gallery')!.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top)
  })
  await page.waitForTimeout(300)
  await dragBoard(page, 1440, 900, 1)
  const atTop = await clearances(page)
  expect(atTop.firstRowTop).toBeGreaterThanOrEqual(atTop.navBottom)
})

// NEW-05 (Omar, 26 Dec): the "click / drag" hint goes after the visitor's
// first interaction and stays away for the rest of the page visit.
const hintIn = (page: Page, sectionId = 'gallery') => page.locator(`#${sectionId} [data-gallery-canvas-hint]`)

// Steps move past Draggable's 4px threshold; the press starts on the hint itself.
const dragFromHint = async (page: Page) => {
  await page.mouse.move(720, 450)
  await page.mouse.down()
  await page.mouse.move(560, 400, { steps: 10 })
  await page.mouse.up()
  await settle(page)
}

const HINT_INTERACTIONS: Array<{ name: string; act: (page: Page) => Promise<void> }> = [
  {
    name: 'a drag that starts on the hint',
    act: async (page) => {
      const before = await boardState(page, 'gallery')
      await dragFromHint(page)
      expect((await boardState(page, 'gallery')).x).toBeLessThan(before.x - 100)
    },
  },
  { name: 'a zoom button', act: (page) => page.locator('#gallery [data-gallery-canvas-zoom="in"]').click() },
  {
    name: 'a zoom key',
    act: async (page) => {
      await page.locator('#gallery .gallery-all_scroller').focus()
      await page.keyboard.press('-')
    },
  },
  {
    name: 'an arrow key',
    act: async (page) => {
      await page.locator('#gallery .gallery-all_scroller').focus()
      await page.keyboard.press('ArrowRight')
    },
  },
]

for (const { name, act } of HINT_INTERACTIONS) {
  test(`hint: ${name} fades it out, and filtering or resizing never brings it back`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openFixture(page, 'gallery', '?hint')
    await expect(hintIn(page)).toBeVisible()
    await act(page)
    // Hidden by visibility as well as opacity, so screen readers and Tab skip it.
    await expect(hintIn(page)).toHaveCSS('visibility', 'hidden')
    await expect(hintIn(page)).toHaveCSS('opacity', '0')
    // Each gallery keeps its own hint.
    await expect(hintIn(page, 'arts')).toHaveCSS('visibility', 'visible')

    await page.locator('#gallery [data-gallery-filter-tag="dining"]').click()
    await page.waitForTimeout(1500)
    await page.setViewportSize({ width: 1100, height: 800 })
    await settle(page)
    await expect(hintIn(page)).toHaveCSS('visibility', 'hidden')
  })
}

test('hint: a click on it opens the photo beneath, and it stays gone once the photo closes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'arts', '?hint')
  // The mixed order can leave a gap in the middle, so put the hint over a photo in view.
  await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('#arts')!
    const middleY = root.getBoundingClientRect().top + 450
    const photoBox = Array.from(root.querySelectorAll('.gallery-all_item'))
      .map((item) => item.getBoundingClientRect())
      .find((box) => box.left > 200 && box.right < 1240 && box.top < middleY + 200 && box.bottom > middleY - 200)!
    const hint = root.querySelector<HTMLElement>('[data-gallery-canvas-hint]')!
    hint.style.left = `${photoBox.left + photoBox.width / 2}px`
    hint.style.top = `${gsap.utils.clamp(photoBox.top + 60, photoBox.bottom - 60, middleY) - root.getBoundingClientRect().top}px`
  })
  const box = (await hintIn(page, 'arts').boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.locator('#art-1')).toHaveClass(/is-open/)
  await expect(hintIn(page, 'arts')).toHaveCSS('visibility', 'hidden')
  await page.locator('#art-1 [data-modal-close]').click()
  await expect(page.locator('#art-1')).not.toHaveClass(/is-open/)
  await settle(page)
  await expect(hintIn(page, 'arts')).toHaveCSS('visibility', 'hidden')
})

test('hint: hovering, scrolling, a still press and filtering leave it showing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'gallery', '?hint')
  await page.mouse.move(300, 300)
  await page.mouse.move(900, 500, { steps: 10 })
  await page.mouse.down()
  await page.mouse.move(901, 501)
  await page.waitForTimeout(200)
  await expect(hintIn(page)).toHaveCSS('opacity', '1')
  // The press is never released, so it cannot become a photo click.
  await page.mouse.wheel(0, 40)
  await page.locator('#gallery [data-gallery-filter-tag="dining"]').dispatchEvent('click')
  await page.waitForTimeout(1500)
  await expect(hintIn(page)).toHaveCSS('visibility', 'visible')
  await expect(hintIn(page)).toHaveCSS('opacity', '1')
})

// Every opacity the hint passes through, read once per frame.
const hintOpacitiesDuring = async (page: Page, act: () => Promise<void>) => {
  await page.evaluate(() => {
    const seen = new Set<string>()
    ;(window as unknown as { hintOpacities: Set<string> }).hintOpacities = seen
    const hint = document.querySelector('#gallery [data-gallery-canvas-hint]')!
    const read = () => {
      seen.add(getComputedStyle(hint).opacity)
      requestAnimationFrame(read)
    }
    read()
  })
  await act()
  await settle(page)
  return page.evaluate(() => [...(window as unknown as { hintOpacities: Set<string> }).hintOpacities])
}

test('hint: it fades, and with reduced motion it goes at once', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFixture(page, 'gallery', '?hint')
  expect((await hintOpacitiesDuring(page, () => dragFromHint(page))).length).toBeGreaterThan(2)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openFixture(page, 'gallery', '?hint')
  expect(await hintOpacitiesDuring(page, () => dragFromHint(page))).toEqual(['1', '0'])
})

test.describe('hint on touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test('hint: a phone never shows it, before the script runs, once entered or after leaving', async ({ page }) => {
    // The hint's state in each frame it is on the page.
    await page.addInitScript(() => {
      const shown: string[] = []
      ;(window as unknown as { hintShown: string[] }).hintShown = shown
      new MutationObserver(() => {
        document.querySelectorAll('[data-gallery-canvas-hint]').forEach((hint) => {
          const style = getComputedStyle(hint)
          if (style.display !== 'none' && style.visibility !== 'hidden') shown.push(style.display)
        })
      }).observe(document, { attributes: true, childList: true, subtree: true })
    })
    const root = await openFixture(page, 'gallery', '?hint')
    await expect(hintIn(page)).toBeHidden()
    await expect(hintIn(page)).toHaveCSS('visibility', 'hidden')
    // Only the touch rule in gallery-canvas.css sets this; the script hides by visibility.
    await expect(hintIn(page)).toHaveCSS('display', 'none')
    await page.locator('#gallery [data-gallery-canvas-enter]').tap()
    await expect(root).toHaveClass(/is-entered/)
    await settle(page)
    await expect(hintIn(page)).toBeHidden()
    await page.locator('#gallery [data-gallery-canvas-exit]').dispatchEvent('click')
    await settle(page)
    await expect(hintIn(page)).toBeHidden()
    expect(await page.evaluate(() => (window as unknown as { hintShown: string[] }).hintShown)).toEqual([])
  })
})
