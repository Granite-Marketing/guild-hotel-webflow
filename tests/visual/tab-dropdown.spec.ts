import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * tabDropdown (M19): the mobile subnav panel grows its height with easing and
 * staggers the links in; links are clickable as soon as they show; aria-expanded,
 * Escape and focus behave as before; reduced motion is instant.
 *
 * Serves the repo root with esbuild (fixture entry built in memory). GSAP loads
 * from jsDelivr, so this needs network.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/tab-dropdown.html'

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: { 'tab-dropdown': 'tests/visual/fixtures/tab-dropdown.ts' },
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

test.use({ viewport: { width: 390, height: 800 } })

const load = async (page: Page) => {
  await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'networkidle' })
  await expect(page.locator('[data-tab-dropdown-toggle]')).toHaveAttribute('aria-expanded', 'false')
}

const toggle = (page: Page) => page.locator('[data-tab-dropdown-toggle]')
const panelHeight = (page: Page) => page.$eval('[data-tab-dropdown-panel]', (panel) => panel.getBoundingClientRect().height)
const links = (page: Page) => page.locator('[data-tab-dropdown-panel] > a')

test('opening eases the panel height and staggers the links', async ({ page }) => {
  await load(page)
  const closedHeight = await panelHeight(page)
  expect(closedHeight).toBeLessThanOrEqual(41)

  await toggle(page).click()
  // Sample the height over the open tween: it must pass through values between
  // the closed and the settled height, not jump.
  const samples = await page.evaluate(async () => {
    const panel = document.querySelector('[data-tab-dropdown-panel]') as HTMLElement
    const values: number[] = []
    const end = performance.now() + 900
    while (performance.now() < end) {
      values.push(panel.getBoundingClientRect().height)
      await new Promise((resolve) => requestAnimationFrame(resolve))
    }
    return values
  })
  const settled = samples[samples.length - 1]
  expect(settled).toBeGreaterThan(closedHeight + 100)
  expect(samples.some((value) => value > closedHeight + 5 && value < settled - 5)).toBe(true)
  for (let i = 1; i < samples.length; i++) expect(samples[i]).toBeGreaterThanOrEqual(samples[i - 1] - 0.5)

  // Settled: no inline animation leftovers.
  await expect(links(page).last()).toHaveCSS('opacity', '0.62')
  expect(await page.$eval('[data-tab-dropdown-panel]', (panel) => (panel as HTMLElement).style.height)).toBe('')
})

test('links reveal in stagger order', async ({ page }) => {
  await load(page)
  await toggle(page).click()
  await page.waitForTimeout(250)
  const opacities = await links(page).evaluateAll((items) => items.map((item) => Number(getComputedStyle(item).opacity)))
  // Mid-reveal the earlier links are further along than the later ones.
  expect(opacities[1]).toBeGreaterThan(opacities[opacities.length - 1])
})

test('a link is clickable as soon as it is visible', async ({ page }) => {
  await load(page)
  await toggle(page).click()
  const target = links(page).nth(1)
  await expect.poll(() => target.evaluate((item) => getComputedStyle(item).visibility)).toBe('visible')
  await target.click({ trial: true })
  await target.click()
  expect(page.url()).toContain('#lobby')
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
})

test('aria state, Escape and focus return are unchanged', async ({ page }) => {
  await load(page)
  await expect(toggle(page)).toHaveAttribute('aria-controls', 'tab-dropdown-0')
  await toggle(page).click()
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle(page)).toBeFocused()
  // List stays visible while it collapses, then goes.
  await expect(page.locator('[data-tab-dropdown]')).not.toHaveClass(/is-open/)
  expect(await panelHeight(page)).toBeLessThanOrEqual(41)
  await page.locator('[data-fixture="after"]').click()
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
})

test('opening does not change the page height', async ({ page }) => {
  await load(page)
  const before = await page.evaluate(() => document.documentElement.scrollHeight)
  await toggle(page).click()
  await page.waitForTimeout(900)
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(before)
})

test('a quick double tap never leaves the list closed while reporting open', async ({ page }) => {
  await load(page)
  for (const gap of [0, 40, 120, 250]) {
    // Open, then tap again mid-animation (close), then again (open).
    await toggle(page).click()
    await page.waitForTimeout(gap)
    await toggle(page).click()
    await page.waitForTimeout(gap)
    await toggle(page).click()
    await page.waitForTimeout(1200)
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('[data-tab-dropdown]')).toHaveClass(/is-open/)
    expect(await panelHeight(page)).toBeGreaterThan(150)
    await expect(links(page).last()).toHaveCSS('opacity', '0.62')
    await toggle(page).click()
    await page.waitForTimeout(900)
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('[data-tab-dropdown]')).not.toHaveClass(/is-open/)
  }
})

test('open then close mid-animation ends closed and consistent', async ({ page }) => {
  await load(page)
  await toggle(page).click()
  await page.waitForTimeout(100)
  await toggle(page).click()
  await page.waitForTimeout(900)
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('[data-tab-dropdown]')).not.toHaveClass(/is-open/)
  expect(await panelHeight(page)).toBeLessThanOrEqual(41)
})

test('links rise only slightly (under 8px) while opening', async ({ page }) => {
  await load(page)
  await toggle(page).click()
  const rise = await page.evaluate(async () => {
    const link = document.querySelector('[data-tab-dropdown-panel] > a') as HTMLElement
    let max = 0
    const end = performance.now() + 700
    while (performance.now() < end) {
      max = Math.max(max, Math.abs(new DOMMatrix(getComputedStyle(link).transform).m42))
      await new Promise((resolve) => requestAnimationFrame(resolve))
    }
    return max
  })
  expect(rise).toBeLessThan(8)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('opens and closes instantly', async ({ page }) => {
    await load(page)
    await toggle(page).click()
    const opened = await panelHeight(page)
    expect(opened).toBeGreaterThan(150)
    await expect(links(page).first()).toHaveCSS('opacity', '1')
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true')
    await toggle(page).click()
    expect(await panelHeight(page)).toBeLessThanOrEqual(41)
    await expect(page.locator('[data-tab-dropdown]')).not.toHaveClass(/is-open/)
  })
})

test('tabs Webflow wraps in a slot div still become the phone menu', async ({ page }) => {
  await page.goto(`${origin}/tests/visual/fixtures/tab-dropdown-slot.html`, { waitUntil: 'networkidle' })
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(links(page)).toHaveCount(2)
})

test.describe('bars wider than 800px (V16)', () => {
  // Fixture bars sized like the live rows at 1440 (23 Dec): /meetings 1340px,
  // /dining 795px, /gallery 710px, /wellness 691px, /press 481px, plus a fluid
  // row that is 864px at 1440 and 595px at 991.
  const WIDTHS_PATH = '/tests/visual/fixtures/tab-dropdown-widths.html'
  const NARROW_BARS = ['dining', 'gallery', 'wellness', 'press']

  const bar = (page: Page, name: string) => page.locator(`[data-fixture="${name}"]`)
  const barToggle = (page: Page, name: string) => bar(page, name).locator('[data-tab-dropdown-toggle]')

  // What a visitor sees: the compact pill with every tab tucked away, or the full row with no pill.
  const layout = (page: Page, name: string) =>
    bar(page, name).evaluate((element) => {
      const shown = (node: Element | null) => !!node && node.getBoundingClientRect().width > 0
      const tabs = [...element.querySelectorAll('[data-tab-dropdown-panel] > a')]
      const pill = shown(element.querySelector('[data-tab-dropdown-toggle]'))
      if (pill && tabs.every((tab) => !shown(tab))) return 'compact'
      if (!pill && tabs.every((tab) => shown(tab))) return 'full'
      return 'mixed'
    })

  const loadWidths = async (page: Page, width: number) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`${origin}${WIDTHS_PATH}`, { waitUntil: 'networkidle' })
  }

  for (const width of [1440, 991]) {
    test(`at ${width} the 7 venue bar is the compact selector and bars of 800px or less keep their row`, async ({ page }) => {
      await loadWidths(page, width)
      expect(await layout(page, 'meetings')).toBe('compact')
      const pill = await barToggle(page, 'meetings').boundingBox()
      expect(pill?.width).toBeLessThan(260)
      await expect(barToggle(page, 'meetings')).toContainText('Ballroom')

      for (const name of NARROW_BARS) {
        expect(await layout(page, name), name).toBe('full')
      }
      // The row itself is unchanged: no pill styling squeezes the narrow bars.
      expect((await bar(page, 'dining').boundingBox())?.width).toBeCloseTo(795, 0)
      expect((await bar(page, 'press').boundingBox())?.width).toBeCloseTo(481, 0)
    })

    test(`at ${width} choosing a venue from the compact selector works as on phones`, async ({ page }) => {
      await loadWidths(page, width)
      await barToggle(page, 'meetings').click()
      await expect(barToggle(page, 'meetings')).toHaveAttribute('aria-expanded', 'true')
      const venue = bar(page, 'meetings').locator('[data-tab-dropdown-panel] > a', { hasText: 'Terrace' })
      await expect.poll(() => venue.evaluate((item) => getComputedStyle(item).visibility)).toBe('visible')
      await venue.click()
      expect(page.url()).toContain('#terrace')
      await expect(barToggle(page, 'meetings')).toHaveAttribute('aria-expanded', 'false')
      expect(await layout(page, 'meetings')).toBe('compact')
    })
  }

  test('resizing across the thresholds switches bars without a reload', async ({ page }) => {
    await loadWidths(page, 1440)
    expect(await layout(page, 'fluid')).toBe('compact')
    expect(await layout(page, 'dining')).toBe('full')

    await page.setViewportSize({ width: 991, height: 900 })
    await expect.poll(() => layout(page, 'fluid')).toBe('full')
    expect(await layout(page, 'meetings')).toBe('compact')

    // Below 768px every bar is the compact selector, as today.
    await page.setViewportSize({ width: 390, height: 900 })
    for (const name of ['meetings', 'fluid', ...NARROW_BARS]) {
      await expect.poll(() => layout(page, name), name).toBe('compact')
    }

    await page.setViewportSize({ width: 1440, height: 900 })
    await expect.poll(() => layout(page, 'fluid')).toBe('compact')
    await expect.poll(() => layout(page, 'dining')).toBe('full')
    expect(await layout(page, 'meetings')).toBe('compact')
  })
})
