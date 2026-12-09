import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * navTheme: every narrow photo turns the nav cream across its own width only
 * (Stephen, 26 Nov: all photos white), except a near-white one, which keeps the
 * dark nav (Stephen, 30 Nov, N42), and a day/night click keeps the masks.
 */

const picture = (colour: string, top = colour) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="${colour}"/><rect width="60" height="12" fill="${top}"/></svg>`)}`

const bundle = async () => {
  const { outputFiles } = await esbuild.build({
    stdin: { contents: "import { navTheme } from '$utils/navTheme'; navTheme()", resolveDir: '.' },
    bundle: true,
    write: false,
    tsconfig: 'tsconfig.json',
  })
  return outputFiles[0].text
}

const page_ = (figures: string) => `
    <style>body{margin:0}header{position:fixed;inset:0 0 auto;color:#f4efdf}.site-nav_bar{height:80px}
      .site-nav_bar a{position:absolute;left:0;right:0;top:20px;height:40px}
      section{position:relative;height:1200px;background:#f4efdf}figure{position:absolute;top:0;height:400px;width:300px;margin:0}
      img{display:block;width:100%;height:100%;object-fit:cover}</style>
    <header data-nav="header"><div class="site-nav_bar"><span id="mode">mode</span><a href="#">logo</a></div></header>
    <section>${figures}</section>`

test('every photo turns the nav cream across its own width, however pale (Stephen, 1 Dec)', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<figure style="left:100px"><img src="${picture('#181008')}"></figure>
      <figure style="left:600px"><img src="${picture('#f8f8f8')}"></figure>`),
  )
  await page.addScriptTag({ content: await bundle() })

  const masks = () =>
    page.evaluate(() => {
      const columns = (element: HTMLElement) => {
        const style = getComputedStyle(element)
        return style.maskPosition.split(', ').map((position, index) => ({
          left: parseFloat(position),
          width: parseFloat(style.maskSize.split(', ')[index]),
          hidden: style.maskImage.split(/,\s*(?=linear-gradient)/)[index].includes('rgb(0, 0, 0)') === false,
        }))
      }
      return {
        clone: columns(document.querySelector<HTMLElement>('body > [inert]')!),
        bar: columns(document.querySelector<HTMLElement>('header .site-nav_bar')!),
        cloneBarMask: document.querySelector<HTMLElement>('body > [inert] .site-nav_bar')!.style.mask,
      }
    })

  const expected = [
    { left: 0, width: 100, hidden: false },
    { left: 100, width: 300, hidden: true },
    { left: 400, width: 200, hidden: false },
    { left: 600, width: 300, hidden: true },
    { left: 900, width: 100, hidden: false },
  ]
  await expect.poll(async () => (await masks()).clone).toEqual(expected)
  expect((await masks()).bar).toEqual(expected.map((column) => ({ ...column, hidden: !column.hidden })))

  // A class change on the bar (the day/night click) rebuilds the clone without copying the bar's inverse mask.
  await page.evaluate(() => document.querySelector('#mode')!.classList.add('is-active'))
  await page.waitForTimeout(100)
  expect((await masks()).clone).toEqual(expected)
  expect((await masks()).cloneBarMask).toBe('')

  // Past the photos: one full-width column again.
  await page.evaluate(() => window.scrollTo(0, 500))
  await expect.poll(async () => (await masks()).clone).toEqual([{ left: 0, width: 1000, hidden: false }])
})

test('a loose photo outside a figure keeps the nav cream; a small icon does not', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<img style="position:absolute;left:100px;top:0;width:300px;height:400px" src="${picture('#181008')}">
      <img style="position:absolute;left:600px;top:0;width:40px;height:40px" src="${picture('#181008')}">`),
  )
  await page.addScriptTag({ content: await bundle() })
  await expect
    .poll(() =>
      page.evaluate(() => {
        const style = getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!)
        return style.maskPosition.split(', ').map((position, index) => ({
          left: parseFloat(position),
          hidden: style.maskImage.split(/,\s*(?=linear-gradient)/)[index].includes('rgb(0, 0, 0)') === false,
        }))
      }),
    )
    .toEqual([
      { left: 0, hidden: false },
      { left: 100, hidden: true },
      { left: 400, hidden: false },
    ])
})

test('a photo cut off by an overflow-hidden container counts only where it shows (N40)', async ({ page }) => {
  // MUTATION: drop the overflow-host clipping in navTheme; the hidden canvas photo then turns the logo cream on cream.
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<div style="position:absolute;left:0;top:300px;width:1000px;height:400px;overflow:hidden">
        <img style="position:absolute;left:300px;top:-300px;width:300px;height:400px" src="${picture('#181008')}">
      </div>
      <div style="position:absolute;left:0;top:0;width:500px;height:400px;overflow:hidden">
        <img style="position:absolute;left:400px;top:0;width:300px;height:400px" src="${picture('#181008')}">
      </div>`),
  )
  await page.addScriptTag({ content: await bundle() })
  await expect
    .poll(() =>
      page.evaluate(() => {
        const style = getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!)
        return style.maskPosition.split(', ').map((position, index) => ({
          left: parseFloat(position),
          hidden: style.maskImage.split(/,\s*(?=linear-gradient)/)[index].includes('rgb(0, 0, 0)') === false,
        }))
      }),
    )
    .toEqual([
      { left: 0, hidden: false },
      { left: 400, hidden: true },
      { left: 500, hidden: false },
    ])
})

test('a two-thirds photo keeps the nav cream across its own width from the gutter; a full photo covers the bar (N42)', async ({ page }) => {
  // MUTATION: count any photo over 60% wide as covering the whole bar; "book now" over the cream then turns cream on cream.
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(page_(`<figure style="left:32px;width:665px"><img src="${picture('#181008')}"></figure>`))
  await page.addScriptTag({ content: await bundle() })
  const columns = () =>
    page.evaluate(() => {
      const style = getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!)
      return style.maskPosition.split(', ').map((position, index) => ({
        left: parseFloat(position),
        hidden: style.maskImage.split(/,\s*(?=linear-gradient)/)[index].includes('rgb(0, 0, 0)') === false,
      }))
    })
  await expect.poll(columns).toEqual([
    { left: 0, hidden: true },
    { left: 697, hidden: false },
  ])
  await page.evaluate(() => {
    document.querySelector('figure')!.setAttribute('style', 'left:32px;width:936px')
    window.dispatchEvent(new Event('scroll'))
  })
  await expect.poll(columns).toEqual([{ left: 0, hidden: true }])
})

test('a full-width photo inset by its clip-path keeps the nav dark beside the clip (/arts venue card)', async ({ page }) => {
  // MUTATION: apply only the vertical clip; the whole bar then turns cream and "book now" beyond the clip goes cream on cream.
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<div style="position:absolute;inset:0 0 auto;height:400px;clip-path:polygon(70px 0, calc(100% - 70px) 0, calc(100% - 70px) 100%, 70px 100%)">
      <figure style="left:0;width:1000px"><img src="${picture('#181008')}"></figure></div>`),
  )
  await page.addScriptTag({ content: await bundle() })
  const columns = () =>
    page.evaluate(() => {
      const style = getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!)
      return style.maskPosition.split(', ').map((position, index) => ({
        left: parseFloat(position),
        hidden: style.maskImage.split(/,\s*(?=linear-gradient)/)[index].includes('rgb(0, 0, 0)') === false,
      }))
    })
  await expect.poll(columns).toEqual([
    { left: 0, hidden: false },
    { left: 70, hidden: true },
    { left: 930, hidden: false },
  ])
})

test('a figure that holds a map is not a photo, so the logo stays dark over the map (Stephen, 9 Dec)', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<figure style="left:400px;background:#d9d9d9"><div class="contact_map" style="height:100%"><iframe style="width:100%;height:100%;border:0"></iframe></div></figure>`),
  )
  await page.addScriptTag({ content: await bundle() })
  // Whole bar over a light section: one full-width column where the dark clone shows.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const style = getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!)
        return style.maskPosition.split(', ').length
      }),
    )
    .toBe(1)
})
