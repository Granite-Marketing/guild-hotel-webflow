import { createServer, type Server } from 'node:http'
import { readFileSync } from 'node:fs'
import { type AddressInfo } from 'node:net'
import { expect, test, type Page } from '@playwright/test'
import * as esbuild from 'esbuild'

/**
 * HC1: the default carousel waits for a slide's video to play once. Runs the
 * site's own Swiper build (jsDelivr, as on the site) with real clips, in real
 * time: clip.webm is 4.5s (longer than an image slide), long-clip.webm is 8s
 * (longer than the stall limit).
 *
 * Loop mode moves slides in the page and two slides never loop, so what could
 * differ runs on both.
 */

const FIXTURE_PATH = '/tests/visual/fixtures/carousel-video.html'
const CLIPS = 'tests/visual/fixtures/carousel-video'
const TRANSITION = 1000
/** From one slide change to the next for a 3 second slide: Swiper counts once the slide has settled. */
const STILL = { min: TRANSITION + 2900, max: TRANSITION + 3700 }

test.describe.configure({ mode: 'parallel' })
test.setTimeout(45_000)

let context: esbuild.BuildContext
let origin = ''
let clips: Server
let clipOrigin = ''

test.beforeAll(async () => {
  context = await esbuild.context({
    entryPoints: ['tests/visual/fixtures/carousel-video.ts'],
    bundle: true,
    outdir: 'tests/visual/fixtures',
    tsconfig: 'tsconfig.json',
    logLevel: 'silent',
  })
  const server = await context.serve({ servedir: '.', host: '127.0.0.1' })
  origin = `http://127.0.0.1:${server.port}`

  // /clip.webm and /long-clip.webm play; /stall.webm stops part way; /never.webm never answers; the rest is a 404.
  clips = createServer((request, response) => {
    const name = request.url!.slice(1)
    if (name === 'never.webm') return
    if (!['clip.webm', 'long-clip.webm', 'stall.webm'].includes(name)) return void response.writeHead(404).end()
    const stall = name === 'stall.webm'
    const file = readFileSync(`${CLIPS}/${stall ? 'long-clip.webm' : name}`)
    const start = Number(/bytes=(\d+)/.exec(request.headers.range ?? '')?.[1] ?? 0)
    response.writeHead(206, {
      'Content-Type': 'video/webm',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${file.length - 1}/${file.length}`,
      'Content-Length': file.length - start,
    })
    // The browser reads the index at the end of the file before it plays; only the picture data stalls.
    if (stall && start < file.length * 0.9) response.write(file.subarray(start, Math.max(start, file.length * 0.7)))
    else response.end(file.subarray(start))
  })
  await new Promise<void>((resolve) => clips.listen(0, '127.0.0.1', resolve))
  clipOrigin = `http://127.0.0.1:${(clips.address() as AddressInfo).port}`
})

test.afterAll(async () => {
  await context.dispose()
  clips.closeAllConnections()
  clips.close()
})

type Entry = { at: number; type: string; slide: string; time?: number }

/** Slides are '' (image), a file name on the clip server, or a full link. */
const open = (page: Page, slides: string[], outside?: string) => {
  const link = (name: string) => (name && !name.startsWith('http') ? `${clipOrigin}/${name}` : name)
  const query = new URLSearchParams({ slides: slides.map(link).join(',') })
  if (outside) query.set('outside', link(outside))
  return page.goto(`${origin}${FIXTURE_PATH}?${query}`)
}

const readLog = (page: Page) => page.evaluate(() => (window as unknown as { log: Entry[] }).log)
const slideChanges = async (page: Page) => (await readLog(page)).filter(({ type }) => type === 'slide')

/** Waits until the carousel has shown `count` slides and returns them in order. */
const waitForSlides = async (page: Page, count: number) => {
  await expect.poll(async () => (await slideChanges(page)).length, { timeout: 35_000 }).toBeGreaterThanOrEqual(count)
  return (await slideChanges(page)).slice(0, count)
}

const waitForEntry = async (page: Page, type: string, slide: string) => {
  const find = async () => (await readLog(page)).find((entry) => entry.type === type && entry.slide === slide)
  await expect.poll(find, { timeout: 20_000 }).toBeTruthy()
  return (await find())!
}

const videoState = (page: Page, id: string) =>
  page.evaluate((slideId) => {
    const video = document.querySelector<HTMLVideoElement>(`#${slideId} video`)
    return video && { paused: video.paused, time: video.currentTime, loop: video.loop, hidden: getComputedStyle(video).visibility === 'hidden' }
  }, id)

const expectStill = (from: Entry, to: Entry) => {
  expect(to.at - from.at).toBeGreaterThan(STILL.min)
  expect(to.at - from.at).toBeLessThan(STILL.max)
}

const drag = async (page: Page, distance: number) => {
  const box = (await page.locator('.swiper').boundingBox())!
  const x = box.x + box.width / 2 - distance / 2
  await page.mouse.move(x, box.y + 150)
  await page.mouse.down()
  await page.mouse.move(x + distance, box.y + 150, { steps: 8 })
  await page.mouse.up()
}

for (const { name, slides } of [
  { name: '2 slides', slides: ['', 'clip.webm'] },
  { name: '4 slides, looping', slides: ['', 'clip.webm', '', ''] },
]) {
  test.describe(name, () => {
    // MUTATION: leaving the video looping turns this red.
    test('the video plays once from its start, then the carousel moves on; images stay 3 seconds', async ({ page }) => {
      await open(page, slides)
      const [first, second, third] = await waitForSlides(page, 3)
      expect([first.slide, second.slide]).toEqual(['s1', 's2'])
      // The first slide has no transition before it.
      expect(second.at - first.at).toBeGreaterThan(2900)
      expect(second.at - first.at).toBeLessThan(STILL.max)

      const entries = await readLog(page)
      const start = entries.find(({ type }) => type === 'playing')!
      const end = entries.find(({ type }) => type === 'ended')!
      expect(start.at).toBeGreaterThanOrEqual(second.at)
      expect(start.time).toBeLessThan(0.3)
      expect(end.time).toBeGreaterThan(4.3)
      expect(third.slide).toBe(slides.length === 2 ? 's1' : 's3')
      expect(third.at - end.at).toBeGreaterThanOrEqual(0)
      expect(third.at - end.at).toBeLessThan(300)

      // Not running while another slide is current, and out of sight it goes back to its first frame.
      await page.waitForTimeout(TRANSITION + 300)
      expect(await videoState(page, 's2')).toMatchObject({ paused: true, time: 0 })
      const fourth = (await waitForSlides(page, 4))[3]
      expectStill(third, fourth)
    })

    // MUTATION: dropping the pause in showSlide (carouselVideo.ts) turns this red.
    test('a drag mid-play pauses the video, and the carousel carries on from the new slide', async ({ page }) => {
      await open(page, slides)
      await waitForEntry(page, 'playing', 's2')
      await page.waitForTimeout(1500)
      await drag(page, 250)
      await waitForSlides(page, 3)
      await page.waitForTimeout(300)
      expect(await videoState(page, 's2')).toMatchObject({ paused: true })
      const changes = await waitForSlides(page, 4)
      expect(changes.map(({ slide }) => slide)).toEqual(['s1', 's2', 's1', 's2'])
      expect(changes[3].at - changes[2].at).toBeLessThan(STILL.max + 500)
      // Back on the video: it starts again from the beginning and plays to its end.
      await waitForEntry(page, 'ended', 's2')
      const starts = (await readLog(page)).filter(({ type }) => type === 'playing')
      expect(starts.at(-1)!.time).toBeLessThan(0.3)
    })

    test('a dot click mid-play moves at once, and the carousel carries on from there', async ({ page }) => {
      await open(page, slides)
      await waitForEntry(page, 'playing', 's2')
      await page.waitForTimeout(1000)
      await page.locator('.swiper-pagination-bullet').first().click()
      const changes = await waitForSlides(page, 4)
      expect(changes.map(({ slide }) => slide)).toEqual(['s1', 's2', 's1', 's2'])
      expectStill(changes[2], changes[3])
    })

    test('a small drag that snaps back leaves the video playing to its end', async ({ page }) => {
      await open(page, slides)
      await waitForEntry(page, 'playing', 's2')
      for (const distance of [30, -30]) {
        await page.waitForTimeout(500)
        const box = (await page.locator('.swiper').boundingBox())!
        await page.mouse.move(box.x + 200, box.y + 150)
        await page.mouse.down()
        await page.mouse.move(box.x + 200 + distance, box.y + 150, { steps: 4 })
        // Held past Swiper's quick swipe limit, so it snaps back.
        await page.waitForTimeout(400)
        await page.mouse.up()
      }
      const changes = await waitForSlides(page, 3)
      const end = await waitForEntry(page, 'ended', 's2')
      expect(end.time).toBeGreaterThan(4.3)
      expect(changes[2].at - end.at).toBeLessThan(300)
    })

    // MUTATION: making running() always true turns this red.
    test('out of view it waits, and back in view it carries on', async ({ page }) => {
      await open(page, slides)
      await waitForEntry(page, 'playing', 's2')
      await page.waitForTimeout(1500)
      await page.evaluate(() => window.scrollTo(0, 2500))
      await page.waitForTimeout(300)
      const left = (await videoState(page, 's2'))!
      expect(left.paused).toBe(true)
      await page.waitForTimeout(7000)
      expect((await slideChanges(page)).length).toBe(2)
      expect((await videoState(page, 's2'))!.time).toBe(left.time)
      await page.evaluate(() => window.scrollTo(0, 0))
      const changes = await waitForSlides(page, 4)
      expect((await waitForEntry(page, 'ended', 's2')).time).toBeGreaterThan(4.3)
      expectStill(changes[2], changes[3])
    })

    // MUTATION: ignoring a failed video (fail and video.error) turns this red.
    test('a broken link shows the image and moves on after 3 seconds', async ({ page }) => {
      await open(page, ['', 'missing.webm', ...slides.slice(2)])
      await waitForSlides(page, 2)
      expect((await videoState(page, 's2'))!.hidden).toBe(true)
      const changes = await waitForSlides(page, 3)
      expectStill(changes[1], changes[2])
    })
  })
}

test('a video on the first slide plays once, starting in view', async ({ page }) => {
  await open(page, ['clip.webm', ''])
  const changes = await waitForSlides(page, 4)
  const ends = (await readLog(page)).filter(({ type }) => type === 'ended')
  expect(changes.map(({ slide }) => slide)).toEqual(['s1', 's2', 's1', 's2'])
  // Played to the end both times it was current.
  expect(ends.map(({ slide }) => slide)).toEqual(['s1', 's1'])
  expect(changes[3].at - changes[2].at).toBeGreaterThan(4400)
})

test('a long video that keeps playing is never cut off', async ({ page }) => {
  await open(page, ['long-clip.webm', ''])
  const [, second] = await waitForSlides(page, 2)
  const end = await waitForEntry(page, 'ended', 's1')
  expect(end.time).toBeGreaterThan(7.8)
  expect(second.at - end.at).toBeLessThan(300)
})

// MUTATION: ignoring a failed video turns this red.
test('a refused autoplay shows the image and moves on after 3 seconds', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('refused', 'NotAllowedError'))
  })
  await open(page, ['', 'clip.webm'])
  await waitForSlides(page, 2)
  await page.waitForTimeout(100)
  expect((await videoState(page, 's2'))!.hidden).toBe(true)
  const changes = await waitForSlides(page, 3)
  expectStill(changes[1], changes[2])
})

// MUTATION: dropping the reduced motion check in layCarouselVideos turns this red.
test('reduced motion shows the image and moves on after 3 seconds', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, ['', 'clip.webm'])
  const changes = await waitForSlides(page, 3)
  expect(await videoState(page, 's2')).toBeNull()
  expectStill(changes[1], changes[2])
})

// MUTATION: a stall limit of 60 seconds turns this red.
test('a video that stalls part way moves on', async ({ page }) => {
  await open(page, ['', 'stall.webm'])
  // It also waits for its first frame at 0; the stall is the later one.
  const findStall = async () => (await readLog(page)).find(({ type, time }) => type === 'waiting' && time! > 1)
  await expect.poll(findStall, { timeout: 20_000 }).toBeTruthy()
  const stall = (await findStall())!
  const changes = await waitForSlides(page, 3)
  expect(changes[2].at - stall.at).toBeGreaterThan(5500)
  expect(changes[2].at - stall.at).toBeLessThan(6700)
  expect((await readLog(page)).some(({ type }) => type === 'ended')).toBe(false)
})

// MUTATION: a stall limit of 60 seconds turns this red.
test('a video that never loads moves on', async ({ page }) => {
  await open(page, ['', 'never.webm'])
  const changes = await waitForSlides(page, 3)
  expect(changes[2].at - changes[1].at).toBeLessThan(TRANSITION + 6700)
})

// MUTATION: treating an AbortError as a refusal turns this red.
test('leaving view while the video still loads is no refusal: it stays ready to show', async ({ page }) => {
  await open(page, ['never.webm', ''])
  await page.waitForTimeout(500)
  await page.evaluate(() => window.scrollTo(0, 2500))
  await expect.poll(async () => (await videoState(page, 's1'))!.paused).toBe(true)
  await page.waitForTimeout(200)
  expect((await videoState(page, 's1'))!.hidden).toBe(false)
})

test('coming back before the slide has even left still starts the video from its beginning', async ({ page }) => {
  await open(page, ['', 'clip.webm'])
  await waitForEntry(page, 'playing', 's2')
  await page.waitForTimeout(1500)
  const dots = page.locator('.swiper-pagination-bullet')
  await dots.nth(0).click()
  await page.waitForTimeout(200)
  await dots.nth(1).click()
  await page.waitForTimeout(500)
  const starts = (await readLog(page)).filter(({ type }) => type === 'playing')
  expect(starts.length).toBe(2)
  expect(starts[1].time).toBeLessThan(0.3)
})

// MUTATION: ignoring the press turns this red.
test('a press held past the end of the video does not move the slide under the finger', async ({ page }) => {
  await open(page, ['clip.webm', ''])
  await waitForEntry(page, 'playing', 's1')
  await page.mouse.move(200, 150)
  await page.mouse.down()
  await waitForEntry(page, 'ended', 's1')
  await page.waitForTimeout(3500)
  expect((await slideChanges(page)).length).toBe(1)
  await page.mouse.up()
  await waitForSlides(page, 2)
})

/** A press with no release, as when the browser's own menu opens and swallows it. */
const press = (page: Page, init: PointerEventInit, menu: boolean) =>
  page.locator('#s1').evaluate(
    (slide, { init, menu }) => {
      slide.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, ...init }))
      if (menu) slide.dispatchEvent(new PointerEvent('contextmenu', { bubbles: true, ...init }))
    },
    { init, menu },
  )

// MUTATION: dropping the button check, or the contextmenu release, turns one of these red.
for (const { name, init, menu } of [
  { name: 'a right-click', init: { pointerType: 'mouse', button: 2 }, menu: false },
  { name: 'a ctrl-click that opens the menu', init: { pointerType: 'mouse', button: 0, ctrlKey: true }, menu: true },
]) {
  test(`${name} whose release never arrives does not hold the carousel`, async ({ page }) => {
    await open(page, ['', 'clip.webm'])
    await waitForSlides(page, 1)
    await press(page, init, menu)
    await page.waitForTimeout(STILL.max + 500)
    expect((await slideChanges(page)).length).toBe(2)
  })
}

// MUTATION: releasing on every contextmenu turns this red.
test('a finger held down still holds the slide when the long press fires contextmenu', async ({ page }) => {
  await open(page, ['', 'clip.webm'])
  await waitForSlides(page, 1)
  await press(page, { pointerType: 'touch', button: 0 }, true)
  await page.waitForTimeout(STILL.max + 500)
  expect((await slideChanges(page)).length).toBe(1)
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch' })))
  await waitForSlides(page, 2)
})

// MUTATION: making running() always true turns this red.
test('a hidden tab holds the carousel, and it carries on when shown', async ({ page }) => {
  await open(page, ['', 'clip.webm'])
  await waitForEntry(page, 'playing', 's2')
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await setHidden(true)
  await page.waitForTimeout(6500)
  expect((await slideChanges(page)).length).toBe(2)
  await setHidden(false)
  await waitForSlides(page, 3)
  expect((await waitForEntry(page, 'ended', 's2')).time).toBeGreaterThan(4.3)
})

for (const { name, link, host } of [
  { name: 'YouTube', link: 'https://youtu.be/abc123', host: 'https://www.youtube-nocookie.com/**' },
  { name: 'Vimeo', link: 'https://vimeo.com/123456', host: 'https://player.vimeo.com/**' },
]) {
  for (const { where, slides } of [
    { where: 'next to an image', slides: ['', link] },
    { where: 'next to a file video', slides: ['clip.webm', link] },
  ]) {
    test(`a ${name} slide ${where} moves on after 3 seconds`, async ({ page }) => {
      await page.route(host, (route) => route.fulfill({ contentType: 'text/html', body: '<p>player</p>' }))
      await open(page, slides)
      const changes = await waitForSlides(page, 3)
      expect(await page.locator('#s2 iframe').count()).toBe(1)
      expectStill(changes[1], changes[2])
    })
  }
}

test('an image carousel keeps its 3 seconds, and a video frame outside a carousel still loops', async ({ page }) => {
  await open(page, ['', '', ''], 'clip.webm')
  const changes = await waitForSlides(page, 4)
  expect(changes.map(({ slide }) => slide)).toEqual(['s1', 's2', 's3', 's1'])
  expectStill(changes[1], changes[2])
  expectStill(changes[2], changes[3])
  const outside = (await videoState(page, 'outside'))!
  expect([outside.loop, outside.paused]).toEqual([true, false])
})

test('next to a video carousel, the frame outside still loops past its end', async ({ page }) => {
  await open(page, ['', 'clip.webm'], 'clip.webm')
  await waitForSlides(page, 3)
  const outside = (await videoState(page, 'outside'))!
  expect([outside.loop, outside.paused]).toEqual([true, false])
  expect((await readLog(page)).filter(({ type, slide }) => type === 'ended' && slide === 'outside')).toEqual([])
})

test('one slide is no carousel: its video loops like any frame', async ({ page }) => {
  await open(page, ['clip.webm'])
  await waitForEntry(page, 'playing', 's1')
  expect((await videoState(page, 's1'))!.loop).toBe(true)
})

// MUTATION: not setting aria-live turns this red.
test('automatic slide changes are not announced to screen readers', async ({ page }) => {
  for (const slides of [['', ''], ['', 'clip.webm']]) {
    await open(page, slides)
    await expect(page.locator('.swiper-wrapper')).toHaveAttribute('aria-live', 'off')
  }
})
