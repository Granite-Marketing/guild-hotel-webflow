import test from 'node:test'
import assert from 'node:assert/strict'
import { frameVideoUrl, lightboxItem } from '../../src/utils/embedVideo.ts'

const SHARE = 'https://www.dropbox.com/scl/fi/abc/clip.mp4?rlkey=key123&st=tok&dl=0'
const DIRECT = 'https://dl.dropboxusercontent.com/scl/fi/abc/clip.mp4?rlkey=key123'
const PHOTO = 'https://cdn.example.com/photo.webp'

// D7: art and gallery frames carry data-video-src; data-video-link keeps working.
test('data-video-src is read as the frame video link, trimmed', () => {
  assert.equal(frameVideoUrl({ dataset: { videoSrc: `  ${SHARE} ` } }), SHARE)
})

test('data-video-link still wins over data-video-src', () => {
  assert.equal(frameVideoUrl({ dataset: { videoLink: 'https://a.test/a.mp4', videoSrc: SHARE } }), 'https://a.test/a.mp4')
})

// MUTATION: dropping the `?? ''` or the videoSrc arm makes a blank frame read as undefined or as a link.
test('a frame with no link or a blank one reads as empty', () => {
  assert.equal(frameVideoUrl({ dataset: {} }), '')
  assert.equal(frameVideoUrl({ dataset: { videoSrc: '   ' } }), '')
})

test('a Dropbox link becomes a playing muted looping video item on the direct file', () => {
  const item = lightboxItem(PHOTO, SHARE)
  assert.equal(item.type, 'video')
  assert.equal(item.url, DIRECT)
  for (const needle of [`src="${DIRECT}"`, 'autoplay', 'muted', 'loop', 'playsinline', `poster="${PHOTO}"`]) {
    assert.ok(item.html.includes(needle), needle)
  }
})

// MUTATION: always returning the video item turns this red.
test('no link keeps the photo item', () => {
  assert.deepEqual(lightboxItem(PHOTO, ''), { type: 'image', url: PHOTO })
})

test('an unparseable link keeps the photo item', () => {
  assert.deepEqual(lightboxItem(PHOTO, 'not a url'), { type: 'image', url: PHOTO })
})

test('a quote in the link cannot break out of the src attribute', () => {
  const item = lightboxItem(PHOTO, 'https://a.test/x.mp4?q="onerror=1')
  assert.equal(item.type, 'video')
  assert.ok(!item.html.includes('"onerror'))
})

// Video poster (3 Dec): an optional data-video-poster, never the normal image.
import { frameVideoPoster } from '../../src/utils/embedVideo.ts'

const posterImage = (src) => ({ getAttribute: (name) => (name === 'src' ? src : null) })
const frame = (dataset, image = null) => ({ dataset, querySelector: (selector) => (selector === 'img[data-video-poster]' ? image : null) })

test('the video poster is read from data-video-poster, trimmed, empty when unset', () => {
  assert.equal(frameVideoPoster(frame({ videoPoster: ' https://cdn.example.com/poster.jpg ' })), 'https://cdn.example.com/poster.jpg')
  assert.equal(frameVideoPoster(frame({})), '')
})

test('the video poster falls back to the hidden CMS-bound poster image; an empty binding reads as none', () => {
  // MUTATION: dropping the hidden-image fallback leaves CMS posters unread, and this goes red.
  assert.equal(frameVideoPoster(frame({}, posterImage('https://cdn.example.com/first-frame.jpg'))), 'https://cdn.example.com/first-frame.jpg')
  assert.equal(frameVideoPoster(frame({}, posterImage(''))), '')
})

test('the lightbox video uses the video poster when set, else the photo', () => {
  assert.ok(lightboxItem(PHOTO, SHARE, 'https://cdn.example.com/poster.jpg').html.includes('poster="https://cdn.example.com/poster.jpg"'))
  assert.ok(lightboxItem(PHOTO, SHARE, '').html.includes(`poster="${PHOTO}"`))
})
