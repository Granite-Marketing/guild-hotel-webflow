import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

/** A CMS external link with no wording still shows its button (wellness cards, 16 Dec). */
test('an external button with empty wording says "learn more" and opens in a new tab', async ({ page }) => {
  const { outputFiles } = await esbuild.build({
    stdin: { contents: "import { bookingLabels, bookingLinks } from './src/utils/bookingLinks'; bookingLabels(); bookingLinks()", resolveDir: '.' },
    bundle: true,
    write: false,
  })
  await page.setContent(`
    <style>.w-dyn-bind-empty { display: none !important; }</style>
    <a id="blank" data-booking-link="https://example.com" href="#" class="button w-dyn-bind-empty"></a>
    <a id="worded" data-booking-link="https://example.com" href="#" class="button">book now</a>
    <a id="unset" data-booking-link="" href="#" class="button w-dyn-bind-empty"></a>`)
  await page.addScriptTag({ content: outputFiles[0].text })

  await expect(page.locator('#blank')).toBeVisible()
  await expect(page.locator('#blank')).toHaveText('learn more')
  await expect(page.locator('#blank')).toHaveAttribute('target', '_blank')
  await expect(page.locator('#worded')).toHaveText('book now')
  await expect(page.locator('#unset')).toBeHidden()
})
