/**
 * Fixture entry for menu-video.html: mediaVideo() then navToggle(), as src/index.ts runs them.
 * play() and pause() are counted, since bundled Chromium cannot decode the mp4.
 */

import { mediaVideo } from '../../../src/utils/mediaVideo'
import { navToggle } from '../../../src/utils/navToggle'

const calls = { play: 0, pause: 0 }
Object.assign(window, { videoCalls: calls })
HTMLMediaElement.prototype.play = function () {
  calls.play += 1
  return Promise.resolve()
}
HTMLMediaElement.prototype.pause = function () {
  calls.pause += 1
}

document.querySelector('[data-video-link]')!.setAttribute('data-video-link', `${location.origin}/dist/media/placeholder-video.mp4`)
mediaVideo()
navToggle()
