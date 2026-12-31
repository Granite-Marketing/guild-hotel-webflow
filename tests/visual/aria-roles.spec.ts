import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * Roles and labels the modules set (accessibility report, 31 Dec 2026), offline fixture:
 * - split text gets no aria-label where the element may not carry one, and its pieces stay readable whole words;
 * - nothing with a list role sits between a tablist and its tabs;
 * - slides are list items exactly when Webflow's wrapper is a list.
 */

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/aria-roles.ts'],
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

test.beforeEach(async ({ page }) => {
  await page.goto(`${origin}/tests/visual/fixtures/aria-roles.html`)
  await expect(page.locator('#scroll-text > div').first()).toBeAttached()
  await expect(page.locator('#swapped > div').first()).toBeAttached()
})

/** The label, how many pieces are hidden from screen readers, and the text of each innermost piece. */
const read = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((element) => ({
    label: element.getAttribute('aria-label'),
    hidden: element.querySelectorAll('[aria-hidden]').length,
    pieces: [...element.querySelectorAll('div')].filter((piece) => !piece.querySelector('div')).map((piece) => piece.textContent),
  }))

test('a split paragraph gets no label and its words stay whole and readable', async ({ page }) => {
  expect(await read(page, 'paragraph')).toEqual({
    label: null,
    hidden: 0,
    pieces: ['A', 'quiet', 'courtyard', 'in', 'the', 'middle', 'of', 'the', 'city'],
  })
  expect(await read(page, 'scroll-text')).toEqual({ label: null, hidden: 0, pieces: ['Whole', 'words', 'only'] })
  expect(await read(page, 'script')).toEqual({ label: null, hidden: 0, pieces: ['the neighborhood'] })
  expect(await read(page, 'role-none')).toMatchObject({ label: null, hidden: 0 })
})

test('headings keep their label, and a label written in the page is kept', async ({ page }) => {
  expect((await read(page, 'heading')).label).toBe('Rooms made for slow mornings')
  expect((await read(page, 'role-heading')).label).toBe('A heading by role')
  expect(await read(page, 'labelled')).toMatchObject({ label: 'Written in the page', hidden: 0 })
})

test('a day and night text swap re-splits without adding a label', async ({ page }) => {
  await page.evaluate(() => window.fixtureSwap!())
  expect(await read(page, 'swapped')).toEqual({ label: null, hidden: 0, pieces: ['Cocktails', 'after', 'dark'] })
})

test('every wrapper between the tablist and its tabs is presentational', async ({ page }) => {
  const roles = await page.locator('[data-media-tabs-tab]').evaluateAll((tabs) =>
    tabs.map((tab) => {
      const found: Array<string | null> = []
      for (let parent = tab.parentElement!; !parent.matches('[data-media-tabs-list]'); parent = parent.parentElement!) {
        found.push(parent.getAttribute('role'))
      }
      return found
    }),
  )
  expect(roles).toEqual([Array(3).fill('presentation'), Array(3).fill('presentation')])
  await expect(page.locator('[data-media-tabs-list]')).toHaveAttribute('role', 'tablist')
  await expect(page.locator('#panels')).toHaveAttribute('role', 'list')
})

for (const [id, role] of [
  ['cards-list', 'listitem'],
  ['cards-plain', 'group'],
  ['offers-list', 'listitem'],
  ['offers-plain', 'group'],
]) {
  test(`slides in ${id} have the role ${role}`, async ({ page }) => {
    const roles = await page.locator(`#${id} .swiper-slide`).evaluateAll((slides) => slides.map((slide) => slide.getAttribute('role')))
    expect(roles).toEqual([role, role])
  })
}
