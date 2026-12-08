import test from 'node:test'
import assert from 'node:assert/strict'
import { hasTwoRoomSizes, oneRoomSize, oneRoomSizeInHtml, roomSizeProblems } from '../../scripts/api/webflow/lib/room-size.mjs'

// Every size-label the Rooms collection held on staging on 7 Dec 2026 (#577), with the one size it must show.
const STAGING_SIZES = [
  ['180sqft / 16sqm | 200sqft / 18sqm', '180\u2011200sqft / 16\u201118sqm'],
  ['180sqft / 16sqm | 206sqft / 19sqm.', '180\u2011206sqft / 16\u201119sqm'],
  ['200sqft / 18sqm | 225sqft / 20sqm.', '200\u2011225sqft / 18\u201120sqm'],
  ['310sqft / 28sqm | 340sqft / 31sqm.', '310\u2011340sqft / 28\u201131sqm'],
  ['280sqft 25sqm | 300sqft / 27sqm.', '280\u2011300sqft / 25\u201127sqm'],
  ['446sqft / 40sqm | 463sqft / 42sqm', '446\u2011463sqft / 40\u201142sqm'],
  ['275sqft /25sqm | 294sqft /26sqm.', '275\u2011294sqft / 25\u201126sqm'],
  ['314 sqft | 340 sqft.', '314\u2011340sqft'],
  ['180sqft | 225 sqft.', '180\u2011225sqft'],
]

// Rooms that already showed one size: one size in two units is not two sizes, and must not change.
const SINGLE_SIZES = ['463sqft / 42sqm.', '1809sqft | 163sqm.', '250 sq. ft. | 23 sq. meters', '200 sq. ft', '180\u2011206sqft / 16\u201119sqm']

test('a range typed with a plain hyphen or en dash gets the non-breaking hyphen, so the card never wraps after it', () => {
  assert.equal(oneRoomSize('180-206sqft / 16 \u2013 19sqm'), '180\u2011206sqft / 16\u201119sqm')
})

test('a size label holding two sizes becomes one range', () => {
  for (const [stored, shown] of STAGING_SIZES) {
    assert.equal(hasTwoRoomSizes(stored), true, stored)
    assert.equal(oneRoomSize(stored), shown, stored)
    assert.equal(hasTwoRoomSizes(oneRoomSize(stored)), false, stored)
  }
})

test('a size label that already shows one size is left exactly as it is', () => {
  for (const stored of SINGLE_SIZES) {
    assert.equal(hasTwoRoomSizes(stored), false, stored)
    assert.equal(oneRoomSize(stored), stored, stored)
  }
})

test('the room page details list rewrites only the size line, and only when it holds two sizes', () => {
  const doubled = '<ul><li>1 Queen Bed</li><li>2 Guests</li><li>180sqft / 16sqm | 206sqft / 19sqm.</li><li>No View.</li></ul>'
  assert.equal(oneRoomSizeInHtml(doubled), '<ul><li>1 Queen Bed</li><li>2 Guests</li><li>180\u2011206sqft / 16\u201119sqm</li><li>No View.</li></ul>')
  const single = '<ul><li>Penthouse</li><li>2-4 Guests</li><li>1809sqft | 163sqm.</li></ul>'
  assert.equal(oneRoomSizeInHtml(single), single)
})

test('roomSizeProblems lists only the rooms whose card or page shows two sizes', () => {
  const items = [
    { fieldData: { slug: 'cozy-king', 'size-label': '180sqft / 16sqm | 206sqft / 19sqm.', 'room-description---details': '<ul><li>180sqft / 16sqm | 206sqft / 19sqm.</li></ul>' } },
    { fieldData: { slug: 'guild-loft-suite', 'size-label': '463sqft / 42sqm.', 'room-description---details': '<ul><li>463sqft | 42sqm.</li></ul>' } },
    { fieldData: { slug: 'details-only', 'size-label': '200 sq. ft', 'room-description---details': '<ul><li>314 sqft | 340 sqft.</li></ul>' } },
  ]
  // MUTATION: if roomSizeProblems stopped reading the details list, details-only would drop out and this fails.
  assert.deepEqual(roomSizeProblems(items).map((problem) => [problem.slug, problem.field]), [
    ['cozy-king', 'size-label'],
    ['cozy-king', 'room-description---details'],
    ['details-only', 'room-description---details'],
  ])
})

test('the copy upload writes a two-size room as one size, on the card label and the page list', async () => {
  const { cmsFieldValue } = await import('../../scripts/api/webflow/copy-upload.mjs')
  const room = { cmsItem: { collection: 'rooms', slug: 'cozy-king' } }
  assert.equal(cmsFieldValue({ ...room, newText: '180sqft / 16sqm | 206sqft / 19sqm.' }, { slug: 'size-label', type: 'PlainText' }), '180\u2011206sqft / 16\u201119sqm')
  assert.equal(cmsFieldValue({ ...room, newText: '1 King Bed\n180sqft / 16sqm | 206sqft / 19sqm.', target: { format: 'list' } }, { slug: 'room-description---details', type: 'RichText' }), '<ul><li>1 King Bed</li><li>180\u2011206sqft / 16\u201119sqm</li></ul>')
  // Another collection's text is written exactly as mapped, even when it looks like a size.
  assert.equal(cmsFieldValue({ cmsItem: { collection: 'meetings' }, newText: '314 sqft | 340 sqft.' }, { slug: 'size-label', type: 'PlainText' }), '314 sqft | 340 sqft.')
})

test('the fix script patches only rooms that show two sizes, and only the fields that change', async () => {
  const { roomSizePatches } = await import('../../scripts/api/webflow/fix-room-sizes.mjs')
  const items = [
    { id: 'a', fieldData: { slug: 'society-king-ada', 'size-label': '314 sqft | 340 sqft.', 'room-description---details': '<ul><li>1 King</li><li>314 sqft | 340 sqft.</li></ul>' } },
    { id: 'b', fieldData: { slug: 'two-bedroom-loft-suite', 'size-label': '1809sqft | 163sqm.', 'room-description---details': '<ul><li>1809sqft | 163sqm.</li></ul>' } },
  ]
  assert.deepEqual(roomSizePatches(items), [
    { id: 'a', slug: 'society-king-ada', fieldData: { 'size-label': '314\u2011340sqft', 'room-description---details': '<ul><li>1 King</li><li>314\u2011340sqft</li></ul>' } },
  ])
})

test('more than one square-feet figure is two sizes however they are joined, and becomes one smallest-to-largest range', () => {
  const joined = [
    ['180sqft / 16sqm | 200sqft / 18sqm | 225sqft / 20sqm', '180\u2011225sqft / 16\u201120sqm'],
    ['180sqft / 16sqm\n206sqft / 19sqm.', '180\u2011206sqft / 16\u201119sqm'],
    ['180sqft / 206sqft', '180\u2011206sqft'],
    ['206 sq. ft. | 180 sq. ft. | 1,020 sq ft', '180\u20111,020sqft'],
    ['180sqft / 16sqm | 206sqft', '180\u2011206sqft'],
  ]
  for (const [stored, shown] of joined) {
    assert.equal(hasTwoRoomSizes(stored), true, stored)
    assert.equal(oneRoomSize(stored), shown, stored)
    assert.equal(hasTwoRoomSizes(oneRoomSize(stored)), false, stored)
  }
  assert.deepEqual(roomSizeProblems([{ fieldData: { slug: 'three', 'size-label': '1sqft | 2sqft | 3sqft', 'room-description---details': '<ul><li>180sqft\n206sqft</li></ul>' } }]).map((problem) => problem.field), ['size-label', 'room-description---details'])
})

test('one square-feet figure is one size, however many square-metre figures or other numbers sit beside it', () => {
  for (const stored of ['163sqm | 1809sqft', '2 Guests | 463sqft / 42sqm', '1 King Bed', '', '16sqm | 19sqm']) {
    assert.equal(hasTwoRoomSizes(stored), false, stored)
  }
})
