import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * NEW-02 (#958). The consent tool holds Webflow's scripts, puts them back one
 * by one, then reports the page ready a second later. Start-up runs once, when
 * the last library is in; without the tool it runs on Webflow.push as before.
 */

let bundle = ''

test.beforeAll(async () => {
  const result = await esbuild.build({
    stdin: {
      contents: `import { startWhenReady } from '$utils/startWhenReady'
        window.starts = []
        startWhenReady(() => window.starts.push([window.step, document.readyState !== 'loading']))`,
      resolveDir: '.',
    },
    bundle: true,
    write: false,
    tsconfig: 'tsconfig.json',
  })
  bundle = result.outputFiles[0].text
})

/** The scripts as the tool puts them back: an outside file runs after it is inserted, so the next insertion is the first sight of it. */
const putBack = (page: Page, code: string) =>
  page.evaluate(async (source) => {
    const script = document.createElement('script')
    script.textContent = source
    document.body.append(script)
    await Promise.resolve()
  }, code)

const WEBFLOW = 'window.step = "webflow"; window.held = window.Webflow; window.Webflow = { require: () => undefined }'
const reportReady = (page: Page) => page.evaluate(() => (window as unknown as { held: (() => void)[] }).held.forEach((callback) => callback()))
const starts = (page: Page) => page.evaluate(() => (window as unknown as { starts: [string, boolean][] }).starts)

test('starts once, as soon as the last held library is in, not at the late ready signal', async ({ page }) => {
  // MUTATION: starting on Webflow.push alone leaves this empty until the ready signal.
  await page.setContent('<main>Page</main>')
  await page.addScriptTag({ content: bundle })
  await putBack(page, WEBFLOW)
  await putBack(page, 'window.step = "gsap"; window.gsap = {}')
  await putBack(page, 'window.step = "ScrollTrigger"; window.ScrollTrigger = {}')
  expect(await starts(page)).toEqual([])
  await putBack(page, 'window.step = "SplitText"; window.SplitText = {}')
  expect(await starts(page)).toEqual([['SplitText', true]])
  await reportReady(page)
  await putBack(page, 'window.step = "later"')
  expect(await starts(page)).toHaveLength(1)
})

test('without the consent tool it waits for Webflow.push, and runs once', async ({ page }) => {
  await page.setContent(`<main>Page</main><script>window.gsap = {}; window.ScrollTrigger = {}; window.SplitText = {}</script><script>${bundle}</script>`)
  expect(await starts(page)).toEqual([])
  await page.evaluate(() => {
    ;(window as unknown as { held: unknown }).held = window.Webflow
  })
  await reportReady(page)
  expect(await starts(page)).toHaveLength(1)
})
