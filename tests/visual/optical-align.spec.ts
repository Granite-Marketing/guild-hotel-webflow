import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

// opticalAlign: a room card's detail row starts where its title's ink starts, whatever its first digit (Stephen, 30 Nov: the eye wins).
test('detail rows line up with the title ink for every first digit', async ({ page }) => {
  const { outputFiles } = await esbuild.build({
    stdin: { contents: "import { opticalAlign } from '$utils/opticalAlign'; opticalAlign()", resolveDir: '.' },
    bundle: true,
    write: false,
    tsconfig: 'tsconfig.json',
  })
  const card = (digit: string) => `<article><h3 class="rooms-collection-room-grid_heading" style="font:900 60px serif;margin:0">Guild</h3>
    <div class="rooms-collection-room-grid_details" style="display:flex"><p style="font:900 18px serif;margin:0">${digit} guests</p></div></article>`
  await page.setContent(`<body style="margin:0 0 0 40px">${['1', '4', 'J'].map(card).join('')}</body>`)
  await page.addScriptTag({ content: outputFiles[0].text })
  const inkLefts = () =>
    page.evaluate(() => {
      const context = document.createElement('canvas').getContext('2d')!
      const ink = (element: HTMLElement) => {
        const style = getComputedStyle(element)
        context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
        return element.getBoundingClientRect().left - context.measureText(element.textContent!.trim()[0]).actualBoundingBoxLeft
      }
      return Array.from(document.querySelectorAll('article'), (article) =>
        Math.abs(ink(article.querySelector('h3')!) - ink(article.querySelector('p')!)),
      )
    })
  await expect.poll(async () => Math.max(...(await inkLefts()))).toBeLessThan(0.2)
})

test('a row led by an icon puts the icon drawing on the title ink (phones)', async ({ page }) => {
  const { outputFiles } = await esbuild.build({
    stdin: { contents: "import { opticalAlign } from '$utils/opticalAlign'; opticalAlign()", resolveDir: '.' },
    bundle: true,
    write: false,
    tsconfig: 'tsconfig.json',
  })
  await page.setContent(`<style>p::before{content:"";width:24px;height:24px;background:url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12"/></svg>') center/contain no-repeat}</style><body style="margin:0 0 0 40px"><article>
    <h3 class="rooms-collection-room-grid_heading" style="font:900 60px serif;margin:0">Guild</h3>
    <div class="rooms-collection-room-grid_details"><p style="display:flex;font:900 18px serif;margin:0">2 guests</p></div></article></body>`)
  await page.addScriptTag({ content: outputFiles[0].text })
  const gap = () =>
    page.evaluate(() => {
      const context = document.createElement('canvas').getContext('2d')!
      const title = document.querySelector('h3')!
      context.font = getComputedStyle(title).font
      const titleInk = title.getBoundingClientRect().left - context.measureText('G').actualBoundingBoxLeft
      // The icon's drawing starts 6px into its 24px box.
      return Math.abs(document.querySelector('p')!.getBoundingClientRect().left + 6 - titleInk)
    })
  await expect.poll(gap).toBeLessThan(0.2)
})
