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

// The logo link sits at 420 to 580, like a real centred logo; items are judged one by one.
const page_ = (figures: string) => `
    <style>body{margin:0}header{position:fixed;inset:0 0 auto;color:#f4efdf}.site-nav_bar{height:80px}
      .site-nav_bar a{position:absolute;left:420px;width:160px;top:20px;height:40px}
      section{position:relative;height:1200px;background:#f4efdf}figure{position:absolute;top:0;height:400px;width:300px;margin:0}
      img{display:block;width:100%;height:100%;object-fit:cover}</style>
    <header data-nav="header"><div class="site-nav_bar"><span id="mode">mode</span><a href="#">logo</a></div></header>
    <section>${figures}</section>`

test('a narrow photo turns the nav cream across its own width; a near-white one keeps it dark (N42)', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<figure style="left:100px"><img src="${picture('#181008')}"></figure>
      <figure style="left:400px"><img src="${picture('#f8f8f8')}"></figure>`),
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

  // The logo (420 to 580) sits over the near-white photo (400 to 700): it alone stays dark; the rest of that photo is cream.
  const expected = [
    { left: 0, width: 100, hidden: false },
    { left: 100, width: 300, hidden: true },
    { left: 400, width: 20, hidden: true },
    { left: 420, width: 160, hidden: false },
    { left: 580, width: 120, hidden: true },
    { left: 700, width: 300, hidden: false },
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
      // The visible photo ends at 500, inside the logo (420 to 580); the colour splits there.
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

test('the nav goes dark over a light strip of a dark photo and back to cream over its dark part (Stephen, 30 Nov)', async ({ page }) => {
  // MUTATION: judge photos as a whole (or keep every photo cream); the pale sky strip then leaves "book now" cream on pale.
  await page.setViewportSize({ width: 1000, height: 600 })
  // A full-width dark photo whose top fifth (80px, the bar's height) is pale.
  await page.setContent(page_(`<figure style="left:0;width:1000px"><img style="object-fit:fill" src="${picture("#181008", "#f8f8f8")}"></figure>`))
  await page.addScriptTag({ content: await bundle() })
  const shown = () =>
    page.evaluate(() => getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!).maskImage.includes('rgb(0, 0, 0)'))
  await expect.poll(shown).toBe(true)
  await page.evaluate(() => window.scrollTo(0, 150))
  await expect.poll(shown).toBe(false)
})

test('a dark overlay inside the photo keeps the nav cream over a light picture (/dining hero)', async ({ page }) => {
  // MUTATION: ignore the overlay; the pale picture then turns the whole nav dark over a darkened hero.
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<figure style="left:0;width:1000px"><img src="${picture('#b0b0b0')}">
      <div style="position:absolute;inset:0;background:rgba(0,0,0,0.6)"></div></figure>`),
  )
  await page.addScriptTag({ content: await bundle() })
  await page.waitForTimeout(500)
  const shown = () =>
    page.evaluate(() => getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!).maskImage.includes('rgb(0, 0, 0)'))
  await expect.poll(shown).toBe(false)
  await page.waitForTimeout(300)
  expect(await shown()).toBe(false)
})

test('an item straddling a photo edge splits its colour at the edge (Stephen, 30 Nov: "Split at the edge")', async ({ page }) => {
  // MUTATION: give a straddling item wholly to the side covering most of it; the column edge then moves to 420.
  await page.setViewportSize({ width: 1000, height: 600 })
  // A dark photo from 470 to 900 runs through the logo (420 to 580): cream over the photo, dark beside it.
  await page.setContent(page_(`<figure style="left:470px;width:430px"><img src="${picture('#181008')}"></figure>`))
  await page.addScriptTag({ content: await bundle() })
  const columns = () =>
    page.evaluate(() => {
      const style = getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!)
      return style.maskPosition.split(', ').map((position) => parseFloat(position))
    })
  await expect.poll(columns).toEqual([0, 470, 900])
})

test('a frame with stacked pictures is judged by the one on show (/rooms quiz)', async ({ page }) => {
  // MUTATION: read the first picture in the frame; the hidden dark one then keeps "book now" cream on the pale one.
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(
    page_(`<figure style="left:0;width:1000px"><img style="position:absolute;inset:0;opacity:0" src="${picture('#181008')}">
      <img style="position:absolute;inset:0" src="${picture('#f8f8f8')}"></figure>`),
  )
  await page.addScriptTag({ content: await bundle() })
  const shown = () =>
    page.evaluate(() => getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!).maskImage.includes('rgb(0, 0, 0)'))
  await expect.poll(shown).toBe(true)
})

test('a light patch of a photo shows the dark nav even over a dark section (/rooms quiz)', async ({ page }) => {
  // MUTATION: let the light patch only cancel the photo; the dark section behind then keeps "book now" cream on the pale photo.
  await page.setViewportSize({ width: 1000, height: 600 })
  await page.setContent(page_(`<figure style="left:0;width:1000px"><img src="${picture('#f8f8f8')}"></figure>`))
  await page.evaluate(() => document.querySelector('section')!.setAttribute('style', 'background:#4a1217'))
  await page.addScriptTag({ content: await bundle() })
  const shown = () =>
    page.evaluate(() => getComputedStyle(document.querySelector<HTMLElement>('body > [inert]')!).maskImage.includes('rgb(0, 0, 0)'))
  await expect.poll(shown).toBe(true)
})
