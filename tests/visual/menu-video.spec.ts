import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * The menu video (Site Nav "Menu Video Link") plays only while the menu is open.
 * The menu is a fixed overlay hidden by visibility, so near-viewport autoplay would run it on every page.
 */

let context: esbuild.BuildContext
let origin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/menu-video.ts'],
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

const calls = () => (window as unknown as { videoCalls: { play: number; pause: number } }).videoCalls

test('menu video waits for the menu, plays on open, pauses on close', async ({ page }) => {
  await page.goto(`${origin}/tests/visual/fixtures/menu-video.html`)
  await expect(page.locator('#menu-frame video')).toHaveCount(1)
  await page.waitForTimeout(300)
  expect(await page.evaluate(calls)).toEqual({ play: 0, pause: 0 })

  await page.click('[data-nav="open"]')
  await expect.poll(() => page.evaluate(calls)).toMatchObject({ play: 1 })
  expect(await page.locator('#menu-frame video').evaluate((v: HTMLVideoElement) => v.preload)).toBe('auto')

  await page.keyboard.press('Escape')
  await expect.poll(() => page.evaluate(() => (window as unknown as { videoCalls: { pause: number } }).videoCalls.pause)).toBeGreaterThan(0)
})
