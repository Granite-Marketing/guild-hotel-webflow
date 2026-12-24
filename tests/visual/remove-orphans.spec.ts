import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * V37 orphan script (ticket #877), offline fixture:
 * - p, .orphan-free and [orphan-free] end on two words joined by a no-break space; h1 to h6 (and display-font
 *   text) put the last two words, with a normal space, in a nowrap span (24 Dec: the display font draws U+00A0 wide);
 * - elements with child elements and [ignore-orphan] are untouched;
 * - text that looks like markup stays text, and a second run changes nothing;
 * - a page with nothing to join does not throw;
 * - a line-masked heading, joined first, keeps the two words on its last line and still reveals line by line.
 * Needs the GSAP CDN tags, like the other fixtures.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/remove-orphans.html'
const EMPTY_PATH = '/tests/visual/fixtures/remove-orphans-empty.html'
const NBSP = ' '

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/remove-orphans.ts'],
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

const open = async (page: Page, path = FIXTURE_PATH) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${origin}${path}`)
  await page.waitForFunction(() => window.fixtureReady === true)
  return errors
}

/** Text and markup of every case, keyed by its data-case. */
const snapshot = (page: Page) =>
  page.locator('[data-case]').evaluateAll((elements) =>
    Object.fromEntries(
      elements.map((element) => [
        (element as HTMLElement).dataset.case,
        { text: element.textContent, html: element.innerHTML, childCount: element.children.length },
      ]),
    ),
  )

test('paragraphs, headings and orphan-free elements end on two joined words', async ({ page }) => {
  await open(page)
  await page.evaluate(() => window.fixtureRemoveOrphans!())
  const cases = await snapshot(page)
  expect(cases.paragraph.text).toBe(`Spacious rooms with refined layouts and luxe${NBSP}details.`)
  expect(cases.heading.text).toBe('Group dining for up to 200 guests')
  expect(cases.heading.html).toBe('Group dining for up to <span data-orphan-join="" style="white-space: nowrap;">200 guests</span>')
  expect(cases.class.text).toBe(`Book your stay in one${NBSP}booking.`)
  expect(cases.attribute.text).toBe(`Garden Terrace${NBSP}evenings`)
})

test('text split by line breaks joins its last two words and keeps the breaks', async ({ page }) => {
  await open(page)
  await page.evaluate(() => window.fixtureRemoveOrphans!())
  const cases = await snapshot(page)
  expect(cases['with-break'].html).toBe(`A new pool invites lounging.<br><br>Wellbeing is part of every&nbsp;visit.`)
  expect(cases['heading-with-break'].html).toBe('A radical<br>reimagining <span data-orphan-join="" style="white-space: nowrap;">for today</span>')
})

test('elements with a child element, ignore-orphan, one word or not covered are untouched', async ({ page }) => {
  await open(page)
  const before = await snapshot(page)
  await page.evaluate(() => window.fixtureRemoveOrphans!())
  const after = await snapshot(page)
  for (const name of ['with-link', 'ignored', 'one-word', 'not-covered']) {
    expect(after[name], name).toEqual(before[name])
  }
})

test('text that looks like markup stays text', async ({ page }) => {
  await open(page)
  await page.evaluate(() => window.fixtureRemoveOrphans!())
  const { 'markup-text': markup } = await snapshot(page)
  expect(markup.text).toBe(`Fish &${NBSP}<b>chips</b>`)
  expect(markup.childCount).toBe(0)
  expect(await page.locator('[data-case="markup-text"] b').count()).toBe(0)
})

test('a second run changes nothing', async ({ page }) => {
  await open(page)
  await page.evaluate(() => window.fixtureRemoveOrphans!())
  const once = await snapshot(page)
  await page.evaluate(() => window.fixtureRemoveOrphans!())
  expect(await snapshot(page)).toEqual(once)
})

test('a page with nothing to join does not throw', async ({ page }) => {
  const errors = await open(page, EMPTY_PATH)
  const result = await page.evaluate(() => {
    try {
      window.fixtureRemoveOrphans!()
      return 'ok'
    } catch (error) {
      return String(error)
    }
  })
  expect(result).toBe('ok')
  expect(await page.locator('div').textContent()).toBe('Only a plain div here')
  expect(errors).toEqual([])
})

test.describe('line-masked heading', () => {
  /**
   * Narrows the heading so its last word would wrap alone: the width of the whole text on one line, less half its
   * last word. Returns whether, before any join, the last word sits on a lower line than the word before it.
   */
  const narrowUntilOrphaned = (page: Page) =>
    page.evaluate(() => {
      const heading = document.querySelector<HTMLElement>('#masked')!
      const textNode = heading.firstChild as Text
      const text = textNode.nodeValue!
      const lastSpace = text.lastIndexOf(' ')
      const previousSpace = text.lastIndexOf(' ', lastSpace - 1)
      const rangeRect = (start: number, end: number) => {
        const range = document.createRange()
        range.setStart(textNode, start)
        range.setEnd(textNode, end)
        return range.getBoundingClientRect()
      }
      heading.style.whiteSpace = 'nowrap'
      heading.style.width = 'max-content'
      const fullWidth = heading.getBoundingClientRect().width
      const lastWordWidth = rangeRect(lastSpace + 1, text.length).width
      heading.style.whiteSpace = ''
      heading.style.width = `${Math.floor(fullWidth - lastWordWidth / 2)}px`
      return rangeRect(lastSpace + 1, text.length).top > rangeRect(previousSpace + 1, lastSpace).top + 1
    })

  const lines = (page: Page) =>
    page.locator('#masked').evaluate((heading) =>
      Array.from(heading.children).map((line) => ({
        text: line.textContent,
        risen: Array.from(line.querySelectorAll('div')).every((word) => {
          const transform = getComputedStyle(word).transform
          return transform === 'none' || Math.abs(new DOMMatrix(transform).m42) < 0.5
        }),
      })),
    )

  test('the joined words share the last line and the heading still reveals line by line', async ({ page }) => {
    const errors = await open(page)
    expect(await narrowUntilOrphaned(page)).toBe(true)

    await page.evaluate(() => window.fixtureStart!())
    await expect.poll(async () => (await lines(page)).length).toBeGreaterThan(1)
    const hidden = await lines(page)
    expect(hidden.at(-1)!.text!.trim()).toBe('luxe details.')
    // Before the reveal every line's words sit below their clip.
    expect(hidden.every(({ risen }) => !risen)).toBe(true)

    await page.evaluate(() => window.fixtureMaskedReveal!.play())
    await expect.poll(async () => (await lines(page)).every(({ risen }) => risen), { timeout: 4000 }).toBe(true)
    expect((await lines(page)).length).toBeGreaterThan(1)
    expect(errors).toEqual([])
  })
})

test('a heading with a newline and a double space splits into the same four words (#897)', async ({ page }) => {
  const errors = await open(page)
  await page.evaluate(() => window.fixtureNewline!())
  const words = await page
    .locator('#newline')
    .evaluate((heading) =>
      Array.from(heading.querySelectorAll('div'))
        .filter((div) => !div.querySelector('div'))
        .map((div) => div.textContent!.trim())
        .filter(Boolean),
    )
  expect(words).toEqual(['Rooms', 'with', 'luxe', 'details.'])
  expect(errors).toEqual([])
})

test('a day/night toggle keeps the join on the new text and on the restored day text (#897)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors = await open(page)
  await page.evaluate(() => window.fixtureDayNight!())
  const read = () =>
    page.evaluate(() => ({
      paragraph: document.querySelector('#night-paragraph')!.textContent,
      heading: document.querySelector('#night-heading')!.innerHTML,
    }))
  expect(await read()).toEqual({
    paragraph: `Mornings in the sunny courtyard${NBSP}garden`,
    heading: 'Cozy king <span data-orphan-join="" style="white-space: nowrap;">room upstairs</span>',
  })
  await page.locator('[data-day-night="night"]').click()
  expect(await read()).toEqual({
    paragraph: `Evenings by lamplight in the${NBSP}courtyard`,
    heading: 'Cozy king <span data-orphan-join="" style="white-space: nowrap;">by lamplight</span>',
  })
  await page.locator('[data-day-night="day"]').click()
  expect((await read()).paragraph).toBe(`Mornings in the sunny courtyard${NBSP}garden`)
  expect((await read()).heading).toContain('<span data-orphan-join="" style="white-space: nowrap;">room upstairs</span>')
  // A two-word heading is all span: night text must replace the whole heading, not land inside the nowrap span.
  await page.locator('[data-day-night="night"]').click()
  expect(await page.locator('#two-word').innerHTML()).toBe('Night owls <span data-orphan-join="" style="white-space: nowrap;">welcome here</span>')
  expect(errors).toEqual([])
})
