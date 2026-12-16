import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * EV1 (#796): a link to a section of the current page written with its full
 * address works like a `#section` link. Inside a dialog it closes every open
 * dialog, frees the page scroll, lands the section clear of the nav and
 * focuses it. Links that are not plain clicks to a section here stay with the
 * browser. GSAP and Lenis load from jsDelivr, so this needs network.
 */

const PATH = '/tests/visual/fixtures/section-links.html'
const OTHER_PATH = '/tests/visual/fixtures/modal-back-chain.html'
const NAV_HEIGHT = 80

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/section-links.ts', 'tests/visual/fixtures/modal-back-chain.ts'],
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

const load = async (page: Page, suffix = '') => {
  await page.goto(`${origin}${PATH}${suffix}`)
  // Survives a same-page scroll, gone after a page load.
  await page.evaluate(() => Object.assign(window, { __sameLoad: true }))
}
const openBooking = async (page: Page) => {
  await page.locator('#open-booking').click()
  await expect(page.locator('#booking')).toHaveClass(/is-open/)
}
const expectSameLoad = async (page: Page) =>
  expect(await page.evaluate(() => (window as unknown as { __sameLoad?: boolean }).__sameLoad)).toBe(true)
const sectionTop = (page: Page) =>
  page.locator('#proposal').evaluate((section) => Math.round(section.getBoundingClientRect().top))
/** The section rests just under the nav and stays there (nothing scrolls it again). */
const expectLanded = async (page: Page) => {
  await expect.poll(() => sectionTop(page)).toBe(NAV_HEIGHT)
  await page.waitForTimeout(400)
  expect(await sectionTop(page)).toBe(NAV_HEIGHT)
  expect(await page.evaluate(() => document.documentElement.dataset.webflowScroll)).toBeUndefined()
}
const expectClosedOnSection = async (page: Page) => {
  await expect(page.locator('[role="dialog"].is-open')).toHaveCount(0)
  await expect(page.locator('[data-modal-overlay]')).not.toHaveClass(/is-open/)
  await expectLanded(page)
  await expect(page.locator('#proposal')).toBeFocused()
  await expect(page.locator('html')).not.toHaveClass(/lenis-stopped/)
  await page.mouse.move(200, 300)
  await page.mouse.wheel(0, 300)
  await expect.poll(() => sectionTop(page)).toBeLessThan(NAV_HEIGHT)
}

for (const width of [390, 1440]) {
  test.describe(`at ${width}`, () => {
    test.use({ viewport: { width, height: 800 } })

    test('in a dialog: closes it, scrolls to the section and focuses it', async ({ page }) => {
      await load(page)
      await openBooking(page)
      await page.locator('#booking-full').click()
      await expectClosedOnSection(page)
      await expectSameLoad(page)
    })

    test('in a nested dialog: closes every dialog', async ({ page }) => {
      await load(page)
      await openBooking(page)
      await page.locator('#open-table').click()
      await expect(page.locator('#table')).toHaveClass(/is-open/)
      await page.locator('#table-full').click()
      await expectClosedOnSection(page)
    })

    test('with no dialog open: lands where the #section link lands', async ({ page }) => {
      await load(page)
      await page.locator('#page-hash').click()
      await expectLanded(page)
      await load(page)
      const clicked = Date.now()
      await page.locator('#page-full').click()
      await expectLanded(page)
      expect(Date.now() - clicked).toBeGreaterThan(900) // the calm scroll, not a jump
      await expectSameLoad(page)
    })

    test('from another page: the link opens the page at the section', async ({ page }) => {
      await page.goto(`${origin}${OTHER_PATH}`)
      await page.evaluate((href) => {
        const link = Object.assign(document.createElement('a'), { href, textContent: 'host an event', id: 'away' })
        document.querySelector('main')?.append(link)
      }, `${PATH}#proposal`)
      await page.locator('#away').click()
      await page.waitForURL(`${origin}${PATH}#proposal`)
      await expect.poll(() => sectionTop(page)).toBe(NAV_HEIGHT)
    })
  })
}

test.describe('opened at a section while the page is still loading', () => {
  /** Keeps `load` waiting (a slow form embed) and pins a block above the section (1000px more page) after the first landing. */
  const openSlowly = async (page: Page) => {
    await page.route('**/never-loads.png', () => {})
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        document.body.append(Object.assign(new Image(), { src: '/never-loads.png' }))
        setTimeout(() => {
          ScrollTrigger.create({ trigger: 'main', pin: true, start: 'top top', end: '+=1000' })
          ScrollTrigger.refresh()
          document.documentElement.dataset.grown = ''
        }, 600)
      })
    })
    await page.goto(`${origin}${PATH}#proposal`, { waitUntil: 'commit' })
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
  }

  // MUTATION: dropping the refresh listener in modals turns this red.
  test('the section stays put when the layout above it grows', async ({ page }) => {
    await openSlowly(page)
    await expect(page.locator('html')).toHaveAttribute('data-grown', '')
    await expect.poll(() => sectionTop(page), { timeout: 2000 }).toBe(NAV_HEIGHT)
    expect(await page.evaluate(() => document.readyState)).not.toBe('complete')
  })

  // MUTATION: dropping visitorMoved in modals turns this red.
  test('a visitor who scrolls first is left where they are', async ({ page }) => {
    await openSlowly(page)
    await page.mouse.move(200, 300)
    await page.mouse.wheel(0, -500)
    await expect(page.locator('html')).toHaveAttribute('data-grown', '')
    await page.waitForTimeout(6000) // past the 5s limit in modals.ts
    expect(await sectionTop(page)).toBeGreaterThan(400)
  })
})

test('a dialog opened by the page address does not come back', async ({ page }) => {
  await load(page, '#booking')
  await expect(page.locator('#booking')).toHaveClass(/is-open/)
  await page.locator('#booking-full').click()
  await expectClosedOnSection(page)
  expect(new URL(page.url()).hash).toBe('#proposal')
  await page.goto(`${origin}${OTHER_PATH}`)
  await page.goBack()
  await expect(page.locator('#proposal')).toBeInViewport()
  await expect(page.locator('[role="dialog"].is-open')).toHaveCount(0)
})

// MUTATION: comparing the query string even when the link has none turns this red.
test('tracking parameters in the page address do not turn the link into a page load', async ({ page }) => {
  await load(page, '?utm_source=newsletter')
  await openBooking(page)
  await page.locator('#booking-full').click()
  await expectClosedOnSection(page)
  await expectSameLoad(page)
})

test.describe('left to the browser', () => {
  // MUTATION: falling back to another section in fullAddressSection turns this red.
  test('a section that does not exist here', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await load(page)
    await openBooking(page)
    await page.locator('#booking-missing').click()
    await expect(page).toHaveURL(/#nowhere$/)
    await page.locator('#booking-malformed').click()
    await expect(page).toHaveURL(/#%E0%A4%A$/)
    await expect(page.locator('#booking')).toHaveClass(/is-open/)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    expect(errors).toEqual([])
  })

  // MUTATION: dropping the path check in fullAddressSection turns this red.
  test('another page', async ({ page }) => {
    await load(page)
    await openBooking(page)
    await page.locator('#booking-other').click()
    await page.waitForURL(`${origin}${OTHER_PATH}#proposal`)
  })

  for (const where of ['page', 'booking']) {
    // MUTATION: dropping the target check in fullAddressSection turns this red.
    test(`a new tab link (${where})`, async ({ page, context: browser }) => {
      await load(page)
      if (where === 'booking') await openBooking(page)
      const [tab] = await Promise.all([browser.waitForEvent('page'), page.locator(`#${where}-new-tab`).click()])
      await expect(tab).toHaveURL(`${origin}${PATH}#proposal`)
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
      if (where === 'booking') await expect(page.locator('#booking')).toHaveClass(/is-open/)
    })

    // MUTATION: dropping the key checks in isPlainClick turns this red.
    test(`a click with a modifier key (${where})`, async ({ page, context: browser }) => {
      await load(page)
      if (where === 'booking') await openBooking(page)
      const [tab] = await Promise.all([
        browser.waitForEvent('page'),
        page.locator(`#${where}-full`).click({ modifiers: ['ControlOrMeta'] }),
      ])
      await expect(tab).toHaveURL(`${origin}${PATH}#proposal`)
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
      if (where === 'booking') await expect(page.locator('#booking')).toHaveClass(/is-open/)
    })
  }
})

test.describe('not section links', () => {
  // MUTATION: dropping the dialog check in fullAddressSection turns this red.
  test('a place inside the open dialog keeps the dialog open', async ({ page }) => {
    await load(page)
    await openBooking(page)
    await page.locator('#booking-inner').click()
    await page.waitForTimeout(300)
    await expect(page.locator('#booking')).toHaveClass(/is-open/)
  })

  // MUTATION: dropping the dialog check in fullAddressSection turns this red.
  test('a full address naming a dialog is not treated as a section', async ({ page }) => {
    await load(page)
    await openBooking(page)
    await page.locator('#booking-dialog').click()
    await page.waitForTimeout(300)
    await expect(page.locator('[role="dialog"].is-open')).toHaveCount(1)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  // MUTATION: dropping the data-modal-open check in fullAddressSection turns this red.
  test('a dialog trigger opens its dialog whatever its address', async ({ page }) => {
    await load(page)
    await page.locator('#page-trigger').click()
    await expect(page.locator('#booking')).toHaveClass(/is-open/)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  // MUTATION: dropping the nav menu check in anchorScroll turns this red.
  test('a menu link is left alone, so the menu can close itself', async ({ page }) => {
    await load(page)
    await page.locator('#menu-full').click()
    await expect(page.locator('html')).toHaveAttribute('data-webflow-scroll', '#proposal')
  })
})
