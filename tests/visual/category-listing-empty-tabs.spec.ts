import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * D18 (2 Dec, seen again 8 Dec on /packages): when no item has a category,
 * categoryListing removes every tab, and the burgundy tab bar must go with
 * them instead of showing as an empty pill.
 */

const tab = (slug: string) =>
  `<div class="w-dyn-item"><a data-category-tab="${slug}" href="#">${slug}</a></div>`

const item = (slug: string, title: string) => `
  <div data-category-item data-category="${slug}" data-category-order="1">
    <header data-category-heading><h2>${slug}</h2></header>
    <h3>${title}</h3>
  </div>`

const fixture = (itemSlugs: string[]) => `
  <style>.tab-pills-intro_tabs{display:flex;height:37px;background:#5a1a1f}</style>
  <section data-category-list>
    <nav data-category-tabs class="tab-pills-intro_tabs">${['dining', 'culture'].map(tab).join('')}</nav>
    <div class="w-dyn-items">${itemSlugs.map((slug, index) => item(slug, `Package ${index}`)).join('')}</div>
  </section>`

let moduleScript = ''

test.beforeAll(async () => {
  const result = await esbuild.build({
    bundle: true,
    write: false,
    format: 'iife',
    target: 'esnext',
    logLevel: 'error',
    stdin: {
      contents: "import { categoryListing } from './src/utils/categoryListing'\ncategoryListing()\n",
      resolveDir: process.cwd(),
      loader: 'ts',
    },
  })
  moduleScript = result.outputFiles[0].text
})

test('no item has a category: the tab bar is hidden, not an empty pill', async ({ page }) => {
  await page.setContent(fixture(['', '', '']))
  await page.addStyleTag({ path: 'docs/reference/site-head/category-tabs.css' })
  await page.addScriptTag({ content: moduleScript })

  await expect(page.locator('[data-category-tabs] a')).toHaveCount(0)
  await expect(page.locator('[data-category-tabs]')).toBeHidden()
})

test('items with categories keep their tabs and the bar shows', async ({ page }) => {
  await page.setContent(fixture(['dining', '']))
  await page.addStyleTag({ path: 'docs/reference/site-head/category-tabs.css' })
  await page.addScriptTag({ content: moduleScript })

  await expect(page.locator('[data-category-tabs] a')).toHaveText(['dining'])
  await expect(page.locator('[data-category-tabs]')).toBeVisible()
})
