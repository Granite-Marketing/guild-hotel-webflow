import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normaliseUrl, logoSlugFor, reconcilePress } from '../../scripts/api/webflow/press-reconcile.mjs'

const sheetRow = (overrides) => ({
  section: 'New (add)',
  group: 'Hotel and design',
  date: '2026-09-04',
  outlet: 'Observer',
  headline: 'A headline',
  link: 'https://observer.com/a',
  'what_it_says / note': '',
  action: 'Add',
  replacement_link: '',
  ...overrides,
})

const cmsItem = (id, url) => ({ id, fieldData: { name: id, 'external-url': url } })

const logoAssets = [
  { id: 'asset-observer', displayName: 'press-logo-observer.svg' },
  { id: 'asset-axios', displayName: 'press-logo-axios.svg' },
]

test('urls match regardless of www, scheme, trailing slash, query and hash', () => {
  assert.equal(normaliseUrl('http://www.Forbes.com/a/b/?x=1#top'), 'forbes.com/a/b')
  assert.equal(normaliseUrl('https://forbes.com/a/b'), 'forbes.com/a/b')
  assert.equal(normaliseUrl(''), '')
})

test('outlet names map to the supplied logo slugs', () => {
  assert.equal(logoSlugFor('San Diego Union-Tribune'), 'sandiegouniontribune')
  assert.equal(logoSlugFor('The San Diego Union-Tribune'), 'sandiegouniontribune')
  assert.equal(logoSlugFor("Nation's Restaurant News"), 'nrn')
  assert.equal(logoSlugFor('Eater San Diego'), null)
})

test('a sheet link already in the CMS is matched, not created again', () => {
  const plan = reconcilePress({
    sheetRows: [sheetRow({ link: 'https://www.observer.com/a/' })],
    cmsItems: [cmsItem('existing', 'https://observer.com/a')],
    logoAssets,
  })
  assert.deepEqual(plan.matched.map((entry) => entry.item.id), ['existing'])
  assert.equal(plan.toCreate.length, 0)
})

test('a replacement link wins over the dead link', () => {
  const plan = reconcilePress({
    sheetRows: [sheetRow({ action: 'Replace link', link: 'https://dead.org/x', replacement_link: 'https://observer.com/live' })],
    cmsItems: [],
    logoAssets,
  })
  assert.equal(plan.toCreate[0].link, 'https://observer.com/live')
})

test('fix-or-drop rows and repeated links are excluded from creation and listed', () => {
  // MUTATION: drop the action filter in reconcilePress and the dead row lands in toCreate.
  const plan = reconcilePress({
    sheetRows: [
      sheetRow({ link: 'https://observer.com/a' }),
      sheetRow({ link: 'https://observer.com/a', action: 'Transfer', headline: 'Changed headline' }),
      sheetRow({ link: 'https://cheers.com/gone', action: 'Fix or drop', outlet: 'Cheers' }),
    ],
    cmsItems: [],
    logoAssets,
  })
  assert.deepEqual(plan.toCreate.map((entry) => entry.link), ['https://observer.com/a'])
  assert.deepEqual(plan.fixOrDrop.map((entry) => entry.outlet), ['Cheers'])
  assert.equal(plan.repeats.length, 1)
  assert.equal(plan.repeats[0].firstRow, 2)
})

test('every new link carries its unconfirmed sheet group, never a guessed category', () => {
  const plan = reconcilePress({ sheetRows: [sheetRow({ group: 'Awards' })], cmsItems: [], logoAssets })
  assert.equal(plan.toCreate[0].group, 'Awards')
  assert.equal(plan.toCreate[0].category, undefined)
})

test('logo plan lists outlets with no SVG and SVGs with no press row', () => {
  const plan = reconcilePress({
    sheetRows: [sheetRow({ outlet: 'Observer' }), sheetRow({ outlet: 'Eater San Diego', link: 'https://eater.com/x' })],
    cmsItems: [cmsItem('cms-without-row', 'https://elsewhere.com/y')],
    logoAssets,
  })
  assert.equal(plan.toCreate.find((entry) => entry.outlet === 'Observer').logoAssetId, 'asset-observer')
  assert.deepEqual(plan.outletsWithoutLogo, ['Eater San Diego'])
  assert.deepEqual(plan.logosWithoutRow, ['press-logo-axios.svg'])
  assert.deepEqual(plan.cmsNotInSheet.map((item) => item.id), ['cms-without-row'])
})

test('a link the sheet both keeps and drops is held as a conflict, not created', () => {
  // MUTATION: skip the conflict pre-pass and the later "Transfer" row lands in toCreate.
  const plan = reconcilePress({
    sheetRows: [
      sheetRow({ outlet: 'Visit California', link: 'https://visitcalifornia.com/x', action: 'Fix or drop' }),
      sheetRow({ outlet: 'Visit California', link: 'https://visitcalifornia.com/x', action: 'Transfer' }),
    ],
    cmsItems: [],
    logoAssets,
  })
  assert.equal(plan.toCreate.length, 0)
  assert.deepEqual(plan.conflicts.map((entry) => entry.rowNumber), [2, 3])
})

test('a matched CMS item that already has a logo is not listed as missing one', () => {
  const withLogo = { id: 'nat-geo', fieldData: { 'external-url': 'https://natgeo.com/a', logo: { fileId: 'old-logo' } } }
  const withoutLogo = cmsItem('ad', 'https://ad.com/b')
  const plan = reconcilePress({
    sheetRows: [
      sheetRow({ outlet: 'National Geographic', link: 'https://natgeo.com/a', action: 'Transfer' }),
      sheetRow({ outlet: 'Architectural Digest', link: 'https://ad.com/b', action: 'Transfer' }),
    ],
    cmsItems: [withLogo, withoutLogo],
    logoAssets,
  })
  assert.deepEqual(plan.outletsWithoutLogo, ['Architectural Digest'])
})
