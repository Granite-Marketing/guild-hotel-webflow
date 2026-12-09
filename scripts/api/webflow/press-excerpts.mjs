// Proposes a real sentence from each linked article for every Press item whose card paragraph is
// empty or only the outlet name (Trello PR1, 9 Dec). Nothing is written or reworded by AI: the
// sentence is the first one in the article that names The Guild, Zuma or the artist programme,
// copied character for character from the article text.
//
//   node --env-file=.env scripts/api/webflow/press-excerpts.mjs [--out <sheet.csv>]
//       Default run. Reads the Press CMS, fetches each article, writes a review sheet. Changes nothing in the CMS.
//   node --env-file=.env scripts/api/webflow/press-excerpts.mjs --apply <sheet.csv>
//       Writes the proposed sentence of every row marked approved (type yes in the approved column).
//   ... --apply <sheet.csv> --publish
//       Also publishes the staging site. Publishing never happens without --publish.
//
// Blocked pages (403, 429, 503, bot challenge) are retried through Zyte with ZYTE_API_KEY. With no key,
// the item is listed with that reason.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { PRESS_COLLECTION_ID, sheetRowsFrom } from './press-reconcile.mjs'

const SITE_ID = '6ad6405eae8eac6d7b7c41a3'
// The card paragraph is the Press item's `publication` field: Omar's items hold a sentence there,
// the others hold the outlet name.
export const PARAGRAPH_FIELD = 'publication'
export const MAX_WORDS = 30
const OUTLET_MAX_WORDS = 4
export const SHEET_COLUMNS = ['item_id', 'name', 'outlet', 'link', 'proposed_sentence', 'reason', 'approved']
export const DEFAULT_SHEET_PATH = '.press-excerpts/review-sheet.csv'

const wordCount = (text) => text.split(/\s+/).filter(Boolean).length

// ---- selection (listing, the sheet and the apply step all use this one function)

/** True when the card paragraph is empty or only an outlet name (up to 4 words, no sentence ending). Archived items are never eligible. */
export function isEligibleItem(item) {
  if (item.isArchived) return false
  const paragraph = String(item.fieldData?.[PARAGRAPH_FIELD] ?? '').replace(/\s+/g, ' ').trim()
  if (!paragraph) return true
  return wordCount(paragraph) <= OUTLET_MAX_WORDS && !/[.!?]["”’')]*$/.test(paragraph)
}

export const selectEligibleItems = (items) => items.filter(isEligibleItem)

// ---- article text

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '\u2013', mdash: '\u2014',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', eacute: 'é',
  egrave: 'è', agrave: 'à', ocirc: 'ô', uuml: 'ü', ouml: 'ö', ntilde: 'ñ', copy: '©',
}

const decodeEntities = (text) =>
  text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (match, decimal, hex, name) => {
    if (decimal) return String.fromCodePoint(Number(decimal))
    if (hex) return String.fromCodePoint(parseInt(hex, 16))
    return NAMED_ENTITIES[name.toLowerCase()] ?? match
  })

const scopeOf = (html) => {
  for (const tag of ['article', 'main', 'body']) {
    const start = html.search(new RegExp(`<${tag}[\\s>]`, 'i'))
    const end = html.toLowerCase().lastIndexOf(`</${tag}>`)
    if (start !== -1 && end > start) return html.slice(start, end)
  }
  return html
}

/**
 * Article text: one paragraph per line. Scripts, styles, navigation, headers, footers, asides, forms and
 * figures are dropped; tags are removed, entities decoded and runs of whitespace collapsed to one space.
 * That is the only change made to the wording: quotes, dashes and case stay as the article has them.
 */
export function articleTextFrom(html) {
  const stripped = String(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|template|iframe|form|nav|header|footer|aside|figure)\b[\s\S]*?<\/\1>/gi, '')
  return scopeOf(stripped)
    .replace(/\s+/g, ' ')
    .replace(/<\/(?:p|div|h[1-6]|li|blockquote|section|tr|ul|ol)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .split('\n')
    .map((line) => decodeEntities(line).replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

const ABBREVIATIONS = /(?:^|\s)(?:Mr|Mrs|Ms|Dr|St|Mt|Jr|Sr|Inc|Ltd|Co|No|vs|Ave|Blvd|U\.S|U\.K|a\.m|p\.m|[A-Z])$/

/** Sentences of one paragraph, each an exact slice of it. */
export function splitSentences(paragraph) {
  const sentences = []
  let start = 0
  const boundary = /[.!?]+["”’')\]]*(\s+)(?=["“‘(]?[A-Z0-9])/g
  for (const match of paragraph.matchAll(boundary)) {
    const end = match.index + match[0].length - match[1].length
    const sentence = paragraph.slice(start, end)
    if (/^[^.!?]*\.$/.test(sentence.split(/\s/).at(-1)) && ABBREVIATIONS.test(sentence.slice(0, -1))) continue
    sentences.push(sentence)
    start = match.index + match[0].length
  }
  sentences.push(paragraph.slice(start))
  return sentences.map((sentence) => sentence.trim()).filter(Boolean)
}

const NAMES_GUILD = /\bThe Guild\b|\bGuild Hotel\b|\bZuma\b|\bartist[- ]in[- ]residence\b|\bartist(?:s'?)? residenc(?:y|ies)\b|\bartist programme\b|\bartist program\b|\bartists programme\b/i
const NAMES_GUILD_CASED = /\bThe Guild\b|\bGuild Hotel\b|\bZuma\b/

const namesSubject = (sentence) => NAMES_GUILD_CASED.test(sentence) || /\bartist[- ]in[- ]residence\b|\bartist(?:s'?)? residenc(?:y|ies)\b|\bartists? programme?\b/i.test(sentence)

/**
 * The first full sentence (ends with . ! or ?) that names The Guild, Zuma or the artist programme and has
 * at most MAX_WORDS words. A first match that is longer is skipped for the next qualifying one, and the
 * reason says so. Returns { sentence: '', reason } when nothing qualifies.
 */
export function proposeSentence(text) {
  const matches = String(text)
    .split('\n')
    .flatMap(splitSentences)
    .filter((sentence) => /[.!?]["”’')]*$/.test(sentence) && namesSubject(sentence))
  if (!matches.length) return { sentence: '', reason: 'No sentence in the article names The Guild, Zuma or the artist programme' }
  const fits = matches.findIndex((sentence) => wordCount(sentence) <= MAX_WORDS)
  if (fits === -1) return { sentence: '', reason: `Every sentence naming the Guild, Zuma or the artist programme is longer than ${MAX_WORDS} words` }
  if (fits === 0) return { sentence: matches[0], reason: 'First sentence naming the Guild, Zuma or the artist programme' }
  return { sentence: matches[fits], reason: `First matching sentence is longer than ${MAX_WORDS} words; used the next qualifying one (match ${fits + 1})` }
}

// ---- fetching

const BLOCK_STATUSES = new Set([403, 429, 503])
const CHALLENGE = /just a moment\.\.\.|cf-chl|attention required|px-captcha|datadome|enable javascript and cookies|are you a robot|verify you are human|access denied/i

const looksBlocked = (html) => CHALLENGE.test(html) && wordCount(articleTextFrom(html)) < 60

async function zyteFetch(url, { fetchImpl, zyteKey }) {
  const authorization = `Basic ${Buffer.from(`${zyteKey}:`).toString('base64')}`
  for (const mode of [{ httpResponseBody: true }, { browserHtml: true }]) {
    const zyteResponse = await fetchImpl('https://api.zyte.com/v1/extract', {
      method: 'POST',
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, ...mode }),
    })
    if (!zyteResponse.ok) return { status: 'error', reason: `Zyte returned HTTP ${zyteResponse.status}` }
    const payload = await zyteResponse.json()
    const html = payload.browserHtml ?? Buffer.from(payload.httpResponseBody ?? '', 'base64').toString('utf8')
    if (html && !looksBlocked(html) && articleTextFrom(html)) return { status: 'ok', html, via: 'zyte' }
  }
  return { status: 'dead', reason: 'Dead link: no article text, even through Zyte' }
}

/**
 * Fetches an article. Returns { status: 'ok', html, via } or { status: 'dead' | 'blocked' | 'error', reason }.
 * `fetchImpl` is injected so tests never touch the network.
 */
export async function fetchArticle(url, { fetchImpl = fetch, zyteKey = '' } = {}) {
  let blockedBecause
  try {
    const direct = await fetchImpl(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GuildPressExcerpts/1.0)', Accept: 'text/html' }, redirect: 'follow' })
    if (direct.status === 404 || direct.status === 410) return { status: 'dead', reason: `Dead link: HTTP ${direct.status}` }
    if (BLOCK_STATUSES.has(direct.status)) blockedBecause = `HTTP ${direct.status}`
    else if (!direct.ok) return { status: 'dead', reason: `Dead link: HTTP ${direct.status}` }
    else {
      const html = await direct.text()
      if (!looksBlocked(html)) return { status: 'ok', html, via: 'direct' }
      blockedBecause = 'bot challenge page'
    }
  } catch (error) {
    return { status: 'error', reason: `Fetch failed: ${error.message}` }
  }
  if (!zyteKey) return { status: 'blocked', reason: `Page blocked a plain fetch (${blockedBecause}) and the Zyte key is missing (set ZYTE_API_KEY)` }
  try {
    return await zyteFetch(url, { fetchImpl, zyteKey })
  } catch (error) {
    return { status: 'error', reason: `Zyte fetch failed: ${error.message}` }
  }
}

// ---- review sheet

/** One sheet row for an item and what fetching its link returned. The approved column is always left blank. */
export function reviewRowFor(item, fetched) {
  const row = {
    item_id: item.id,
    name: item.fieldData.name ?? '',
    outlet: String(item.fieldData[PARAGRAPH_FIELD] ?? '').trim(),
    link: item.fieldData['external-url'] ?? '',
    proposed_sentence: '',
    reason: '',
    approved: '',
  }
  if (fetched.status !== 'ok') return { ...row, reason: fetched.reason }
  const text = articleTextFrom(fetched.html)
  if (!text) return { ...row, reason: 'Dead link: no article text' }
  const { sentence, reason } = proposeSentence(text)
  return { ...row, proposed_sentence: sentence, reason: fetched.via === 'zyte' ? `${reason} (read through Zyte)` : reason }
}

const csvCell = (value) => (/[",\n\r]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : String(value))
export const toCsv = (rows) => [SHEET_COLUMNS.join(','), ...rows.map((row) => SHEET_COLUMNS.map((column) => csvCell(row[column] ?? '')).join(','))].join('\n') + '\n'

// ---- apply

const isApproved = (value) => /^(y|yes|approved|true|x|1)$/i.test(String(value).trim())

/**
 * Writes the proposed sentence of rows marked approved. Each row is re-checked against the live item: it must
 * still be eligible (never overwrite Omar's sentences) and still carry the sheet's link. Publishes only when
 * `publish` is true and at least one item was written.
 */
export async function applySheet(csvText, { client, publish = false }) {
  const rows = sheetRowsFrom(csvText)
  const itemsById = new Map((await client.listItems()).map((item) => [item.id, item]))
  const written = []
  const skipped = []
  for (const row of rows) {
    if (!isApproved(row.approved)) { skipped.push({ id: row.item_id, reason: 'not approved' }); continue }
    const sentence = row.proposed_sentence.trim()
    const live = itemsById.get(row.item_id)
    if (!sentence) skipped.push({ id: row.item_id, reason: 'approved but no proposed sentence' })
    else if (!live) skipped.push({ id: row.item_id, reason: 'item not found' })
    else if (!isEligibleItem(live)) skipped.push({ id: row.item_id, reason: 'paragraph is already a sentence, left alone' })
    else if (live.fieldData['external-url'] !== row.link) skipped.push({ id: row.item_id, reason: 'link changed since the sheet was made' })
    else {
      await client.updateItem(row.item_id, { [PARAGRAPH_FIELD]: sentence })
      written.push(row.item_id)
    }
  }
  if (publish && written.length) await client.publish()
  return { written, skipped, published: Boolean(publish && written.length) }
}

// ---- CLI

export function createWebflowClient({ token, fetchImpl = fetch }) {
  const call = async (method, path, body, attempt = 1) => {
    const apiResponse = await fetchImpl(`https://api.webflow.com/v2${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (apiResponse.status === 429 && attempt < 5) {
      await new Promise((resolve) => setTimeout(resolve, 15000 * attempt))
      return call(method, path, body, attempt + 1)
    }
    if (!apiResponse.ok) throw new Error(`Webflow ${method} ${path} returned ${apiResponse.status}: ${await apiResponse.text()}`)
    return apiResponse.status === 204 ? {} : apiResponse.json()
  }
  return {
    async listItems() {
      const items = []
      for (let offset = 0; ; offset += 100) {
        const page = await call('GET', `/collections/${PRESS_COLLECTION_ID}/items?limit=100&offset=${offset}`)
        items.push(...page.items)
        if (items.length >= page.pagination.total || !page.items.length) return items
      }
    },
    updateItem: (id, fieldData) => call('PATCH', `/collections/${PRESS_COLLECTION_ID}/items/${id}`, { fieldData }),
    publish: () => call('POST', `/sites/${SITE_ID}/publish`, { publishToWebflowSubdomain: true }),
  }
}

async function main(args) {
  const optionValue = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined)
  const applyPath = optionValue('--apply')
  const publish = args.includes('--publish')
  if (!process.env.WEBFLOW_API_TOKEN) throw new Error('WEBFLOW_API_TOKEN is not set (run with node --env-file=.env)')
  const client = createWebflowClient({ token: process.env.WEBFLOW_API_TOKEN })
  if (publish && !applyPath) throw new Error('--publish only works with --apply <sheet.csv>')
  if (args.includes('--apply') && !applyPath) throw new Error('Usage: press-excerpts.mjs --apply <sheet.csv> [--publish]')
  if (applyPath) {
    const result = await applySheet(readFileSync(applyPath, 'utf8'), { client, publish })
    result.skipped.filter((entry) => entry.reason !== 'not approved').forEach((entry) => console.error(`Skipped ${entry.id}: ${entry.reason}`))
    console.error(`Wrote ${result.written.length} approved rows; ${result.skipped.length} skipped; ${result.published ? 'published to staging' : 'not published'}.`)
    return
  }
  const zyteKey = process.env.ZYTE_API_KEY ?? ''
  if (!zyteKey) console.error('ZYTE_API_KEY is not set: pages that block a plain fetch will be listed with that reason.')
  const eligible = selectEligibleItems(await client.listItems())
  const rows = []
  for (const item of eligible) {
    const fetched = await fetchArticle(item.fieldData['external-url'], { zyteKey })
    rows.push(reviewRowFor(item, fetched))
    console.error(`${rows.length}/${eligible.length} ${item.fieldData.name}: ${rows.at(-1).proposed_sentence ? 'proposed' : rows.at(-1).reason}`)
  }
  const outPath = optionValue('--out') ?? DEFAULT_SHEET_PATH
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, toCsv(rows))
  console.error(`Listed ${rows.length} items (${rows.filter((row) => row.proposed_sentence).length} with a proposed sentence). Review sheet: ${outPath}. The CMS was not changed.`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exit(1) })
}
