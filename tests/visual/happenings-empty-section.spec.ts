import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

// D13: on /happenings an empty Featured or Daily list hides its section and its sub-nav tab on the live site.
// Lives in the site stylesheet, which the Designer never loads, so the Designer keeps showing both sections.
test('an empty Featured list hides its section and tab, a filled Daily list shows', async ({ page }) => {
  const { outputFiles } = await esbuild.build({ entryPoints: ['src/site.css'], bundle: true, write: false })
  await page.setContent(
    `<style>${outputFiles[0].text}</style>
    <div class="section_tab-pills-intro"><a href="#featured">Featured</a><a href="#daily">Daily</a></div>
    <section id="featured"><div class="w-dyn-empty">No items found.</div></section>
    <section id="daily"><div class="w-dyn-items"><div class="w-dyn-item">Event</div></div></section>`,
  )
  await expect(page.locator('#featured')).toBeHidden()
  await expect(page.locator('a[href="#featured"]')).toBeHidden()
  await expect(page.locator('#daily')).toBeVisible()
  await expect(page.locator('a[href="#daily"]')).toBeVisible()
})
