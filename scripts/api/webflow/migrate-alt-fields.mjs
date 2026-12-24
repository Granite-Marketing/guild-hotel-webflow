// Copies each CMS "... Alt" text field into the alt of the image it describes.
// WARNING (verified 24 Dec 2026): the Data API re-imports the image on every write, even with the
// same fileId and url (url is required), so the new file loses its responsive srcset. See
// docs/reference/alt-text-pipeline.md. Default is a dry run; --apply writes.
// Backs up every item it touches to --backup <dir> before writing.
// shortcut: the field pairs are hard-coded for The Guild (2026-12-01); edit PAIRS to reuse.
import fs from 'node:fs'
const token = process.env.WEBFLOW_API_TOKEN
const apply = process.argv.includes('--apply')
const verify = process.argv.includes('--verify')
const backupDir = process.argv.includes('--backup') ? process.argv[process.argv.indexOf('--backup') + 1] : null
const PAIRS = {
  '6ad67d7316e13e66c2b760d7': [['home-card-image', 'home-card---image-alt'], ['image-pair---image-1', 'image-pair---image-1-alt'], ['explore---image', 'explore---image-alt']],
  '6ae08d40ba5f0d2f0a4a2720': [['image', 'image-alt']],
  '6aea1e6d64c7d7b0d10c4012': [['image', 'image-alt']],
  '6af3531acf4b88863f651db9': [['image', 'image-alt']],
  '6afb2abe0f4d8650f6774820': [['image', 'card---image-alt']],
  '6afc5ac0f547318572484bb6': [['hero-image', 'hero---image-alt']],
  '6b00441f4488d60a1aa27565': [['media---image', 'media---alt-text']],
  '6b088e0600f5e40ccd06696b': [['card---image', 'card---image-alt'], ['explore---image', 'explore---image-alt'], ['image-pair---image-1', 'image-pair---image-1-alt']],
}
const api = async (path, init = {}) => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch('https://api.webflow.com/v2' + path, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } })
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 2000 * (attempt + 1))); continue }
    const body = await res.json()
    if (!res.ok) throw new Error(`${res.status} ${path} ${JSON.stringify(body)}`)
    return body
  }
  throw new Error('rate limited: ' + path)
}
const listItems = async (cid) => {
  const items = []
  for (let offset = 0; ; offset += 100) {
    const page = await api(`/collections/${cid}/items?limit=100&offset=${offset}`)
    items.push(...page.items)
    if (items.length >= page.pagination.total) return items
  }
}
let changes = 0, problems = 0
for (const [cid, pairs] of Object.entries(PAIRS)) {
  const items = await listItems(cid)
  if (backupDir) fs.writeFileSync(`${backupDir}/items-${cid}.json`, JSON.stringify(items, null, 1))
  const updates = []
  for (const item of items) {
    const fieldData = {}
    for (const [imageSlug, altSlug] of pairs) {
      const image = item.fieldData[imageSlug], alt = (item.fieldData[altSlug] ?? '').trim()
      if (!image?.fileId || !alt) continue
      if (verify) {
        if (image.alt !== alt) { problems++; console.log('MISMATCH', cid, item.id, imageSlug, JSON.stringify(image.alt), '!=', JSON.stringify(alt)) }
        continue
      }
      if (image.alt === alt) continue
      fieldData[imageSlug] = { fileId: image.fileId, url: image.url, alt }
      console.log(apply ? 'WRITE' : 'WOULD WRITE', cid, item.fieldData.name, imageSlug, '<-', alt.slice(0, 60))
    }
    if (Object.keys(fieldData).length) updates.push({ id: item.id, fieldData, before: item })
  }
  for (let i = 0; apply && i < updates.length; i += 100) {
    const batch = updates.slice(i, i + 100)
    const res = await api(`/collections/${cid}/items`, { method: 'PATCH', body: JSON.stringify({ items: batch.map(({ id, fieldData }) => ({ id, fieldData })) }) })
    for (const after of res.items) {
      const before = batch.find((u) => u.id === after.id)
      for (const slug of Object.keys(before.fieldData)) {
        if (after.fieldData[slug]?.fileId !== before.before.fieldData[slug].fileId) { problems++; console.log('FILE CHANGED', cid, after.id, slug) }
      }
    }
  }
  changes += updates.length
}
console.log(verify ? `verify done, problems: ${problems}` : `${apply ? 'updated' : 'would update'} ${changes} items, problems: ${problems}`)
