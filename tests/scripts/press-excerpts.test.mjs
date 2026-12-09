import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  isEligibleItem, selectEligibleItems, articleTextFrom, proposeSentence, fetchArticle,
  reviewRowFor, toCsv, applySheet, PARAGRAPH_FIELD,
} from '../../scripts/api/webflow/press-excerpts.mjs'
import { sheetRowsFrom } from '../../scripts/api/webflow/press-reconcile.mjs'

const fixture = (name) => readFileSync(new URL(`./fixtures/press-excerpts/${name}`, import.meta.url), 'utf8')
const item = (id, paragraph, extra = {}) => ({ id, isArchived: false, fieldData: { name: `Title ${id}`, [PARAGRAPH_FIELD]: paragraph, 'external-url': `https://example.com/${id}`, ...extra } })

// ---- selection: one function for listing, the sheet and the apply step

test('only items with an empty or outlet-only paragraph are selected; Omar sentences are excluded', () => {
  // MUTATION: make isEligibleItem return true for any non-empty paragraph and Omar's sentence rows get listed.
  const items = [
    item('empty', ''),
    item('blank', '   '),
    item('missing', undefined),
    item('outlet', 'The San Diego Union-Tribune'),
    item('omar-sentence', 'A refurbed Y with historical touches intact.'),
    item('omar-long', 'Sormeh Rienne Blends Retro European and American Touches at San Diego’s The Guild Hotel'),
    item('omar-cta', 'Watch The Aisle launch video'),
    { ...item('archived', ''), isArchived: true },
  ]
  assert.deepEqual(selectEligibleItems(items).map((entry) => entry.id), ['empty', 'blank', 'missing', 'outlet'])
  assert.equal(isEligibleItem(items[4]), false)
})

// ---- extraction

test('article text keeps article prose only, decoded and whitespace-normalised, one paragraph per line', () => {
  const text = articleTextFrom(fixture('guild-article.html'))
  assert.equal(
    text,
    [
      'By A. Writer',
      'Downtown San Diego is changing fast. Dr. Smith of St. Mark’s said so & others agreed.',
      'Housed in a 1913 YMCA building, The Guild Hotel blends history with modern design and a rooftop bar. It also has 162 rooms.',
      'Zuma, the global izakaya, sits on the ground floor.',
    ].join('\n'),
  )
})

test('proposed sentence is the first one naming the Guild, Zuma or the artist programme, copied exactly', () => {
  const html = fixture('guild-article.html')
  const text = articleTextFrom(html)
  const { sentence, reason } = proposeSentence(text)
  assert.equal(sentence, 'Housed in a 1913 YMCA building, The Guild Hotel blends history with modern design and a rooftop bar.')
  assert.ok(text.includes(sentence), 'sentence must be a character-exact substring of the article text')
  assert.match(reason, /first/i)
})

test('a first match over 30 words is skipped for the next shorter qualifying sentence, with a reason', () => {
  const { sentence, reason } = proposeSentence(articleTextFrom(fixture('long-first.html')))
  assert.equal(sentence, 'Guests at the Guild Hotel can also book the artist residency programme.')
  assert.match(reason, /longer than 30 words/)
})

test('no mention gives no sentence and a reason', () => {
  const result = proposeSentence(articleTextFrom(fixture('no-match.html')))
  assert.equal(result.sentence, '')
  assert.match(result.reason, /no sentence/i)
})

// ---- fetching

const response = (status, body = '') => ({ ok: status < 400, status, text: async () => body })

test('a plain fetch that works is used directly and Zyte is not called', async () => {
  let zyteCalls = 0
  const result = await fetchArticle('https://a.test/x', {
    fetchImpl: async (url) => { if (url.includes('zyte')) zyteCalls += 1; return response(200, fixture('guild-article.html')) },
    zyteKey: 'key',
  })
  assert.equal(result.via, 'direct')
  assert.equal(zyteCalls, 0)
})

test('a blocked page is retried through Zyte with basic auth', async () => {
  const calls = []
  const result = await fetchArticle('https://a.test/x', {
    zyteKey: 'secret',
    fetchImpl: async (url, options) => {
      calls.push({ url, options })
      if (url.includes('zyte')) return { ok: true, status: 200, json: async () => ({ httpResponseBody: Buffer.from(fixture('guild-article.html')).toString('base64') }) }
      return response(403, 'Forbidden')
    },
  })
  assert.equal(result.via, 'zyte')
  assert.ok(result.html.includes('The Guild Hotel'))
  const zyteCall = calls.find((call) => call.url === 'https://api.zyte.com/v1/extract')
  assert.equal(zyteCall.options.headers.Authorization, `Basic ${Buffer.from('secret:').toString('base64')}`)
  assert.equal(JSON.parse(zyteCall.options.body).url, 'https://a.test/x')
})

test('a bot challenge page with status 200 counts as blocked', async () => {
  const result = await fetchArticle('https://a.test/x', { fetchImpl: async () => response(200, fixture('challenge.html')), zyteKey: '' })
  assert.equal(result.status, 'blocked')
})

test('blocked with no Zyte key says the key is missing and does not throw', async () => {
  const result = await fetchArticle('https://a.test/x', { fetchImpl: async () => response(429), zyteKey: '' })
  assert.equal(result.status, 'blocked')
  assert.match(result.reason, /Zyte key is missing/)
})

test('a 404 is a dead link and Zyte is not tried', async () => {
  let zyteCalls = 0
  const result = await fetchArticle('https://a.test/x', { fetchImpl: async (url) => { if (url.includes('zyte')) zyteCalls += 1; return response(404) }, zyteKey: 'key' })
  assert.equal(result.status, 'dead')
  assert.match(result.reason, /404/)
  assert.equal(zyteCalls, 0)
})

test('a page with no article text is a dead link, never filled', async () => {
  const fetched = await fetchArticle('https://a.test/x', { fetchImpl: async () => response(200, fixture('empty-shell.html')), zyteKey: '' })
  const row = reviewRowFor(item('shell', ''), fetched)
  assert.equal(row.proposed_sentence, '')
  assert.match(row.reason, /no article text/i)
})

// ---- sheet

test('review rows carry the sentence or the reason, and the sheet round-trips through CSV', async () => {
  const fetched = await fetchArticle('https://a.test/x', { fetchImpl: async () => response(200, fixture('guild-article.html')), zyteKey: '' })
  const row = reviewRowFor(item('abc', 'Forbes', { publication: 'Forbes' }), fetched)
  assert.equal(row.item_id, 'abc')
  assert.equal(row.approved, '')
  const [parsed] = sheetRowsFrom(toCsv([row, { ...row, item_id: 'q', proposed_sentence: 'He said "hi", twice.' }]))
  assert.deepEqual(parsed, row)
})

// ---- apply

const fakeClient = (items) => {
  const log = { updates: [], publishes: 0 }
  return {
    log,
    listItems: async () => items,
    updateItem: async (id, fieldData) => { log.updates.push({ id, fieldData }) },
    publish: async () => { log.publishes += 1 },
  }
}
const sheetFor = (rows) => toCsv(rows.map((row) => ({ item_id: '', name: '', outlet: '', link: '', proposed_sentence: '', reason: '', approved: '', ...row })))

test('apply writes only approved rows, never an Omar sentence, and does not publish without the flag', async () => {
  // MUTATION: ignore the approved column in applySheet (write every row) and the unapproved row is written.
  const items = [item('a', 'Forbes'), item('b', 'Vogue'), item('omar', 'A real sentence by Omar.'), item('d', '')]
  const client = fakeClient(items)
  const sheet = sheetFor([
    { item_id: 'a', link: 'https://example.com/a', proposed_sentence: 'Sentence A.', approved: 'yes' },
    { item_id: 'b', link: 'https://example.com/b', proposed_sentence: 'Sentence B.', approved: '' },
    { item_id: 'omar', link: 'https://example.com/omar', proposed_sentence: 'Overwrite.', approved: 'yes' },
    { item_id: 'd', link: 'https://example.com/d', proposed_sentence: '', approved: 'yes' },
  ])
  const result = await applySheet(sheet, { client, publish: false })
  assert.deepEqual(client.log.updates, [{ id: 'a', fieldData: { [PARAGRAPH_FIELD]: 'Sentence A.' } }])
  assert.equal(client.log.publishes, 0)
  assert.deepEqual(result.written, ['a'])
  assert.deepEqual(result.skipped.map((entry) => entry.id).sort(), ['b', 'd', 'omar'])
})

test('apply publishes once, and only with the publish flag', async () => {
  // MUTATION: call client.publish() unconditionally and the first apply test goes red.
  const client = fakeClient([item('a', 'Forbes')])
  const sheet = sheetFor([{ item_id: 'a', link: 'https://example.com/a', proposed_sentence: 'S.', approved: 'yes' }])
  await applySheet(sheet, { client, publish: true })
  assert.equal(client.log.publishes, 1)
})

test('apply does nothing and does not publish when no row is approved', async () => {
  const client = fakeClient([item('a', 'Forbes')])
  await applySheet(sheetFor([{ item_id: 'a', link: 'https://example.com/a', proposed_sentence: 'S.', approved: '' }]), { client, publish: true })
  assert.equal(client.log.updates.length, 0)
  assert.equal(client.log.publishes, 0)
})

test('apply skips a row whose link changed since the sheet was made', async () => {
  const client = fakeClient([item('a', 'Forbes')])
  const result = await applySheet(sheetFor([{ item_id: 'a', link: 'https://elsewhere.com/old', proposed_sentence: 'S.', approved: 'yes' }]), { client, publish: false })
  assert.equal(client.log.updates.length, 0)
  assert.match(result.skipped[0].reason, /link changed/)
})
