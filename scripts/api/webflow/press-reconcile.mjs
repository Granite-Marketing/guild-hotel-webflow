// Reconciles the client's press links sheet with the live Press CMS and the
// "Press logos" asset folder, and writes a Markdown report. With --apply it
// creates the new links in the Press CMS, filed into the five live tabs
// (Stephen, 2026-12-07: keep the five tabs, list every choice), adds logos to
// matched items that have none, and publishes to the webflow.io staging domain.
//
//   node scripts/api/webflow/press-reconcile.mjs <sheet.csv> [report.md] [--apply]
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseCsv } from './lib/heading-check.mjs'

export const PRESS_COLLECTION_ID = '6afb2abe0f4d8650f6774820'
export const PRESS_LOGOS_FOLDER_ID = '6b10884fdecf48235c096a5f'
export const PRESS_CATEGORIES_COLLECTION_ID = '6afb3561e46519364ff54c39'
const SITE_ID = '6ad6405eae8eac6d7b7c41a3'

// Older logos already in the asset library, outside the "Press logos" folder.
export const LIBRARY_LOGO_ASSET_IDS = ['6ad7e683558e3453e0caae39', '6ad7e6862c1787a1a6c24f37', '6ad7e683ca3bcaf687bb5125']

export const PRESS_CATEGORY_IDS = {
  'F&B': '6aff6775cae80c61803eb60e',
  Reviews: '6aff6728f731543e2a44618d',
  Community: '6afb3562ab0a1a377965b297',
  Design: '6afb3562ab0a1a377965b295',
  Lists: '6afb3562ab0a1a377965b293',
}

// The sheet's groups filed into the five live tabs. Every choice is listed in
// the report for Stephen to check before merge.
const GROUP_CATEGORY = {
  'hotel and design': 'Design',
  'zuma at the guild': 'F&B',
  'art and culture': 'Community',
  'holiday and seasonal': 'F&B',
  'tourism authority mentions': 'Community',
  awards: 'Lists',
}

// Links whose headline fits another tab better than their group (reviews,
// ranked lists), and the old /media/ links, which have no group.
const LINK_CATEGORY = {
  'luxurytraveldiary.com/2026/04/review-the-guild-hotel-san-diego-downtown': 'Reviews',
  'luxurytraveldiary.com/2026/08/best-luxury-hotels-in-san-diego': 'Lists',
  'hellojetlag.com/the-guild-hotel-san-diego': 'Reviews',
  'sandiego.eater.com/maps/best-new-san-diego-restaurants-heatmap': 'Lists',
  'theresandiego.com/the-best-bars-in-san-diego-right-now-2026-guide': 'Lists',
  'modernluxury.com/anigma-black-mizu-cafe-by-the-sea-coffee-dose-brunch-club-zuma': 'Lists',
  'sandiegouniontribune.com/2020/10/05/here-is-san-diegos-best-and-worst-architecture-in-2020': 'Design',
  'globalgrasshopper.com/cool-hotels': 'Lists',
  'forbes.com/sites/forbes-personal-shopper/2022/06/03/best-hotels-in-san-diego': 'Lists',
  'brides.com/modern-wedding-venues-5224434': 'Lists',
  'sandiegouniontribune.com/2021/11/21/here-are-the-best-small-companies-to-work-for-in-san-diego-county': 'Community',
  'timesofsandiego.com/downtown-san-diego': 'F&B',
  'thrillist.com/events/san-diego/annual-events-san-diego-calendar-this-year': 'Lists',
  'marthastewart.com/600294/spring-weddings': 'Community',
}

/** The tab a new link is filed under, or null when nothing files it (it is then not created). */
export function categoryFor(entry) {
  return LINK_CATEGORY[normaliseUrl(entry.link)] ?? GROUP_CATEGORY[(entry.group || '').trim().toLowerCase()] ?? null
}

// Logo file slug (press-logo-<slug>.svg) to the outlet names the sheet uses.
// press-logo-sandiego.svg is left out on purpose: it could be San Diego
// Magazine or the San Diego Tourism Authority, so it is listed, not guessed.
// Luxury Travel Diary is a different outlet from Luxury Travel Daily and has no SVG.
const LOGO_OUTLETS = {
  'architectural-digest': ['architectural digest'],
  axios: ['axios', 'axios san diego'],
  chilledmag: ['chilled', 'chilled magazine'],
  forbes: ['forbes'],
  fox5: ['fox 5', 'fox 5 san diego'],
  hellojetlag: ['hello jetlag'],
  hoodline: ['hoodline'],
  hospitalitynet: ['hospitality net'],
  infatuation: ['infatuation'],
  'national-geographic': ['national geographic'],
  luxurytraveldaily: ['luxury travel daily'],
  nrn: ['nrn', "nation's restaurant news"],
  observer: ['observer'],
  sandiegouniontribune: ['san diego union-tribune'],
  sandiegobusinessjournal: ['san diego business journal'],
  timesofsandiego: ['times of san diego'],
  ttw: ['ttw', 'travel and tour world'],
  wallpaper: ['wallpaper', 'wallpaper*'],
}

const ADDABLE_ACTIONS = new Set(['add', 'transfer', 'replace link'])

/** Host and path of a link, '' when blank, null when it cannot be read as a URL. */
export function normaliseUrl(url) {
  if (!url) return ''
  let parsed
  try {
    parsed = new URL(url.trim())
  } catch {
    return null
  }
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
  const slugByAssetId = new Map(logoAssets.map((asset) => [asset.id, logoSlugOfAsset(asset)]))
  const plan = { matched: [], toCreate: [], fixOrDrop: [], conflicts: [], repeats: [], unreadable: [], cmsNotInSheet: [], outletsWithoutLogo: [], logosWithoutRow: [] }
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
    if (key === null) {
      plan.unreadable.push(entry)
      return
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
    // A supplied outlet logo on an item whose outlet is a different one is wrong and is cleared.
    // A CMS image write saves its own copy of the file, so the slug is also read from the hosted file name.
    const currentLogo = item?.fieldData.logo
    const currentLogoSlug = slugByAssetId.get(currentLogo?.fileId) ?? currentLogo?.url?.match(/press-logo-([a-z0-9-]+)\.svg$/i)?.[1].toLowerCase()
    if (currentLogoSlug && currentLogoSlug in LOGO_OUTLETS && currentLogoSlug !== logoSlug) entry.clearLogo = true
    const hasLogo = Boolean(item?.fieldData.logo) && !entry.clearLogo
    if (logoSlug && assetBySlug.has(logoSlug)) {
      usedLogoSlugs.add(logoSlug)
      entry.logoAssetId = assetBySlug.get(logoSlug).id
    } else if (!hasLogo) {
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

// The client's sheet notes ask for a hand check where a site refuses bots; the report states the fact instead.
const reportNote = (note) =>
  String(note ?? '')
    .replace(/site blocks automated checks;?\s*open it manually/gi, "the outlet's site refuses automated requests, so the link is unverified")
    .replace(/;?\s*open it manually/gi, '')

const houseStyle = (text) => String(text ?? '').replace(/\s*\u2014\s*/g, ' - ').replace(/\s+/g, ' ').trim()

export function slugify(text) {
  return houseStyle(text).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '')
}

const logoField = (asset) => ({ fileId: asset.id, url: asset.hostedUrl })

// Hotel photos already on press items whose mid and dark tones keep a cream logo
// legible (exterior, bars, lounge, courtyard); light photos are left out.
export const STAND_IN_FILE_IDS = [
  '6b0ee54d86976df200565a30', '6b0ee54d86976df200565a1e', '6b0ee54d86976df200565a17', '6b0ee54c86976df2005659d8',
  '6b0ee54b86976df2005659c3', '6b0ee54b86976df2005659bf', '6b0ee54b86976df2005659a4', '6b0ee54d86976df200565a24',
]

/** Distinct approved photos already on press items, used as stand-ins until Stephen sends each card's own image. */
export function standInImages(cmsItems, allowedFileIds = STAND_IN_FILE_IDS) {
  const byFile = new Map()
  cmsItems.forEach((item) => {
    const image = item.fieldData.image
    if (image?.fileId && allowedFileIds.includes(image.fileId) && !byFile.has(image.fileId)) byFile.set(image.fileId, { fileId: image.fileId, url: image.url, ...(image.alt ? { alt: image.alt } : {}) })
  })
  return [...byFile.values()]
}

/**
 * The CMS writes for a plan: one create per new link that has a tab, and one
 * update per matched item that lacks a logo its outlet has, or lacks a photo
 * (the cream logos sit on the photo, so a card with none shows a blank box).
 * Links with no tab are returned as unfiled and never written.
 */
export function pressWrites(plan, { logoAssets, existingSlugs = [], standIns = [] }) {
  const standInFor = (rowNumber) => (standIns.length ? standIns[rowNumber % standIns.length] : null)
  const assetById = new Map(logoAssets.map((asset) => [asset.id, asset]))
  const usedSlugs = new Set(existingSlugs)
  const uniqueSlug = (text) => {
    const base = slugify(text) || 'press'
    let slug = base
    for (let suffix = 2; usedSlugs.has(slug); suffix += 1) slug = `${base}-${suffix}`
    usedSlugs.add(slug)
    return slug
  }
  const creates = []
  const unfiled = []
  plan.toCreate.forEach((entry) => {
    const category = categoryFor(entry)
    if (!category) { unfiled.push(entry); return }
    const fieldData = {
      name: houseStyle(entry.headline),
      slug: uniqueSlug(entry.headline),
      publication: houseStyle(entry.outlet),
      'external-url': entry.link,
      'press-category': PRESS_CATEGORY_IDS[category],
    }
    if (entry.logoAssetId) fieldData.logo = logoField(assetById.get(entry.logoAssetId))
    if (standInFor(entry.rowNumber)) fieldData.image = standInFor(entry.rowNumber)
    creates.push({ entry, category, fieldData })
  })
  const updates = plan.matched
    .map((entry) => {
      const fieldData = {}
      if (entry.logoAssetId && (!entry.item.fieldData.logo || entry.clearLogo)) fieldData.logo = logoField(assetById.get(entry.logoAssetId))
      else if (entry.clearLogo) fieldData.logo = null
      if (!entry.item.fieldData.image && standInFor(entry.rowNumber)) fieldData.image = standInFor(entry.rowNumber)
      return { id: entry.item.id, fieldData }
    })
    .filter((update) => Object.keys(update.fieldData).length)
  return { creates, updates, unfiled }
}

export const OLD_LOGOS_FOLDER_NOTE = "The old logos folder on Stephen's Mac (guild-press-old) could not be reached from the build machine, so none of its files were checked or uploaded. Send any logo from it that is still wanted."

const comparable = (text) => houseStyle(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** True when a matched item's title or publication is not the sheet's headline or outlet. */
export function differsFromSheet(entry) {
  return comparable(entry.headline) !== comparable(entry.item.fieldData.name) || comparable(normaliseOutlet(entry.outlet)) !== comparable(normaliseOutlet(entry.item.fieldData.publication ?? ''))
}

export function renderReport(plan, categories) {
  const categoryName = new Map(categories.map((category) => [category.id, category.fieldData.name]))
  const lines = []
  const table = (heading, columns, rows) => {
    lines.push(`## ${heading} (${rows.length})`, '')
    if (!rows.length) { lines.push('None.', ''); return }
    lines.push(`| ${columns.join(' | ')} |`, `|${columns.map(() => '---').join('|')}|`)
    rows.forEach((row) => lines.push(`| ${row.map(cell).join(' | ')} |`))
    lines.push('')
  }
  lines.push('# Press links reconcile', '', 'Generated by `scripts/api/webflow/press-reconcile.mjs` from the client sheet snapshot and the live Press CMS. The Tab column is the tab each link is filed under: check every one before merge.', '')
  lines.push(`Live Press Categories: ${categories.map((category) => category.fieldData.name).join(', ')}.`, '')
  table('In the CMS (link matches)', ['Sheet row', 'Sheet group', 'Tab', 'Outlet', 'Headline', 'Logo', 'CMS item'], plan.matched.map((entry) => [entry.rowNumber, entry.group || '(none, old /media/ link)', categoryName.get(entry.item.fieldData['press-category']) || '?', entry.outlet, entry.headline, (entry.item.fieldData.logo && !entry.clearLogo) || entry.logoAssetId ? 'yes' : 'no SVG', entry.item.fieldData.slug]))
  table('New links not yet in the CMS', ['Sheet row', 'Sheet group', 'Tab', 'Outlet', 'Headline', 'Logo', 'Link'], plan.toCreate.map((entry) => [entry.rowNumber, entry.group || '(none, old /media/ link)', categoryFor(entry) || 'not filed', entry.outlet, entry.headline, entry.logoAssetId ? 'yes' : 'no SVG', entry.link]))
  table('Fix or drop, or no action (not added)', ['Sheet row', 'Outlet', 'Action', 'Note', 'Link'], plan.fixOrDrop.map((entry) => [entry.rowNumber, entry.outlet, entry.action || '(blank)', reportNote(entry.note), entry.link]))
  table('Same link both kept and dropped in the sheet (held)', ['Sheet row', 'Outlet', 'Action', 'Note', 'Link'], plan.conflicts.map((entry) => [entry.rowNumber, entry.outlet, entry.action || '(blank)', reportNote(entry.note), entry.link]))
  table('Repeated links in the sheet (first row kept)', ['Sheet row', 'Same link as row', 'Outlet', 'Headline here', 'Action here'], plan.repeats.map((entry) => [entry.rowNumber, entry.firstRow, entry.outlet, entry.headline, entry.action]))
  table('Links that cannot be read (not added)', ['Sheet row', 'Outlet', 'Headline', 'Link as written'], plan.unreadable.map((entry) => [entry.rowNumber, entry.outlet, entry.headline, entry.link]))
  table('Matched items whose title or outlet differs from the sheet (left as they are, decide which is right)', ['Sheet row', 'Sheet outlet', 'Sheet headline', 'CMS publication', 'CMS title', 'CMS item'], plan.matched.filter(differsFromSheet).map((entry) => [entry.rowNumber, entry.outlet, entry.headline, entry.item.fieldData.publication, entry.item.fieldData.name, entry.item.fieldData.slug]))
  table('Cards showing a stand-in hotel photo (send the article image for each)', ['Sheet row', 'Outlet', 'Headline', 'CMS item'], plan.matched.filter((entry) => STAND_IN_FILE_IDS.includes(entry.item.fieldData.image?.fileId)).map((entry) => [entry.rowNumber, entry.outlet, entry.headline, entry.item.fieldData.slug]))
  table('CMS items not in the sheet (left as they are)', ['CMS item', 'Title', 'Link'], plan.cmsNotInSheet.map((item) => [item.fieldData.slug, item.fieldData.name, item.fieldData['external-url']]))
  table('Outlets with no supplied SVG and no logo on their CMS item', ['Outlet'], plan.outletsWithoutLogo.map((outlet) => [outlet]))
  table('Supplied SVGs with no press row', ['Asset'], plan.logosWithoutRow.map((name) => [name]))
  lines.push('## Old logos folder', '', OLD_LOGOS_FOLDER_NOTE, '')
  return lines.join('\n')
}

async function webflow(method, path, body, attempt = 1) {
  const response = await fetch(`https://api.webflow.com/v2${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.WEBFLOW_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (response.status === 429 && attempt < 5) {
    await new Promise((resolve) => setTimeout(resolve, 15000 * attempt))
    return webflow(method, path, body, attempt + 1)
  }
  if (!response.ok) throw new Error(`Webflow ${method} ${path} returned ${response.status}: ${await response.text()}`)
  return response.status === 204 ? {} : response.json()
}
const webflowGet = (path) => webflow('GET', path)

async function loadState(sheetPath) {
  const sheetRows = sheetRowsFrom(readFileSync(sheetPath, 'utf8'))
  const { items: cmsItems } = await webflowGet(`/collections/${PRESS_COLLECTION_ID}/items?limit=100`)
  const { items: categories } = await webflowGet(`/collections/${PRESS_CATEGORIES_COLLECTION_ID}/items`)
  const folder = await webflowGet(`/asset_folders/${PRESS_LOGOS_FOLDER_ID}`)
  const folderAssets = await Promise.all(folder.assets.map((assetId) => webflowGet(`/assets/${assetId}`)))
  const libraryAssets = await Promise.all(LIBRARY_LOGO_ASSET_IDS.map((assetId) => webflowGet(`/assets/${assetId}`)))
  return { sheetRows, cmsItems, categories, folderAssets, logoAssets: [...folderAssets, ...libraryAssets] }
}

async function main(args) {
  const apply = args.includes('--apply')
  const [sheetPath, reportPath] = args.filter((arg) => arg !== '--apply')
  if (!sheetPath) throw new Error('Usage: press-reconcile.mjs <sheet.csv> [report.md] [--apply]')
  let state = await loadState(sheetPath)
  if (apply) {
    const plan = reconcilePress(state)
    const writes = pressWrites(plan, {
      logoAssets: state.logoAssets,
      existingSlugs: state.cmsItems.map((item) => item.fieldData.slug),
      standIns: standInImages(state.cmsItems),
    })
    for (const { fieldData } of writes.creates) {
      await webflow('POST', `/collections/${PRESS_COLLECTION_ID}/items`, { isDraft: false, isArchived: false, fieldData })
    }
    for (const { id, fieldData } of writes.updates) {
      await webflow('PATCH', `/collections/${PRESS_COLLECTION_ID}/items/${id}`, { isDraft: false, fieldData })
    }
    await webflow('POST', `/sites/${SITE_ID}/publish`, { publishToWebflowSubdomain: true })
    console.error(`Created ${writes.creates.length}, updated ${writes.updates.length} (logo or stand-in photo), ${writes.unfiled.length} unfiled; published to staging.`)
    state = await loadState(sheetPath)
  }
  const plan = reconcilePress(state)
  const folderNote = `"Press logos" folder holds ${state.folderAssets.length} SVGs: ${state.folderAssets.map((asset) => asset.displayName).join(', ')}.`
  const report = `${renderReport(plan, state.categories)}\n${folderNote}`
  if (reportPath) writeFileSync(reportPath, `${report}\n`)
  else process.stdout.write(`${report}\n`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exit(1) })
}
