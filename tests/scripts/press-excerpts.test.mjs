import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  isEligibleItem, selectEligibleItems, articleTextFrom, proposeSentence, fetchArticle,
  reviewRowFor, toCsv, applySheet, runReview, parseCliArgs, namesSubject, splitSentences, PARAGRAPH_FIELD,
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
    { item_id: 'a', outlet: 'Forbes', link: 'https://example.com/a', proposed_sentence: 'Sentence A.', approved: 'yes' },
    { item_id: 'b', outlet: 'Vogue', link: 'https://example.com/b', proposed_sentence: 'Sentence B.', approved: '' },
    { item_id: 'omar', outlet: 'Forbes', link: 'https://example.com/omar', proposed_sentence: 'Overwrite.', approved: 'yes' },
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
  const sheet = sheetFor([{ item_id: 'a', outlet: 'Forbes', link: 'https://example.com/a', proposed_sentence: 'S.', approved: 'yes' }])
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
  const result = await applySheet(sheetFor([{ item_id: 'a', outlet: 'Forbes', link: 'https://elsewhere.com/old', proposed_sentence: 'S.', approved: 'yes' }]), { client, publish: false })
  assert.equal(client.log.updates.length, 0)
  assert.match(result.skipped[0].reason, /link changed/)
})

test('apply skips a row whose paragraph changed since the sheet was made, even to a short unpunctuated line', async () => {
  // MUTATION: drop the outlet comparison in applySheet and Omar's short line is overwritten.
  const client = fakeClient([item('a', 'Read the Forbes piece'), item('b', '  Forbes  '), item('c', '')])
  const result = await applySheet(sheetFor([
    { item_id: 'a', outlet: 'Forbes', link: 'https://example.com/a', proposed_sentence: 'S a.', approved: 'yes' },
    { item_id: 'b', outlet: 'Forbes', link: 'https://example.com/b', proposed_sentence: 'S b.', approved: 'yes' },
    { item_id: 'c', outlet: 'Vogue', link: 'https://example.com/c', proposed_sentence: 'S c.', approved: 'yes' },
  ]), { client, publish: false })
  // b differs from the sheet only in whitespace, so it is the same paragraph and is written.
  assert.deepEqual(client.log.updates.map((update) => update.id), ['b'])
  assert.deepEqual(result.skipped.map((entry) => [entry.id, entry.reason]), [
    ['a', 'paragraph changed since the sheet was made'],
    ['c', 'paragraph changed since the sheet was made'],
  ])
})

test('a failed write is listed, the other rows are still written, and nothing is published', async () => {
  const client = fakeClient([item('a', 'Forbes'), item('b', 'Vogue')])
  client.updateItem = async (id, fieldData) => { if (id === 'a') throw new Error('Webflow PATCH returned 500'); client.log.updates.push({ id, fieldData }) }
  const result = await applySheet(sheetFor([
    { item_id: 'a', outlet: 'Forbes', link: 'https://example.com/a', proposed_sentence: 'S a.', approved: 'yes' },
    { item_id: 'b', outlet: 'Vogue', link: 'https://example.com/b', proposed_sentence: 'S b.', approved: 'yes' },
  ]), { client, publish: true })
  assert.deepEqual(result.written, ['b'])
  assert.deepEqual(result.failed, [{ id: 'a', reason: 'Webflow PATCH returned 500' }])
  assert.equal(result.published, false)
  assert.equal(client.log.publishes, 0)
})

test('a rerun publishes rows an earlier run already wrote, and writes nothing again', async () => {
  // Earlier run wrote 'S a.' then failed on another row; the rerun sees it staged.
  const client = fakeClient([item('a', 'S a.'), item('omar', 'A real sentence by Omar.')])
  const result = await applySheet(sheetFor([
    { item_id: 'a', outlet: 'Forbes', link: 'https://example.com/a', proposed_sentence: 'S a.', approved: 'yes' },
    { item_id: 'omar', outlet: 'Forbes', link: 'https://example.com/omar', proposed_sentence: 'Different.', approved: 'yes' },
  ]), { client, publish: true })
  assert.equal(client.log.updates.length, 0)
  assert.deepEqual(result.staged, ['a'])
  assert.equal(result.skipped.find((entry) => entry.id === 'omar').reason, 'paragraph is already a sentence, left alone')
  assert.equal(client.log.publishes, 1)
})

test('staged rows alone never publish without the flag', async () => {
  const client = fakeClient([item('a', 'S a.')])
  const result = await applySheet(sheetFor([{ item_id: 'a', outlet: 'Forbes', link: 'https://example.com/a', proposed_sentence: 'S a.', approved: 'yes' }]), { client, publish: false })
  assert.equal(result.published, false)
  assert.equal(client.log.publishes, 0)
})

// ---- subject matching (finding #5)

test('the subject match covers lowercase "the Guild" and every artist programme phrasing', () => {
  for (const sentence of [
    'We stayed at the Guild last week.',
    'The Guild opened.',
    'Book the Guild Hotel now.',
    'Dinner at Zuma was loud.',
    'The artist-in-residence painted it.',
    'The artist in residence painted it.',
    "The artist's residency is open.",
    'The artist’s residency is open.',
    'Two artists’ residencies are planned.',
    'The artists residency began.',
    'The artist programme began.',
    'The artist program began.',
    'Its artists’ programmes began.',
  ]) assert.equal(namesSubject(sentence), true, sentence)
  // Adversarial: a common-noun guild, other capitalisations of "guild", and unrelated artists do not count.
  for (const sentence of ['The guild of writers met.', 'A Guild of chefs cooked.', 'The artist painted a mural.', 'Our residency programme for chefs.']) {
    assert.equal(namesSubject(sentence), false, sentence)
  }
})

test('a mid-sentence "at the Guild" is the first match, not a later sentence', () => {
  const { sentence } = proposeSentence('We spent a weekend at the Guild in San Diego. The Guild Hotel has a rooftop bar.')
  assert.equal(sentence, 'We spent a weekend at the Guild in San Diego.')
})

// ---- splitting and headings (findings #4, #6)

test('month and other abbreviations do not end a sentence, and the proposal is the whole sentence', () => {
  const text = articleTextFrom(fixture('date-abbrev.html'))
  const { sentence } = proposeSentence(text)
  assert.equal(sentence, 'The Guild Hotel opened on Dec. 5, 2024 in the old YMCA building.')
  assert.ok(text.includes(sentence))
  assert.deepEqual(splitSentences('Its rooftop bar followed in Jan. 2026 at the Guild, and Sept. 12 brought a gallery night.'), ['Its rooftop bar followed in Jan. 2026 at the Guild, and Sept. 12 brought a gallery night.'])
  assert.deepEqual(splitSentences('Prices are approx. 20 dollars. Books, etc. and more. Est. 1913 it says.'), ['Prices are approx. 20 dollars.', 'Books, etc. and more.', 'Est. 1913 it says.'])
  // Untaken branch: a real sentence end before a capital still splits.
  assert.deepEqual(splitSentences('We loved Dec at the Guild. Then we left.'), ['We loved Dec at the Guild.', 'Then we left.'])
})

test('a fragment under four words is never proposed', () => {
  // MUTATION: drop the MIN_WORDS filter and "At the Guild." is proposed.
  const { sentence } = proposeSentence('At the Guild. Later we ate at Zuma with friends.')
  assert.equal(sentence, 'Later we ate at Zuma with friends.')
})

test('headings and captions are not sentence lines, so the first prose sentence is proposed', () => {
  const text = articleTextFrom(fixture('heading-first.html'))
  assert.equal(text, 'Not quite LA, but close. We checked in at the Guild for two nights last month.\nRooms are calm.')
  assert.equal(proposeSentence(text).sentence, 'We checked in at the Guild for two nights last month.')
})

// ---- entities (finding #11)

test('common named entities decode, and a leftover entity is flagged in the reason', () => {
  assert.equal(articleTextFrom('<body><p>Caf&eacute; &bull; &Eacute;t&eacute; &trade; &oacute; &laquo;x&raquo; &reg;</p></body>'), 'Café • Été ™ ó «x» ®')
  const flagged = proposeSentence('The Guild Hotel &zzz; is a very nice place.')
  assert.match(flagged.reason, /undecoded HTML entity/)
  assert.doesNotMatch(proposeSentence('The Guild Hotel is a very nice place.').reason, /undecoded/)
})

// ---- timeouts (finding #1)

test('every outbound request carries an abort signal, and a timeout is listed as a reason', async () => {
  const signals = []
  await fetchArticle('https://a.test/x', { zyteKey: 'k', fetchImpl: async (url, options) => {
    signals.push(options.signal)
    if (url.includes('zyte')) return { ok: true, status: 200, json: async () => ({ httpResponseBody: Buffer.from(fixture('guild-article.html')).toString('base64') }) }
    return response(403)
  } })
  assert.equal(signals.length, 2)
  assert.ok(signals.every((signal) => signal instanceof AbortSignal))
  const timedOut = await fetchArticle('https://a.test/x', { zyteKey: '', fetchImpl: async () => { throw new DOMException('The operation was aborted due to timeout', 'TimeoutError') } })
  assert.equal(timedOut.status, 'error')
  assert.match(timedOut.reason, /timeout/)
})

// ---- the default run and the flags (finding #9, finding #10)

test('the default run reads the CMS, writes the sheet, and changes nothing in the CMS', async () => {
  const client = fakeClient([item('a', 'Forbes'), item('omar', 'A real sentence by Omar.'), item('dead', '')])
  const outPath = join(mkdtempSync(join(tmpdir(), 'press-excerpts-')), 'sheet.csv')
  const rows = await runReview({
    client,
    zyteKey: '',
    outPath,
    log: () => {},
    fetchImpl: async (url) => (url.endsWith('/dead') ? response(404) : response(200, fixture('guild-article.html'))),
  })
  assert.equal(client.log.updates.length, 0)
  assert.equal(client.log.publishes, 0)
  const sheet = sheetRowsFrom(readFileSync(outPath, 'utf8'))
  assert.deepEqual(sheet, rows)
  assert.deepEqual(sheet.map((row) => row.item_id), ['a', 'dead'])
  assert.match(sheet[1].reason, /404/)
})

test('an aborted default run keeps every row it finished in the sheet', async () => {
  const client = fakeClient([item('a', 'Forbes'), item('b', '')])
  const outPath = join(mkdtempSync(join(tmpdir(), 'press-excerpts-')), 'sheet.csv')
  // The run dies after the first row (here the progress line throws, as a closed stdout would).
  await assert.rejects(runReview({
    client, zyteKey: '', outPath,
    log: (line) => { if (line.startsWith('1/2')) throw new Error('aborted') },
    fetchImpl: async () => response(200, fixture('guild-article.html')),
  }), /aborted/)
  assert.deepEqual(sheetRowsFrom(readFileSync(outPath, 'utf8')).map((row) => row.item_id), ['a'])
})

test('--publish without --apply is refused, and a flag missing its path is refused', () => {
  assert.throws(() => parseCliArgs(['--publish']), /--publish only works with --apply/)
  assert.throws(() => parseCliArgs(['--apply']), /Usage/)
  assert.throws(() => parseCliArgs(['--apply', '--publish']), /Usage/)
  assert.deepEqual(parseCliArgs([]), { applyPath: undefined, outPath: '.press-excerpts/review-sheet.csv', publish: false })
  assert.deepEqual(parseCliArgs(['--apply', 's.csv', '--publish']), { applyPath: 's.csv', outPath: '.press-excerpts/review-sheet.csv', publish: true })
})
