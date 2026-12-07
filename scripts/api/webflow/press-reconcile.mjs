// Reconciles the client's press links sheet with the live Press CMS and the
// "Press logos" asset folder. Read only: it writes a Markdown report, never
// the CMS. Every new item needs a Press Category, and the sheet's groups are
// not confirmed categories, so the write waits for Stephen's category scheme.
//
//   node scripts/api/webflow/press-reconcile.mjs <sheet.csv> [report.md]
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseCsv } from './lib/heading-check.mjs'

export const PRESS_COLLECTION_ID = '6afb2abe0f4d8650f6774820'
export const PRESS_LOGOS_FOLDER_ID = '6b10884fdecf48235c096a5f'

// Logo file slug (press-logo-<slug>.svg) to the outlet names the sheet uses.
// press-logo-sandiego.svg is left out on purpose: it could be San Diego
// Magazine or the San Diego Tourism Authority, so it is listed, not guessed.
const LOGO_OUTLETS = {
  axios: ['axios', 'axios san diego'],
  chilledmag: ['chilled', 'chilled magazine'],
  fox5: ['fox 5', 'fox 5 san diego'],
  hellojetlag: ['hello jetlag'],
  hoodline: ['hoodline'],
  hospitalitynet: ['hospitality net'],
  infatuation: ['infatuation'],
  luxurytraveldaily: ['luxury travel daily', 'luxury travel diary'],
  nrn: ['nrn', "nation's restaurant news"],
  observer: ['observer'],
  sandiegouniontribune: ['san diego union-tribune'],
  sandiegobusinessjournal: ['san diego business journal'],
  timesofsandiego: ['times of san diego'],
  ttw: ['ttw', 'travel and tour world'],
  wallpaper: ['wallpaper', 'wallpaper*'],
}

const ADDABLE_ACTIONS = new Set(['add', 'transfer', 'replace link'])

export function normaliseUrl(url) {
  if (!url) return ''
  const parsed = new URL(url.trim())
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
  return `${host}${parsed.pathname.replace(/\/+$/, '')}`
}

const normaliseOutlet = (outlet) => outlet.trim().toLowerCase().replace(/^the /, '')

export function logoSlugFor(outlet) {
  const name = normaliseOutlet(outlet)
  const entry = Object.entries(LOGO_OUTLETS).find(([, names]) => names.includes(name))
  return entry ? entry[0] : null
}

const logoSlugOfAsset = (asset) => asset.displayName.replace(/^press-logo-/, '').replace(/\.svg$/i, '').toLowerCase()

/** The one plan the report and any later CMS write share. */
export function reconcilePress({ sheetRows, cmsItems, logoAssets }) {
  const cmsByUrl = new Map(cmsItems.map((item) => [normaliseUrl(item.fieldData['external-url']), item]))
  const assetBySlug = new Map(logoAssets.map((asset) => [logoSlugOfAsset(asset), asset]))
  const firstRowByUrl = new Map()
  const plan = { matched: [], toCreate: [], fixOrDrop: [], conflicts: [], repeats: [], cmsNotInSheet: [], outletsWithoutLogo: [], logosWithoutRow: [] }
  const usedLogoSlugs = new Set()
  const outletsWithoutLogo = new Set()
  const linkOf = (row) => row.replacement_link || row.link
  const isAddable = (row) => ADDABLE_ACTIONS.has((row.action || '').trim().toLowerCase())
  // A link one row keeps and another drops is the client's call, so neither row is acted on.
  const keptUrls = new Set(sheetRows.filter(isAddable).map((row) => normaliseUrl(linkOf(row))))
  const droppedUrls = new Set(sheetRows.filter((row) => !isAddable(row)).map((row) => normaliseUrl(linkOf(row))))

  sheetRows.forEach((row, index) => {
    const rowNumber = index + 2 // header is sheet row 1
    const link = linkOf(row)
    const key = normaliseUrl(link)
    const entry = {
      rowNumber,
      section: row.section,
      group: row.group || '',
      outlet: row.outlet,
      headline: row.headline,
      note: row['what_it_says / note'] || '',
      action: row.action || '',
      link,
    }
    if (keptUrls.has(key) && droppedUrls.has(key)) {
      plan.conflicts.push(entry)
      return
    }
    if (!isAddable(row)) {
      plan.fixOrDrop.push(entry)
      return
    }
    if (firstRowByUrl.has(key)) {
      plan.repeats.push({ ...entry, firstRow: firstRowByUrl.get(key) })
      return
    }
    firstRowByUrl.set(key, rowNumber)
    const item = cmsByUrl.get(key)
    const logoSlug = logoSlugFor(entry.outlet)
    if (logoSlug && assetBySlug.has(logoSlug)) {
      usedLogoSlugs.add(logoSlug)
      entry.logoAssetId = assetBySlug.get(logoSlug).id
    } else if (!item?.fieldData.logo) {
      outletsWithoutLogo.add(entry.outlet)
    }
    if (item) plan.matched.push({ ...entry, item })
    else plan.toCreate.push(entry)
  })

  plan.cmsNotInSheet = cmsItems.filter((item) => !firstRowByUrl.has(normaliseUrl(item.fieldData['external-url'])))
  plan.outletsWithoutLogo = [...outletsWithoutLogo]
  plan.logosWithoutRow = logoAssets.filter((asset) => !usedLogoSlugs.has(logoSlugOfAsset(asset))).map((asset) => asset.displayName)
  return plan
}

/** Sheet rows as objects keyed by the header row (blank lines skipped). */
export function sheetRowsFrom(csvText) {
  const [header, ...rows] = parseCsv(csvText).filter((row) => row.some((value) => value !== ''))
  return rows.map((row) => Object.fromEntries(header.map((name, column) => [name, row[column] ?? ''])))
}

// Em dashes in headlines become hyphens so the report follows the house style.
const cell = (value) =>
  String(value ?? '').replace(/\|/g, '/').replace(/\u2014/g, '-').replace(/\s+/g, ' ').trim()

export function renderReport(plan, categories) {
  const lines = []
  const table = (heading, columns, rows) => {
    lines.push(`## ${heading} (${rows.length})`, '')
    if (!rows.length) { lines.push('None.', ''); return }
    lines.push(`| ${columns.join(' | ')} |`, `|${columns.map(() => '---').join('|')}|`)
    rows.forEach((row) => lines.push(`| ${row.map(cell).join(' | ')} |`))
    lines.push('')
  }
  lines.push('# Press links reconcile', '', 'Generated by `scripts/api/webflow/press-reconcile.mjs` from the client sheet snapshot and the live Press CMS. Read only.', '')
  lines.push(`Live Press Categories: ${categories.map((category) => category.fieldData.name).join(', ')}.`, '')
  table('Already in the CMS (link matches)', ['Sheet row', 'Outlet', 'CMS item'], plan.matched.map((entry) => [entry.rowNumber, entry.outlet, entry.item.fieldData.slug]))
  table('New links waiting for a confirmed category', ['Sheet row', 'Sheet group (unconfirmed)', 'Outlet', 'Headline', 'Logo', 'Link'], plan.toCreate.map((entry) => [entry.rowNumber, entry.group || '(none, old /media/ link)', entry.outlet, entry.headline, entry.logoAssetId ? 'yes' : 'no SVG', entry.link]))
  table('Fix or drop, or no action (not added)', ['Sheet row', 'Outlet', 'Action', 'Note', 'Link'], plan.fixOrDrop.map((entry) => [entry.rowNumber, entry.outlet, entry.action || '(blank)', entry.note, entry.link]))
  table('Same link both kept and dropped in the sheet (held)', ['Sheet row', 'Outlet', 'Action', 'Note', 'Link'], plan.conflicts.map((entry) => [entry.rowNumber, entry.outlet, entry.action || '(blank)', entry.note, entry.link]))
  table('Repeated links in the sheet (first row kept)', ['Sheet row', 'Same link as row', 'Outlet', 'Headline here', 'Action here'], plan.repeats.map((entry) => [entry.rowNumber, entry.firstRow, entry.outlet, entry.headline, entry.action]))
  table('CMS items not in the sheet (left as they are)', ['CMS item', 'Title', 'Link'], plan.cmsNotInSheet.map((item) => [item.fieldData.slug, item.fieldData.name, item.fieldData['external-url']]))
  table('Outlets with no supplied SVG and no logo on their CMS item', ['Outlet'], plan.outletsWithoutLogo.map((outlet) => [outlet]))
  table('Supplied SVGs with no press row', ['Asset'], plan.logosWithoutRow.map((name) => [name]))
  return lines.join('\n')
}

async function webflowGet(path) {
  const response = await fetch(`https://api.webflow.com/v2${path}`, { headers: { Authorization: `Bearer ${process.env.WEBFLOW_API_TOKEN}` } })
  if (!response.ok) throw new Error(`Webflow ${path} returned ${response.status}`)
  return response.json()
}

async function main([sheetPath, reportPath]) {
  if (!sheetPath) throw new Error('Usage: press-reconcile.mjs <sheet.csv> [report.md]')
  const sheetRows = sheetRowsFrom(readFileSync(sheetPath, 'utf8'))
  const { items: cmsItems } = await webflowGet(`/collections/${PRESS_COLLECTION_ID}/items?limit=100`)
  const press = await webflowGet(`/collections/${PRESS_COLLECTION_ID}`)
  const categoryField = press.fields.find((field) => field.slug === 'press-category')
  const { items: categories } = await webflowGet(`/collections/${categoryField.validations.collectionId}/items`)
  const folder = await webflowGet(`/asset_folders/${PRESS_LOGOS_FOLDER_ID}`)
  const logoAssets = await Promise.all(folder.assets.map((assetId) => webflowGet(`/assets/${assetId}`)))
  const report = renderReport(reconcilePress({ sheetRows, cmsItems, logoAssets }), categories)
  if (reportPath) writeFileSync(reportPath, `${report}\n`)
  else process.stdout.write(`${report}\n`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exit(1) })
}
