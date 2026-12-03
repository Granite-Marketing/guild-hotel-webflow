import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { verifySignature, wantsPoster } from '../../workers/video-poster-relay/src/index.js'

const SECRET = 'test-secret'
const body = JSON.stringify({ triggerType: 'collection_item_changed', payload: { id: 'x' } })
const sign = (secret, timestamp) => createHmac('sha256', secret).update(`${timestamp}:${body}`).digest('hex')
const now = 1_800_000_000_000

test('a Webflow-signed request within five minutes is accepted, by any of the webhook secrets', async () => {
  const timestamp = String(now - 60_000)
  assert.equal(await verifySignature({ secrets: ['other', SECRET], timestamp, signature: sign(SECRET, timestamp), body, now }), true)
})

test('wrong secret, edited body, stale or missing timestamp, junk signature are all rejected', async () => {
  // MUTATION: dropping the age check lets a replayed request through, and this goes red.
  const timestamp = String(now)
  assert.equal(await verifySignature({ secrets: ['nope'], timestamp, signature: sign(SECRET, timestamp), body, now }), false)
  assert.equal(await verifySignature({ secrets: [SECRET], timestamp, signature: sign(SECRET, timestamp), body: body + ' ', now }), false)
  const stale = String(now - 6 * 60_000)
  assert.equal(await verifySignature({ secrets: [SECRET], timestamp: stale, signature: sign(SECRET, stale), body, now }), false)
  assert.equal(await verifySignature({ secrets: [SECRET], timestamp: null, signature: sign(SECRET, timestamp), body, now }), false)
  assert.equal(await verifySignature({ secrets: [SECRET], timestamp, signature: 'zz', body, now }), false)
  assert.equal(await verifySignature({ secrets: [], timestamp, signature: sign(SECRET, timestamp), body, now }), false)
})

test('only Gallery and Arts items with a video and no current poster start a run', () => {
  const link = 'https://www.dropbox.com/scl/fi/a/b.mp4?rlkey=k&dl=0'
  const gallery = '6af3531acf4b88863f651db9'
  assert.equal(wantsPoster({ collectionId: gallery, fieldData: { 'video-dropbox-url': link } }), true)
  assert.equal(wantsPoster({ collectionId: gallery, fieldData: { 'video-dropbox-url': link, 'video-poster': { url: 'u' }, 'video-poster-source': 'old' } }), true)
  // MUTATION: dropping the source check makes the Action's own write start another run, and this goes red.
  assert.equal(wantsPoster({ collectionId: gallery, fieldData: { 'video-dropbox-url': link, 'video-poster': { url: 'u' }, 'video-poster-source': link } }), false)
  assert.equal(wantsPoster({ collectionId: gallery, fieldData: { 'video-dropbox-url': '' } }), false)
  assert.equal(wantsPoster({ collectionId: 'rooms', fieldData: { 'video-dropbox-url': link } }), false)
})
