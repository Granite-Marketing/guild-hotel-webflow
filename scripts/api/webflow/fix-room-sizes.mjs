#!/usr/bin/env node
// Room sizes shown once (#577). Finds every room whose card size or page size line holds two sizes and
// rewrites it as one range, through the same roomFieldValue the copy upload uses.
// Usage: node scripts/api/webflow/fix-room-sizes.mjs            dry run: lists what it would change
//        node scripts/api/webflow/fix-room-sizes.mjs --check    exits 1 if any room shows two sizes
//        node scripts/api/webflow/fix-room-sizes.mjs --apply    writes the items and sets the size field help text; the items stay
//                                                               staged for the next site publish, like the other CMS scripts
//        node scripts/api/webflow/fix-room-sizes.mjs --apply --publish   also publishes the patched items
// Credentials: WEBFLOW_API_TOKEN from the environment.
import { pathToFileURL } from 'node:url'
import { ROOM_SIZE_FIELDS, roomFieldValue, roomSizeProblems } from './lib/room-size.mjs'

const ROOMS_COLLECTION = '6adf8f780ea92c0983eddaac'
const SIZE_LABEL_FIELD = '6a3824d22771cbde62bda4111c37497d'
export const SIZE_HELP_TEXT = 'One size only, e.g. "463sqft / 42sqm". Rooms of this type that vary: one range, e.g. "180-206sqft / 16-19sqm". Never two sizes joined with |.'

async function api(method, route, body) {
  const response = await fetch(`https://api.webflow.com${route}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.WEBFLOW_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`${method} ${route} ${response.status}: ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : {}
}

// The patch for each room with a problem: only the fields whose value changes.
export function roomSizePatches(items) {
  const slugs = new Set(roomSizeProblems(items).map((problem) => problem.slug))
  return items.filter((item) => slugs.has(item.fieldData.slug)).map((item) => {
    const fieldData = {}
    for (const field of ROOM_SIZE_FIELDS) {
      const value = roomFieldValue(field, item.fieldData[field])
      if (value !== item.fieldData[field]) fieldData[field] = value
    }
    return { id: item.id, slug: item.fieldData.slug, fieldData }
  })
}

export async function main(argv) {
  const { items } = await api('GET', `/v2/collections/${ROOMS_COLLECTION}/items?limit=100`)
  const problems = roomSizeProblems(items)
  for (const problem of problems) console.log(`two sizes\t${problem.slug}\t${problem.field}\t${problem.text}`)
  console.log(`${problems.length} field(s) on ${new Set(problems.map((problem) => problem.slug)).size} of ${items.length} rooms show two sizes`)
  if (argv.includes('--check')) { if (problems.length) process.exitCode = 1; return }
  const patches = roomSizePatches(items)
  for (const patch of patches) for (const [field, value] of Object.entries(patch.fieldData)) console.log(`${argv.includes('--apply') ? 'write' : 'would write'}\t${patch.slug}\t${field}\t${value}`)
  if (!argv.includes('--apply')) return
  await api('PATCH', `/v2/collections/${ROOMS_COLLECTION}/fields/${SIZE_LABEL_FIELD}`, { helpText: SIZE_HELP_TEXT })
  if (!patches.length) return
  await api('PATCH', `/v2/collections/${ROOMS_COLLECTION}/items`, { items: patches.map((patch) => ({ id: patch.id, fieldData: patch.fieldData })) })
  if (!argv.includes('--publish')) return
  const published = await api('POST', `/v2/collections/${ROOMS_COLLECTION}/items/publish`, { itemIds: patches.map((patch) => patch.id) })
  console.log('published', JSON.stringify(published).slice(0, 200))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exit(1) })
}
