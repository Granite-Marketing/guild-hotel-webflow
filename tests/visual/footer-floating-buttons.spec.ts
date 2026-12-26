import { expect, test, type Locator, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * SW-05 (#941). The accessibility button and the round privacy button are
 * gone while the site footer is on screen and back above it. The privacy
 * banner, the settings window and an open accessibility menu are never hidden.
 * Stand-ins for both services: fixtures/footer-floating-buttons.ts.
 */

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/footer-floating-buttons.ts'],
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

type Fixture = { showPrivacy: (view: string) => void; addAccessibility: () => void }

const showPrivacy = (page: Page, view: 'banner' | 'button' | 'settings') =>
  page.evaluate((name) => (window as unknown as Fixture).showPrivacy(name), view)
const addAccessibility = (page: Page) => page.evaluate(() => (window as unknown as Fixture).addAccessibility())

// Playwright locators read open shadow roots.
const privacyButton = (page: Page) => page.locator('#uc-privacy-button')
const accessibilityButton = (page: Page) => page.getByLabel('Open accessibility settings')

const toFooter = (page: Page) => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
/** Just above the footer, over the booking CTA. */
const aboveFooter = (page: Page) =>
  page.evaluate(() => {
    const top = document.querySelector('.section_footer-links')!.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top - window.innerHeight - 50)
  })

/** The link takes the click at its own centre, so nothing covers it. */
const isUncovered = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const link = document.querySelector(target)!
    const rect = link.getBoundingClientRect()
    return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === link
  }, selector)

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test.describe(`SW-05 at ${viewport.width}px`, () => {
    test.use({ viewport })
    let errors: string[] = []

    test.beforeEach(async ({ page }) => {
      errors = []
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(`${origin}/tests/visual/fixtures/footer-floating-buttons.html`)
    })

    test.afterEach(() => {
      expect(errors).toEqual([])
    })

    test('both buttons leave at the footer and return above it', async ({ page }) => {
      await showPrivacy(page, 'button')
      await addAccessibility(page)
      await aboveFooter(page)
      await expect(privacyButton(page)).toBeVisible()
      await expect(accessibilityButton(page)).toBeVisible()

      await toFooter(page)
      await expect(privacyButton(page)).toBeHidden()
      await expect(accessibilityButton(page)).toBeHidden()
      expect(await isUncovered(page, '[data-link-left]')).toBe(true)
      expect(await isUncovered(page, '[data-link-right]')).toBe(true)

      await aboveFooter(page)
      await privacyButton(page).click({ trial: true })
      await accessibilityButton(page).click({ trial: true })
    })

    test('both buttons sit the same distance from the side and the bottom, also after a redraw (L-06)', async ({ page }) => {
      // MUTATION: leaving the privacy service's own 40px turns this red.
      await showPrivacy(page, 'banner')
      await addAccessibility(page)
      await page.locator('#accept').click()
      const edges = (button: Locator) =>
        button.evaluate((element) => {
          const rect = element.getBoundingClientRect()
          const { clientWidth, clientHeight } = document.documentElement
          return { side: Math.min(rect.left, clientWidth - rect.right), bottom: clientHeight - rect.bottom }
        })
      const accessibility = await edges(accessibilityButton(page))
      await expect.poll(() => edges(privacyButton(page))).toEqual(accessibility)
      await showPrivacy(page, 'settings')
      await page.locator('#uc-close-button').click()
      await expect.poll(() => edges(privacyButton(page))).toEqual(accessibility)
    })

    test('a hidden button cannot take focus', async ({ page }) => {
      await showPrivacy(page, 'button')
      await addAccessibility(page)
      await toFooter(page)
      await expect(privacyButton(page)).toBeHidden()
      await expect(accessibilityButton(page)).toBeHidden()
      await page.locator('[data-link-right]').focus()
      await page.keyboard.press('Tab')
      await privacyButton(page).evaluate((button) => button.focus())
      await accessibilityButton(page).evaluate((button) => button.focus())
      const holders = await page.evaluate(() =>
        [document.querySelector('#usercentrics-cmp-ui'), document.querySelector('.es-portal-root')!.children[0]].map(
          (host) => host!.shadowRoot!.activeElement,
        ),
      )
      expect(holders).toEqual([null, null])
    })

    test('the first-visit banner stays at the footer, and answering it there leaves no button behind', async ({ page }) => {
      await showPrivacy(page, 'banner')
      await toFooter(page)
      await expect(page.locator('#accept')).toBeVisible()
      await page.locator('#accept').click()
      await expect(privacyButton(page)).toBeHidden()
      await aboveFooter(page)
      await expect(privacyButton(page)).toBeVisible()
    })

    test('settings opened at the footer show and take focus, and closing them leaves no button behind', async ({ page }) => {
      await showPrivacy(page, 'button')
      await toFooter(page)
      await expect(privacyButton(page)).toBeHidden()
      await showPrivacy(page, 'settings')
      await expect(page.locator('#uc-close-button')).toBeVisible()
      // MUTATION: hiding the shared host instead of the button makes the service's own focus call fail.
      expect(await page.evaluate(() => document.activeElement?.id)).toBe('usercentrics-cmp-ui')
      await page.locator('#uc-close-button').click()
      await expect(privacyButton(page)).toBeHidden()
    })

    test('an open accessibility menu stays usable at the footer', async ({ page }) => {
      await addAccessibility(page)
      await accessibilityButton(page).click()
      await toFooter(page)
      await page.getByLabel('Close panel').click()
      await expect(page.locator('#accessibility-panel')).toHaveCount(0)
      await expect(accessibilityButton(page)).toBeHidden()
      await aboveFooter(page)
      await expect(accessibilityButton(page)).toBeVisible()
    })

    test('services that load while the footer is on screen never show their button', async ({ page }) => {
      await toFooter(page)
      await page.waitForTimeout(300)
      await showPrivacy(page, 'button')
      await addAccessibility(page)
      await expect(privacyButton(page)).toBeHidden()
      await expect(accessibilityButton(page)).toBeHidden()
      await aboveFooter(page)
      await expect(privacyButton(page)).toBeVisible()
      await expect(accessibilityButton(page)).toBeVisible()
    })

    test('without either service nothing happens', async ({ page }) => {
      await toFooter(page)
      await aboveFooter(page)
      await page.waitForTimeout(400)
    })
  })
}
