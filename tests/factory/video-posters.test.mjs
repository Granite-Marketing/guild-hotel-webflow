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

// A changed video link gets a new poster; an unchanged one is left alone (the Action runs on every CMS change).
import { needsPoster } from '../../scripts/api/webflow/video-posters.mjs'

test('needsPoster: no link never, no poster or a different source always', () => {
  const link = 'https://www.dropbox.com/scl/fi/abc/clip.mp4?rlkey=k&dl=0'
  assert.equal(needsPoster({ link: '', posterUrl: '', source: '' }), false)
  assert.equal(needsPoster({ link, posterUrl: '', source: '' }), true)
  assert.equal(needsPoster({ link, posterUrl: 'https://cdn/x.jpg', source: 'https://www.dropbox.com/old.mp4' }), true)
  // MUTATION: ignoring the source field makes a changed link keep its old poster, and this goes red.
  assert.equal(needsPoster({ link, posterUrl: 'https://cdn/x.jpg', source: link }), false)
})
