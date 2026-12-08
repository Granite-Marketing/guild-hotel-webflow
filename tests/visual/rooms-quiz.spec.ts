import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * F26 rooms quiz: one step at a time, click to answer and advance, back
 * keeps answers, and step 3 reveals the client's main room for the three
 * answers, then its alternate (#634), with a count box on cards that need
 * more than one room and the room block line for 5+ guests.
 *
 * Fixture rooms: the ten rooms of the client's table in CMS sort order, plus
 * the four accessible rooms the table leaves out. CMS Nest never fills.
 *
 * Serves the repo root with esbuild. GSAP loads from a CDN, so this needs
 * network.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/rooms-quiz.html'
const FADE_SETTLE_MS = 700
const ACCESSIBLE_ROOMS = ['society-king', 'artisan-king', 'apprentice-queen-ada', 'apprentice-king-ada']

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/rooms-quiz.ts'],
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

const load = async (page: Page, width = 1440) => {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(`${origin}${FIXTURE_PATH}`, { waitUntil: 'networkidle' })
}

const panel = (page: Page, step: number) => page.locator(`[data-rooms-quiz-step="${step}"]`)
const option = (page: Page, slug: string) => page.locator(`[data-rooms-quiz-option="${slug}"]`)
const card = (page: Page, slug: string) => page.locator(`.w-dyn-item:has(> a[href="/rooms/${slug}"])`)
const countBox = (page: Page, slug: string) => card(page, slug).locator('[data-rooms-quiz-count]')
const results = (page: Page) => page.locator('[data-rooms-quiz-results]')
const closest = (page: Page) => page.locator('[data-rooms-quiz-closest]')
const empty = (page: Page) => page.locator('[data-rooms-quiz-empty]')
const loading = (page: Page) => page.locator('[data-rooms-quiz-loading]')
const groupLine = (page: Page) => page.locator('[data-rooms-quiz-group]')
const restart = (page: Page) => page.locator('[data-rooms-quiz-restart]')

const answer = async (page: Page, slugs: string[]) => {
  for (const slug of slugs) await option(page, slug).click()
}

// The rooms of the visible cards, in the order they show.
const shownRooms = async (page: Page) => {
  await expect(results(page).first()).toBeVisible()
  return page
    .locator('[fs-cmsnest-element="list"] .w-dyn-item:not(.is-hidden) > a[href^="/rooms/"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')?.replace('/rooms/', '')))
}

for (const width of [390, 1440]) {
  test(`Q1 at ${width}: two guests, business trip, best value shows Cozy King then Guild Double only`, async ({ page }) => {
    await load(page, width)
    await answer(page, ['two-guests', 'business-trip', 'best-value'])
    expect(await shownRooms(page)).toEqual(['cozy-king', 'guild-double'])
    await expect(card(page, 'cozy-king')).toBeVisible()
    await expect(card(page, 'guild-double')).toBeVisible()
    await expect(page.locator('.w-dyn-item.is-wide')).toHaveCount(0)
  })
}

test('load shows step 1 only, with steps 2 and 3 and the results hidden', async ({ page }) => {
  await load(page)
  await expect(panel(page, 1)).toBeVisible()
  await expect(panel(page, 2)).toBeHidden()
  await expect(panel(page, 3)).toBeHidden()
  for (const section of await results(page).all()) await expect(section).toBeHidden()
})

test('clicking an option marks it pressed, shows step 2 and focuses its question', async ({ page }) => {
  await load(page)
  await option(page, 'two-guests').click()
  await expect(option(page, 'two-guests')).toHaveAttribute('aria-pressed', 'true')
  await expect(option(page, 'two-guests')).toHaveClass(/is-active/)
  await expect(panel(page, 1)).toBeHidden()
  await expect(panel(page, 2)).toBeVisible()
  await expect(panel(page, 2).locator('h2')).toBeFocused()
})

test('the selected option keeps is-fill and its variant classes', async ({ page }) => {
  await load(page)
  await option(page, 'just-me').click()
  await expect(option(page, 'just-me')).toHaveClass('button is-chamfer is-outline-light is-fill is-active')
})

test('an option click does not jump the page to the top', async ({ page }) => {
  await load(page)
  await page.evaluate(() => window.scrollTo(0, 60))
  // Playwright scrolls a target into view before clicking; settle that first.
  await option(page, 'two-guests').scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => window.scrollY)
  expect(before).toBeGreaterThan(0)
  await option(page, 'two-guests').click()
  await expect(panel(page, 2)).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
  expect(page.url()).not.toContain('#')
})

test('Enter on a focused option advances the step', async ({ page }) => {
  await load(page)
  await option(page, 'just-me').focus()
  await page.keyboard.press('Enter')
  await expect(panel(page, 2)).toBeVisible()
  await expect(option(page, 'just-me')).toHaveAttribute('aria-pressed', 'true')
})

test('Q1: a row with no alternate shows its main room alone, full width', async ({ page }) => {
  await load(page)
  await answer(page, ['3-4-guests', 'business-trip', 'best-value'])
  expect(await shownRooms(page)).toEqual(['guild-double'])
  await expect(card(page, 'guild-double')).toHaveClass(/is-wide/)
})

test('Q1: the main room shows before its alternate even when the CMS sorts it later', async ({ page }) => {
  await load(page)
  await answer(page, ['3-4-guests', 'couples-getaway', 'best-value'])
  expect(await shownRooms(page)).toEqual(['guild-double', 'cozy-king'])
})

test('Q1: results show at once without CMS Nest, and the closest, empty and loading lines never show', async ({ page }) => {
  await load(page)
  await answer(page, ['just-me', 'celebration', 'street-view'])
  expect((await shownRooms(page)).length).toBeGreaterThan(0)
  await expect(closest(page)).toBeHidden()
  await expect(empty(page)).toBeHidden()
  await expect(loading(page)).toBeHidden()
})

// MUTATION: adding { room: 'society-king' } to the two-guests|business-trip|best-value row in roomsQuizResults.ts turns this red.
test('Q2: the accessible rooms never show', async ({ page }) => {
  await load(page)
  for (const picks of [
    ['two-guests', 'business-trip', 'best-value'],
    ['5-plus-guests', 'family-and-friends', 'courtyard-view'],
  ]) {
    await answer(page, picks)
    const shown = await shownRooms(page)
    expect(shown.length).toBeGreaterThan(0)
    for (const slug of ACCESSIBLE_ROOMS) {
      expect(shown).not.toContain(slug)
      await expect(card(page, slug)).toBeHidden()
    }
    await restart(page).click()
  }
})

test('Q5: a 2x main room shows "2x Rooms" and its single alternate shows no box', async ({ page }) => {
  await load(page)
  await answer(page, ['3-4-guests', 'couples-getaway', 'street-view'])
  expect(await shownRooms(page)).toEqual(['guild-city-level-loft', 'guild-loft-suite'])
  await expect(countBox(page, 'guild-city-level-loft')).toBeVisible()
  await expect(countBox(page, 'guild-city-level-loft')).toHaveText('2x Rooms')
  await expect(countBox(page, 'guild-loft-suite')).toBeHidden()
})

test('Q5: a 3x main room shows "3x Rooms"', async ({ page }) => {
  await load(page)
  await answer(page, ['5-plus-guests', 'family-and-friends', 'courtyard-view'])
  expect((await shownRooms(page))[0]).toBe('cozy-courtyard-king')
  await expect(countBox(page, 'cozy-courtyard-king')).toBeVisible()
  await expect(countBox(page, 'cozy-courtyard-king')).toHaveText('3x Rooms')
})

test('Q6: the room block line shows for 5+ guests only', async ({ page }) => {
  await load(page)
  await answer(page, ['5-plus-guests', 'business-trip', 'quiet'])
  await expect(groupLine(page)).toBeVisible()
  await restart(page).click()
  await expect(groupLine(page)).toBeHidden()
  for (const guests of ['just-me', 'two-guests', '3-4-guests']) {
    await answer(page, [guests, 'business-trip', 'quiet'])
    await expect(results(page).first()).toBeVisible()
    await expect(groupLine(page)).toBeHidden()
    await restart(page).click()
  }
})

test('Q7: a high-floor alternate shows its room with "High floor"', async ({ page }) => {
  await load(page)
  await answer(page, ['two-guests', 'couples-getaway', 'quiet'])
  expect(await shownRooms(page)).toEqual(['city-level-below-ground', 'cozy-king'])
  await expect(countBox(page, 'cozy-king')).toHaveText('High floor')
  await expect(countBox(page, 'cozy-king')).toBeVisible()
  await expect(countBox(page, 'city-level-below-ground')).toBeHidden()
})

test('Q7: "Two Cozy Kings" shows the Cozy King card with "2x Rooms"', async ({ page }) => {
  await load(page)
  await answer(page, ['3-4-guests', 'couples-getaway', 'best-value'])
  await expect(countBox(page, 'cozy-king')).toHaveText('2x Rooms')
  await expect(countBox(page, 'cozy-king')).toBeVisible()
})

test('Q7: a "plus" alternate shows both rooms', async ({ page }) => {
  await load(page)
  await answer(page, ['5-plus-guests', 'couples-getaway', 'street-view'])
  expect(await shownRooms(page)).toEqual(['two-bedroom-loft-suite', 'guild-loft-suite', 'guild-city-level-loft'])
  await expect(card(page, 'guild-city-level-loft')).toHaveClass(/is-wide/)
})

test('Q7: "Room block" and "Two or more rooms" alternates add no card', async ({ page }) => {
  await load(page)
  await answer(page, ['5-plus-guests', 'couples-getaway', 'spaciousness'])
  expect(await shownRooms(page)).toEqual(['two-bedroom-loft-suite'])
  await expect(groupLine(page)).toBeVisible()
})

test('the live slug "elevator-proximity" still resolves as best value until the CMS rename', async ({ page }) => {
  await load(page)
  await option(page, 'best-value').evaluate((link) => link.setAttribute('data-rooms-quiz-option', 'elevator-proximity'))
  await answer(page, ['two-guests', 'business-trip', 'elevator-proximity'])
  expect(await shownRooms(page)).toEqual(['cozy-king', 'guild-double'])
})

test('after step 3 the step 3 panel stays visible with its pick pressed', async ({ page }) => {
  await load(page)
  await answer(page, ['two-guests', 'couples-getaway', 'quiet'])
  await expect(panel(page, 3)).toBeVisible()
  await expect(option(page, 'quiet')).toHaveAttribute('aria-pressed', 'true')
})

test('AE3: back on step 3 shows step 2 with its answer pressed, and a new pick replaces it', async ({ page }) => {
  await load(page)
  await answer(page, ['two-guests', 'couples-getaway'])
  await panel(page, 3).locator('[data-rooms-quiz-back]').click()
  await expect(panel(page, 2)).toBeVisible()
  await expect(panel(page, 3)).toBeHidden()
  await expect(option(page, 'couples-getaway')).toHaveAttribute('aria-pressed', 'true')
  await option(page, 'business-trip').click()
  await expect(option(page, 'business-trip')).toHaveAttribute('aria-pressed', 'true')
  await expect(option(page, 'couples-getaway')).toHaveAttribute('aria-pressed', 'false')
  await expect(option(page, 'couples-getaway')).not.toHaveClass(/is-active/)
  await expect(panel(page, 3)).toBeVisible()
})

test('AE3: back to the quiz from the results clears answers, hides results, count boxes and the 5+ line, and shows step 1', async ({ page }) => {
  await load(page)
  await answer(page, ['5-plus-guests', 'family-and-friends', 'courtyard-view'])
  await expect(groupLine(page)).toBeVisible()
  await restart(page).click()
  await expect(panel(page, 1)).toBeVisible()
  await expect(groupLine(page)).toHaveClass(/is-hidden/)
  await expect(page.locator('[data-rooms-quiz-count]:not(.is-hidden)')).toHaveCount(0)
  await expect(countBox(page, 'cozy-courtyard-king')).toHaveText('')
  await expect(panel(page, 3)).toBeHidden()
  for (const section of await results(page).all()) await expect(section).toBeHidden()
  await expect(page.locator('[data-rooms-quiz-option][aria-pressed="true"]')).toHaveCount(0)
  await expect(page.locator('[data-rooms-quiz-option].is-active')).toHaveCount(0)
})

test('back after a hovered pick shows the previous step resting photo', async ({ page }) => {
  await load(page)
  await option(page, 'two-guests').hover()
  await page.waitForTimeout(FADE_SETTLE_MS)
  await option(page, 'two-guests').click()
  await panel(page, 2).locator('[data-rooms-quiz-back]').click()
  await page.waitForTimeout(FADE_SETTLE_MS)
  const step1 = panel(page, 1)
  await expect(step1.locator('[data-hover-swap-media="default"]')).toHaveClass(/is-active/)
  await expect(step1.locator('[data-hover-swap-media="two-guests"]')).not.toHaveClass(/is-active/)
})
