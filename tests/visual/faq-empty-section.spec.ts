import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

// #638: a page with no FAQs tagged hides its whole FAQ section on the live site. The rule lives in the
// site stylesheet, which the Designer never loads, so the Designer keeps showing every FAQ section.
test('an FAQ section with an empty list is hidden, a filled one shows', async ({ page }) => {
  const { outputFiles } = await esbuild.build({ entryPoints: ['src/site.css'], bundle: true, write: false })
  const section = (list: string) =>
    `<section class="section_faq-accordion"><h2>FAQs</h2><div class="w-dyn-list">${list}</div></section>`
  await page.setContent(
    `<style>${outputFiles[0].text}</style>` +
      section('<div class="w-dyn-empty"><div>No items found.</div></div>') +
      section('<div class="w-dyn-items"><div class="w-dyn-item">Question</div></div>'),
  )
  const sections = page.locator('.section_faq-accordion')
  await expect(sections.nth(0)).toBeHidden()
  await expect(sections.nth(1)).toBeVisible()
})
