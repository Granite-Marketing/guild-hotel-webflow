import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * F26 rooms quiz: one step at a time, click to answer and advance, back
 * keeps answers, and step 3 reveals the client's one room for the three
 * answers (RQ1, #794), with the room block line for 5+ guests.
 *
 * Fixture rooms: the ten rooms of the client's table in CMS sort order, plus
 * the four accessible rooms the table leaves out. CMS Nest never fills.
 *
 * Serves the repo root with esbuild. GSAP loads from a CDN, so this needs
 * network.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/rooms-quiz.html'
const FADE_SETTLE_MS = 700
const ACCESSIBLE_ROOMS = ['society-king-ada', 'artisan-king-ada', 'apprentice-queen-ada', 'apprentice-king-ada']

// The client's labels on the options, as the Quiz Options slugs read.
const SLUGS: Record<string, string> = {
  'Just me': 'just-me',
  'Two guests': 'two-guests',
  '3-4 guests': '3-4-guests',
  '5+ guests': '5-plus-guests',
  'Couples Getaway': 'couples-getaway',
  'Business Trip': 'business-trip',
  'Family & Friends': 'family-and-friends',
  Celebration: 'celebration',
  'Extended Stay': 'extended-stay',
  Spaciousness: 'spaciousness',
  'Best Value': 'best-value',
  'Courtyard View': 'courtyard-view',
  'Street View': 'street-view',
  Quiet: 'quiet',
}
const clientResults = (
  JSON.parse(readFileSync('docs/feedback/source/2026-12-16/rooms-quiz-lookup-data.json', 'utf8')) as {
    results: Record<string, { room_id: string }>
  }
).results
const answerSets = Object.entries(clientResults).map(([key, result]) => ({
  slugs: key.split('|').map((label) => SLUGS[label]),
  room: result.room_id,
}))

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
const restart = (page: Page) => page.locator('[data-rooms-quiz-restart]')

const answer = async (page: Page, slugs: string[]) => {
  for (const slug of slugs) await option(page, slug).click()
}

// The rooms of the visible cards.
const shownRooms = async (page: Page) => {
  await expect(results(page).first()).toBeVisible()
  return page
    .locator('[fs-cmsnest-element="list"] .w-dyn-item:not(.is-hidden) > a[href^="/rooms/"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')?.replace('/rooms/', '')))
}

for (const width of [390, 1440]) {
  test(`RQ1 at ${width}: one card shows, full width, and every other room card is hidden`, async ({ page }) => {
    await load(page, width)
    await answer(page, ['two-guests', 'business-trip', 'best-value'])
    expect(await shownRooms(page)).toEqual(['cozy-king'])
    const list = page.locator('.rooms-collection-room-grid_list')
    const cards = list.locator('> .w-dyn-item')
    await expect(cards).toHaveCount(14)
    await expect(cards.filter({ visible: true })).toHaveCount(1)
    await expect(card(page, 'cozy-king')).toBeVisible()
    // The link holds the photo: the item around it can span the row while the photo fills only half.
    const photo = card(page, 'cozy-king').locator('> a')
    expect((await photo.boundingBox())?.width).toBe((await list.boundingBox())?.width)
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

// Answers through the DOM, synchronously, so all 100 sets run in one page without waiting on the crossfades.
// MUTATION: changing any room in roomsQuizResults.ts turns this red.
for (const retake of ['after a restart', 'by answering again on the open results']) {
  test(`RQ1: all 100 answer sets show the client's one room, and no accessible room, ${retake}`, async ({ page }) => {
    await load(page)
    const shown = await page.evaluate(
      ({ sets, restarts }) =>
        sets.map((slugs) => {
          if (restarts) document.querySelector<HTMLElement>('[data-rooms-quiz-restart]')?.click()
          slugs.forEach((slug) => document.querySelector<HTMLElement>(`[data-rooms-quiz-option="${slug}"]`)?.click())
          const cards = Array.from(document.querySelectorAll<HTMLElement>('.rooms-collection-room-grid_list > .w-dyn-item'))
          return {
            rooms: cards
              .filter((item) => getComputedStyle(item).visibility === 'visible')
              .map((item) => item.querySelector('a')?.getAttribute('href')?.replace('/rooms/', '')),
          }
        }),
      { sets: answerSets.map(({ slugs }) => slugs), restarts: retake === 'after a restart' },
    )
    expect(shown).toHaveLength(100)
    expect(shown).toEqual(answerSets.map(({ room }) => ({ rooms: [room] })))
    for (const { rooms } of shown) expect(ACCESSIBLE_ROOMS).not.toContain(rooms[0])
  })
}

test('RQ1: one card shows when cards arrive after load and CMS Nest fills them with nested items', async ({ page }) => {
  await load(page)
  await page.evaluate(() => {
    const list = document.querySelector<HTMLElement>('.rooms-collection-room-grid_list')
    const cards = Array.from(list?.querySelectorAll<HTMLElement>(':scope > .w-dyn-item') ?? [])
    const cardOf = (slug: string) => cards.find((item) => item.querySelector(`a[href="/rooms/${slug}"]`))
    // The wanted room and an accessible one load late, as fresh markup the module has not seen.
    for (const slug of ['cozy-king', 'society-king-ada']) {
      const late = cardOf(slug)
      if (!late) throw new Error(`no ${slug} card in the fixture`)
      const fresh = late.cloneNode(true) as HTMLElement
      fresh.classList.remove('is-hidden')
      fresh.inert = false
      fresh.querySelector('[data-rooms-quiz-count]')!.textContent = '2x Rooms'
      late.remove()
      list?.append(fresh)
    }
    list?.querySelectorAll('[fs-cmsnest-element="nest-target"]').forEach((target) => {
      target.outerHTML =
        '<div class="w-dyn-list"><div class="w-dyn-items"><div class="w-dyn-item"><a href="/rooms/guild-double">nested</a></div></div></div>'
    })
  })
  await answer(page, ['two-guests', 'business-trip', 'best-value'])
  await expect(card(page, 'cozy-king')).toBeVisible()
  await expect(page.locator('.rooms-collection-room-grid_list > .w-dyn-item').filter({ visible: true })).toHaveCount(1)
  await expect(countBox(page, 'cozy-king')).toBeHidden()
  await expect(countBox(page, 'cozy-king')).toHaveText('')
})

test('results show at once without CMS Nest, and the closest, empty and loading lines never show', async ({ page }) => {
  await load(page)
  await answer(page, ['just-me', 'celebration', 'street-view'])
  expect((await shownRooms(page)).length).toBeGreaterThan(0)
  await expect(closest(page)).toBeHidden()
  await expect(empty(page)).toBeHidden()
  await expect(loading(page)).toBeHidden()
})

// The Designer removes the box after release; until then it ships with its "2x Rooms" text.
// MUTATION: not emptying the box in clearRoom turns this red.
for (const state of ['hidden', 'shown']) {
  test(`RQ1: a count box left in the page ${state} with Designer text ends hidden and empty`, async ({ page }) => {
    if (state === 'shown') {
      await page.route(`**${FIXTURE_PATH}`, async (route) => {
        const response = await route.fetch()
        await route.fulfill({ response, body: (await response.text()).replaceAll('_count is-hidden"', '_count"') })
      })
    }
    await load(page)
    const boxes = page.locator('[data-rooms-quiz-count]')
    const expectClear = async () => {
      await expect(boxes).toHaveText(Array(14).fill(''))
      await expect(boxes.filter({ visible: true })).toHaveCount(0)
    }
    await expectClear()
    await answer(page, ['3-4-guests', 'family-and-friends', 'courtyard-view'])
    await expect(results(page).first()).toBeVisible()
    await expectClear()
  })
}

test('RQ3: a 5+ guests result shows the Two Bedroom Loft Suite with only back to the quiz and see all rooms, and no group line', async ({ page }) => {
  // A leftover group element in the page HTML must be left alone: the quiz no longer reads data-rooms-quiz-group.
  await page.route(`${origin}${FIXTURE_PATH}`, async (route) => {
    const response = await route.fetch()
    const planted = '<p data-rooms-quiz-group="true" class="is-hidden">Travelling as a larger group?</p>'
    await route.fulfill({ response, body: (await response.text()).replace('<a href="#" data-modal-open="all-rooms">see all rooms</a>', `${planted}$&`) })
  })
  await load(page)
  await expect(page.locator('[data-rooms-quiz-group]')).toHaveCount(1)
  await answer(page, ['5-plus-guests', 'business-trip', 'quiet'])
  await expect(results(page).first()).toBeVisible()
  await expect(page.locator('.rooms-collection-room-grid_item:visible')).toHaveCount(1)
  await expect(page.locator('.rooms-collection-room-grid_item:visible a')).toHaveAttribute('href', '/rooms/two-bedroom-loft-suite')
  await expect(page.locator('[data-rooms-quiz-group]')).toHaveClass(/is-hidden/)
  await expect(page.locator('[data-rooms-quiz-group]')).toBeHidden()
  await expect(restart(page)).toBeVisible()
  await expect(page.getByRole('link', { name: 'see all rooms', exact: true })).toBeVisible()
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

test('AE3: back to the quiz from the results clears answers, hides results and count boxes, and shows step 1', async ({ page }) => {
  await load(page)
  await answer(page, ['5-plus-guests', 'family-and-friends', 'courtyard-view'])
  await restart(page).click()
  await expect(panel(page, 1)).toBeVisible()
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
