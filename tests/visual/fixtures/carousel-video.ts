/**
 * Fixture entry for carousel-video.html. `?slides=` lists one entry per slide,
 * separated by commas: empty for an image slide, else its video link.
 * `?outside=` is the link of a frame outside the carousel. Runs the modules in
 * src/index.ts order and logs slide changes and video events to `window.log`.
 */

import { mediaVideo } from '../../../src/utils/mediaVideo'
import { swiperSliders } from '../../../src/utils/swiperSliders'

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
const query = new URLSearchParams(location.search)
const log: { at: number; type: string; slide: string; time?: number }[] = []
Object.assign(window, { log })

document.getElementById('slot')!.innerHTML = query
  .get('slides')!
  .split(',')
  .map(
    (link, index) =>
      `<div class="swiper-slide" id="s${index + 1}" data-video-link="${link}"><img class="u-image" alt="" src="${PIXEL}" /></div>`,
  )
  .join('')
if (query.has('outside')) {
  document.getElementById('outside-slot')!.innerHTML =
    `<figure id="outside" data-video-link="${query.get('outside')}"><img class="u-image" alt="" src="${PIXEL}" /></figure>`
}

for (const type of ['playing', 'waiting', 'ended']) {
  document.addEventListener(
    type,
    ({ target }) => {
      const video = target as HTMLVideoElement
      log.push({ at: performance.now(), type, slide: video.parentElement!.id, time: video.currentTime })
    },
    true,
  )
}

swiperSliders()
mediaVideo()

const swiper = (document.querySelector('.swiper') as HTMLElement & { swiper?: SwiperInstance }).swiper
let current = swiper?.slides[swiper.activeIndex]
log.push({ at: performance.now(), type: 'slide', slide: current?.id ?? '' })
swiper?.on('slideChange', () => {
  const next = swiper.slides[swiper.activeIndex]
  if (next === current) return
  current = next
  log.push({ at: performance.now(), type: 'slide', slide: next.id })
})
