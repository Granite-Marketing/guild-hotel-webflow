// One-off tidy of 15 existing Press items whose card wording differs from the client's press sheet
// (docs/feedback/press-links-2026-12-07.md, "Matched items whose title or outlet differs").
// The outlet line becomes the outlet name, and three titles take the sheet's wording.
// Left alone on purpose: the Modern Luxury tequila item (asked the client) and The Aisle item
// (the sheet names no outlet).
//
//   node --env-file=.env scripts/api/webflow/press-wording.mjs           # dry run: print changes
//   node --env-file=.env scripts/api/webflow/press-wording.mjs --apply   # write and publish to staging

import { PRESS_COLLECTION_ID } from './press-reconcile.mjs'

const SITE_ID = '6ad6405eae8eac6d7b7c41a3'

// CMS item slug -> the fields to set. Exact inclusion list; nothing else is touched.
export const CHANGES = {
  'architectural-digest': { publication: 'National Geographic' },
  'the-12-best-hotels-in-san-diego-the-guild-hotel': { publication: 'Forbes', name: 'The 12 Best Hotels In San Diego' },
  'visiting-petco-park-this-is-what-you-need-to-know': { publication: 'Sportsnaut' },
  'the-13-best-hotels-in-san-diego-california': { publication: 'SmarterTravel' },
  'the-best-san-diego-restaurants-for-your-wedding-day': { publication: 'Eater', name: '18 Picturesque San Diego Restaurants for Your Wedding Day' },
  'the-15-best-cocktail-lounges-in-san-diego': { publication: 'Modern Luxury' },
  'car-free-in-california-was-our-organizing-motto-for-a-recent-girlfriend-getaway': { publication: 'The Boston Globe' },
  '14-must-try-spring-menus-from-some-of-san-diegos-best-restaurants': { publication: 'There San Diego' },
  'we-asked-7-bartenders-whats-the-most-underrated-tequila': { publication: 'VinePair' },
  'where-to-eat-for-valentines-day-in-san-diego-this-year': { publication: 'San Diego Magazine' },
  'the-re-launched-guild-bar-captures-the-spirit-of-the-roaring-20s-with-sophistication-and-style': { publication: 'There San Diego' },
  'here-are-the-must-see-san-diego-hotels-on-our-radar': { publication: 'Architectural Digest' },
  'a-travel-guide-to-san-diego-americas-finest-city': { publication: 'Vogue' },
  'a-real-respite-from-the-crowds-with-a-peaceful-courtyard-and-charming-historic-details---business-insider': { publication: 'Business Insider' },
  'one-of-san-diegos-revered-architectural-gems-has-undergone-an-ps80m-renovation-to-emerge-as-a-162-key-luxury-boutique-hotel': {
    publication: 'Hospitality Interiors',
    name: '“One of San Diego’s revered architectural gems…” – Hospitality Interiors',
  },
}

async function webflow(method, path, body) {
  const response = await fetch(`https://api.webflow.com/v2${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.WEBFLOW_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`Webflow ${method} ${path} returned ${response.status}: ${await response.text()}`)
  return response.status === 204 ? {} : response.json()
}

const apply = process.argv.includes('--apply')
const { items } = await webflow('GET', `/collections/${PRESS_COLLECTION_ID}/items?limit=100`)
const bySlug = new Map(items.map((item) => [item.fieldData.slug, item]))
const missing = Object.keys(CHANGES).filter((slug) => !bySlug.has(slug))
if (missing.length) throw new Error(`Not found in the Press CMS, nothing written: ${missing.join(', ')}`)

for (const [slug, fields] of Object.entries(CHANGES)) {
  const item = bySlug.get(slug)
  for (const [field, value] of Object.entries(fields)) {
    console.log(`${slug}\n  ${field}: ${JSON.stringify(item.fieldData[field])}\n     -> ${JSON.stringify(value)}`)
  }
  if (apply) await webflow('PATCH', `/collections/${PRESS_COLLECTION_ID}/items/${item.id}`, { fieldData: fields })
}
if (apply) {
  await webflow('POST', `/sites/${SITE_ID}/publish`, { publishToWebflowSubdomain: true })
  console.log(`Updated ${Object.keys(CHANGES).length} items; published to staging.`)
} else console.log('\nDry run. Add --apply to write.')
