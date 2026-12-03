import test from 'node:test'
import assert from 'node:assert/strict'
import { videoFileUrl } from '../../scripts/api/webflow/video-posters.mjs'

// The poster script downloads only real files: Dropbox links become the direct file, YouTube and Vimeo are skipped.
test('a Dropbox share link is fetched from the direct file', () => {
  assert.equal(
    videoFileUrl('https://www.dropbox.com/scl/fi/abc/clip.mp4?rlkey=key123&st=tok&dl=0'),
    'https://dl.dropboxusercontent.com/scl/fi/abc/clip.mp4?rlkey=key123',
  )
})

test('YouTube, Vimeo, blank and broken links give no file', () => {
  for (const link of ['https://youtu.be/abc', 'https://vimeo.com/123', '', '   ', 'not a url']) assert.equal(videoFileUrl(link), null, link)
})
