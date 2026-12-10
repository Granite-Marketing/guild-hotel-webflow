import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'

import { serveFixtures } from '../../bin/fixtures.js'

/**
 * RM1 (10 Dec): in Safari the docked button vanished while the photo below it
 * was pinned and enlarging. WebKit only, so it is opt-in:
 *
 *   npx playwright install webkit        (once)
 *   WEBKIT=1 npx playwright test --project=webkit
 *
 * The file name has no `.spec`, so a plain `npx playwright test` never picks
 * it up. The fault is in compositing: computed style, rect, elementFromPoint
 * and page.screenshot() all look healthy while it happens. Only screencast
 * frames hold what the visitor sees, so this reads the button's colour there.
 * Needs network for GSAP and Lenis from jsDelivr.
 */

const PHONE = { width: 393, height: 852 }
let fixtures: { origin: string; stop: () => Promise<void> }

test.use({ viewport: PHONE })

test.beforeAll(async () => {
  fixtures = await serveFixtures(3112)
})

test.afterAll(async () => {
  await fixtures.stop()
})

const frameHasButton = async (frame: Buffer) => {
  const { data, info } = await sharp(frame).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  // Centre of the docked button: 24px above the bottom edge, about 42px tall.
  const offset = (Math.round(info.height - 45) * info.width + Math.round(info.width / 2)) * info.channels
  const [red, green, blue] = data.subarray(offset, offset + 3)
  return red > 180 && green < 90 && blue > 180
}

const scrollAndRead = async (page: Page, latest: () => Buffer, top: number) => {
  await page.evaluate((target) => window.scrollTo(0, target), top)
  await page.waitForTimeout(700)
  // Frames can trail the page by a second on a busy machine.
  for (let wait = 0; wait < 4 && !(await frameHasButton(latest())); wait++) await page.waitForTimeout(400)
  return frameHasButton(latest())
}

test('RM1: the docked button stays painted through the enlarge section, down and up', async ({ page }) => {
  // MUTATION: keep the lifted layer at z-index 90 for the whole scroll; the button is gone at every pinned step.
  await page.goto(`${fixtures.origin}/sticky-cta-enlarge.html`, { waitUntil: 'networkidle' })
  let frame = Buffer.alloc(0)
  await page.screencast.start({ size: PHONE, quality: 90, onFrame: ({ data }) => void (frame = data) })

  const pin = await page.evaluate(() => {
    const { start, end } = ScrollTrigger.getAll().find((trigger) => trigger.pin) as ScrollTriggerInstance
    return { start, end }
  })
  const open = (pin.end - pin.start) / 1.5
  const steps = {
    'hero still in view': pin.start - 852,
    'before the pin': pin.start - 200,
    'a quarter open': pin.start + open * 0.25,
    'half open': pin.start + open * 0.5,
    'nearly open': pin.start + open * 0.9,
    'past the pin': pin.end + 300,
  }
  const seen: Record<string, boolean> = {}
  for (const [name, top] of Object.entries(steps)) seen[`down, ${name}`] = await scrollAndRead(page, () => frame, top)
  for (const [name, top] of Object.entries(steps).reverse()) seen[`up, ${name}`] = await scrollAndRead(page, () => frame, top)
  expect(Object.keys(seen).filter((name) => !seen[name])).toEqual([])

  // The reader can tell "gone" from "there": hidden at the top and over the footer.
  expect(await scrollAndRead(page, () => frame, 0)).toBe(false)
  expect(await scrollAndRead(page, () => frame, 99999)).toBe(false)
})
