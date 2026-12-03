// Where each piece of copy lives: static page text (Data API page content), CMS field values (all collections).
// Writes <out>/sources.json: { pages: {path: {id, static: [texts]}}, cms: [{collection, slug, item, itemSlug, field, fieldSlug, type, value, live}] }
import fs from 'node:fs'
const { WEBFLOW_API_TOKEN: token, WEBFLOW_SITE_ID: site } = process.env
const out = process.argv[2]
const api = async (p) => {
  for (;;) {
    const r = await fetch(`https://api.webflow.com/v2${p}`, { headers: { Authorization: `Bearer ${token}` } })
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 4000)); continue }
    if (!r.ok) throw new Error(`${r.status} ${p}`)
    return r.json()
  }
}
const strip = (h) => (h || '').replace(/<\/(p|li|h\d)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim()
const pages = {}
for (let offset = 0; ; offset += 100) {
  const r = await api(`/sites/${site}/pages?limit=100&offset=${offset}`)
  for (const p of r.pages) {
    if (p.collectionId || p.draft || p.archived || !p.publishedPath) continue
    const texts = []
    for (let o = 0; ; o += 100) {
      const d = await api(`/pages/${p.id}/dom?limit=100&offset=${o}`)
      for (const n of d.nodes) {
        if (n.type === 'text') texts.push(strip(n.text?.html || n.text?.text))
        for (const ov of n.propertyOverrides || []) if (ov.text?.text) texts.push({ prop: strip(ov.text.html || ov.text.text) })
      }
      if (o + 100 >= d.pagination.total) break
    }
    pages[p.publishedPath] = { id: p.id, title: p.title, static: texts.filter((t) => typeof t === 'string'), props: texts.filter((t) => typeof t !== 'string').map((t) => t.prop) }
  }
  if (offset + 100 >= r.pagination.total) break
}
const cms = []
const { collections } = await api(`/sites/${site}/collections`)
for (const c of collections) {
  const schema = await api(`/collections/${c.id}`)
  const items = []
  for (let o = 0; ; o += 100) { const r = await api(`/collections/${c.id}/items?limit=100&offset=${o}`); items.push(...r.items); if (o + 100 >= r.pagination.total) break }
  for (const it of items) for (const f of schema.fields) {
    if (!['PlainText', 'RichText'].includes(f.type)) continue
    cms.push({ collection: c.displayName, slug: c.slug, item: it.fieldData.name, itemSlug: it.fieldData.slug, live: !it.isDraft && !it.isArchived, field: f.displayName, fieldSlug: f.slug, type: f.type, value: f.type === 'RichText' ? strip(it.fieldData[f.slug]) : (it.fieldData[f.slug] ?? '') })
  }
  console.log(c.displayName, items.length)
}
fs.writeFileSync(`${out}/sources.json`, JSON.stringify({ pages, cms }))
