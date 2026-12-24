import { readFileSync } from 'node:fs'

import { expect, test, type Page } from '@playwright/test'

import { serveFixtures } from '../../bin/fixtures.js'

/**
 * V6 (23 Dec, replaces the 16 Dec lift): the caption on the expanding room
 * photo keeps the section's normal padding while the booking button is
 * docked, stays hidden when the photo first opens full size, and line-masks
 * in after a short further scroll, clear of the button. Hexagon venue
 * sections on the same module keep today's reveal. The floating bar
 * clearance source is added as the Global Styles embed adds it live.
 * GSAP and Lenis load from jsDelivr, so this needs network.
 */

const FIXTURE = '/room-caption.html'
const SETTLE_MS = 1800
/** Open step plus the 0.5-step hold. */
const TOTAL_STEPS = 1.5
const CLEARANCE_CSS = readFileSync('docs/reference/site-head/floating-bar-clearance.css', 'utf8')
const WIDTHS = [
  { name: 'phone', viewport: { width: 390, height: 844 } },
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
]

let fixtures: { origin: string; stop: () => Promise<void> }

test.beforeAll(async () => {
  fixtures = await serveFixtures(3131)
})

test.afterAll(async () => {
  await fixtures.stop()
})

const open = async (page: Page) => {
  await page.goto(`${fixtures.origin}${FIXTURE}`)
  await page.waitForFunction(() => window.fixtureReady === true)
  await page.addStyleTag({ content: CLEARANCE_CSS })
}

const pinRange = (page: Page, id: string) =>
  page.evaluate((sectionId) => {
    const stage = document.querySelector<HTMLElement>(`#${sectionId} [data-scroll-enlarge-snap-stage]`)
    const trigger = ScrollTrigger.getAll().find((candidate) => candidate.pin === stage) as ScrollTriggerInstance
    return { start: trigger.start, end: trigger.end }
  }, id)

/**
 * Scrolls to the point where the photo is fully open and the section locks.
 * Stops just above the section first, as a visitor passes it: one jump from
 * the top of the page sometimes left the copy unrevealed, before V6 as well.
 */
const scrollToFullSize = async (page: Page, id: string) => {
  const { start, end } = await pinRange(page, id)
  await page.evaluate((top) => window.scrollTo(0, top), start - 200)
  await page.waitForTimeout(500)
  await page.evaluate((top) => window.scrollTo(0, top), start + (end - start) / TOTAL_STEPS)
  await page.waitForTimeout(SETTLE_MS)
}

/** yPercent of every split word in the section's first panel content. */
const wordOffsets = (page: Page, id: string) =>
  page.evaluate((sectionId) => {
    const item = document.querySelector(`#${sectionId} [data-scroll-enlarge-snap-item]`) as HTMLElement
    const words = item.querySelectorAll<HTMLElement>('[data-scroll-enlarge-snap-content] p > * > *')
    return Array.from(words).map((word) => Number(gsap.getProperty(word, 'yPercent')))
  }, id)

const isShown = (offsets: number[]) => offsets.length > 0 && offsets.every((offset) => Math.abs(offset) < 1)
const isHidden = (offsets: number[]) => offsets.length > 0 && offsets.every((offset) => offset > 100)

/** One mouse wheel notch down: the short further scroll, then a settle. */
const wheelNotch = async (page: Page) => {
  await page.mouse.move(200, 300)
  await page.mouse.wheel(0, 120)
  await page.waitForTimeout(SETTLE_MS)
}

for (const { name, viewport } of WIDTHS) {
  test.describe(`V6 room photo caption at ${viewport.width}`, () => {
    test.use({ viewport })

    test(`${name}: the caption keeps the section padding while the button is docked`, async ({ page }) => {
      await page.goto(`${fixtures.origin}${FIXTURE}`)
      await page.waitForFunction(() => window.fixtureReady === true)
      const readPadding = () =>
        page.evaluate(() => {
          const style = getComputedStyle(document.querySelector('#room [data-scroll-enlarge-snap-content]') as HTMLElement)
          return [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat)
        })
      // The section's normal padding: the section's own styles, before the floating bar clearance source is added.
      const normalPadding = await readPadding()
      await page.addStyleTag({ content: CLEARANCE_CSS })
      await scrollToFullSize(page, 'room')
      await expect(page.locator('[data-sticky-cta]')).toHaveAttribute('data-sticky-cta-docked', '')
      const box = await page.evaluate(() => {
        const content = document.querySelector<HTMLElement>('#room [data-scroll-enlarge-snap-content]') as HTMLElement
        const header = content.querySelector<HTMLElement>('.venue-card-fullbleed_header') as HTMLElement
        const style = getComputedStyle(content)
        const contentRect = content.getBoundingClientRect()
        const headerRect = header.getBoundingClientRect()
        return {
          headerMargin: parseFloat(getComputedStyle(header).marginBottom),
          topGap: headerRect.top - contentRect.top,
          rightGap: contentRect.right - headerRect.right,
          bottomGap: contentRect.bottom - headerRect.bottom,
          leftGap: headerRect.left - contentRect.left,
          paddingTop: parseFloat(style.paddingTop),
          paddingRight: parseFloat(style.paddingRight),
          paddingBottom: parseFloat(style.paddingBottom),
          paddingLeft: parseFloat(style.paddingLeft),
        }
      })
      expect(box.headerMargin).toBe(0)
      // All four sides keep the normal padding while docked (no lift on any side).
      expect(await readPadding()).toEqual(normalPadding)
      // The caption sits in the bottom-left corner of that padding box and inside it on the top and right.
      expect(box.topGap).toBeGreaterThanOrEqual(box.paddingTop - 1)
      expect(box.rightGap).toBeGreaterThanOrEqual(box.paddingRight - 1)
      expect(Math.abs(box.bottomGap - box.paddingBottom)).toBeLessThan(1)
      expect(Math.abs(box.leftGap - box.paddingLeft)).toBeLessThan(1)
    })

    // #893-2: no flash of the caption while the docked button is still fading in.
    test(`${name}: the caption is hidden from the first frame, before any scroll update settles`, async ({ page }) => {
      await open(page)
      // At load the caption sits far below the screen and may not be split yet; the flash risk is the jump.
      const { start, end } = await pinRange(page, 'room')
      await page.evaluate((top) => window.scrollTo(0, top), start + (end - start) / TOTAL_STEPS)
      await page.evaluate(() => new Promise(requestAnimationFrame))
      expect(isHidden(await wordOffsets(page, 'room'))).toBe(true)
    })

    test(`${name}: the caption is hidden at full size and reveals after a short further scroll, clear of the button`, async ({ page }) => {
      await open(page)
      await scrollToFullSize(page, 'room')
      expect(isHidden(await wordOffsets(page, 'room'))).toBe(true)

      await wheelNotch(page)
      expect(isShown(await wordOffsets(page, 'room'))).toBe(true)
      // On screen, and wholly above the docked button.
      const place = await page.evaluate(() => {
        const caption = (document.querySelector('#room .venue-card-fullbleed_header') as HTMLElement).getBoundingClientRect()
        const button = (document.querySelector('[data-sticky-cta]') as HTMLElement).getBoundingClientRect()
        return { captionTop: caption.top, captionBottom: caption.bottom, buttonTop: button.top }
      })
      expect(place.captionTop).toBeGreaterThan(0)
      expect(place.captionBottom).toBeLessThanOrEqual(place.buttonTop)

      // Back above the section: the caption masks out again.
      const { start } = await pinRange(page, 'room')
      await page.evaluate((top) => window.scrollTo(0, top), start - viewport.height)
      await page.waitForTimeout(SETTLE_MS)
      expect(isHidden(await wordOffsets(page, 'room'))).toBe(true)
    })

    test(`${name}: a hexagon venue section keeps its copy reveal once the frame is fully open`, async ({ page }) => {
      await open(page)
      await scrollToFullSize(page, 'venues')
      await expect(page.locator('[data-sticky-cta]')).toHaveAttribute('data-sticky-cta-docked', '')
      await expect.poll(async () => isShown(await wordOffsets(page, 'venues')), { timeout: 3000 }).toBe(true)
    })
  })
}

for (const { name, viewport } of WIDTHS) {
  test.describe(`V6 room photo caption under reduced motion at ${viewport.width}`, () => {
    test.use({ viewport, reducedMotion: 'reduce' })

    test(`${name}: the caption waits until it clears the docked button, then shows at once`, async ({ page }) => {
      await open(page)
      const { start } = await pinRange(page, 'room')
      await page.evaluate((top) => window.scrollTo(0, top), start - 200)
      await page.waitForTimeout(500)
      // Reduced motion: the frame is full size from the start of the pin.
      await page.evaluate((top) => window.scrollTo(0, top), start + 1)
      await page.waitForTimeout(SETTLE_MS)
      await expect(page.locator('[data-sticky-cta]')).toHaveAttribute('data-sticky-cta-docked', '')
      const read = () =>
        page.evaluate(() => {
          const content = document.querySelector('#room [data-scroll-enlarge-snap-content]') as HTMLElement
          const caption = (content.querySelector('.venue-card-fullbleed_header') as HTMLElement).getBoundingClientRect()
          const button = (document.querySelector('[data-sticky-cta]') as HTMLElement).getBoundingClientRect()
          return { visible: getComputedStyle(content).visibility !== 'hidden', captionBottom: caption.bottom, buttonTop: button.top }
        })
      const atFullSize = await read()
      // Docked: either still held back or already clear of the button, never under it.
      if (atFullSize.visible) expect(atFullSize.captionBottom).toBeLessThanOrEqual(atFullSize.buttonTop)

      for (let notch = 0; notch < 6 && !(await read()).visible; notch += 1) await wheelNotch(page)
      const shown = await read()
      expect(shown.visible).toBe(true)
      expect(shown.captionBottom).toBeLessThanOrEqual(shown.buttonTop)
    })
  })
}
