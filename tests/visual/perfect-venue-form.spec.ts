import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// The embed on /meetings and /legal-corporate/*: the space is held and a form shape shows until Perfect Venue's real fields are in.
// Their script is stubbed: it adds the iframe at height="500px", then sets the real height once the form has drawn (measured 28 Dec 2026).
const EMBED = readFileSync('docs/reference/site-head/perfect-venue-form.html', 'utf8')
const FORM_HEIGHT = 563.5 // the same at every width
const SDK = 'https://js.perfectvenue.com/v1/index.js'

const open = async (page: Page, script: string | null) => {
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url === 'https://guild.test/') return route.fulfill({ contentType: 'text/html', body: `<body style="margin:0">${EMBED}<footer>After</footer></body>` })
    if (url === SDK && script !== null) return route.fulfill({ contentType: 'text/javascript', body: script })
    return route.abort()
  })
  await page.goto('https://guild.test/')
}
const addFrame = `const f = document.createElement('iframe'); f.setAttribute('height', '500px'); f.width = '100%'; f.style.border = 0;
  document.querySelector('[data-pv-venue-contact-form-id="93fab36d11"]').append(f);`
const footerTop = (page: Page) => page.locator('footer').evaluate((element) => element.getBoundingClientRect().top)

for (const width of [360, 390, 650, 800, 991, 1440]) {
  // MUTATION: without the min-height the footer moves from 0; without the :has() rule the shape never goes. Red both ways.
  test(`the page does not move while the form loads at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await open(page, addFrame)
    const shape = page.locator('.pv-form_shape')
    await expect(page.locator('iframe')).toBeAttached()
    await expect(shape).toBeVisible()
    expect(await footerTop(page)).toBe(FORM_HEIGHT)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)

    await page.locator('iframe').evaluate((frame) => frame.setAttribute('height', '563.5'))
    await expect(shape).toBeHidden()
    await expect(page.locator('iframe')).toBeVisible()
    await expect(page.locator('.pv-form_help')).toBeHidden()
    expect(await footerTop(page)).toBe(FORM_HEIGHT)
  })
}

const skipDelay = (page: Page) => page.evaluate(() => document.getAnimations().forEach((animation) => animation.effect?.getComputedTiming().iterations === Infinity || animation.finish()))

test('the email and phone show when the form never loads, and only then', async ({ page }) => {
  await open(page, null)
  const help = page.locator('.pv-form_help')
  await expect(help).toBeHidden()
  await skipDelay(page)
  await expect(help).toBeVisible()
  await expect(page.locator('.pv-form_shape')).toBeHidden()
  await expect(help.getByRole('link')).toHaveText(['outreach@oramhotels.com', '(619) 795-6000'])
  expect(await help.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(['mailto:outreach@oramhotels.com', 'tel:+16197956000'])
})

test('a form that arrives late replaces the email and phone', async ({ page }) => {
  await open(page, addFrame)
  await expect(page.locator('iframe')).toBeAttached()
  await skipDelay(page)
  await expect(page.locator('.pv-form_help')).toBeVisible()
  await page.locator('iframe').evaluate((frame) => frame.setAttribute('height', '563.5'))
  await expect(page.locator('.pv-form_help')).toBeHidden()
  await expect(page.locator('iframe')).toBeVisible()
})
