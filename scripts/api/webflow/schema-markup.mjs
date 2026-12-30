// Puts one JSON-LD file per page on the site, and checks the published pages against the files.
// Static pages use the page's own Schema markup setting. CMS items use the rich text field "SEO - Schema markup",
// printed by a hidden rich text element at the end of each template. The template's own Schema markup box and head code
// cannot hold it: Webflow prints fields there with &quot; for every quote (docs/reference/webflow-scripts-api.md).
// Usage: node --env-file=.env scripts/api/webflow/schema-markup.mjs [--dir docs/seo/schema-2026-12-26] [--apply | --check]
//   no flag: list what would change; --apply: write it, unpublished; --check: read the published pages, exit 1 on any difference.
import { readFileSync, readdirSync } from 'node:fs'
import { publishedSchemas, schemaProblem } from './lib/schema-markup.mjs'

const args = process.argv.slice(2)
const directory = args.includes('--dir') ? args[args.indexOf('--dir') + 1] : 'docs/seo/schema-2026-12-26'
const FIELD_NAME = 'SEO - Schema markup'
const { WEBFLOW_API_TOKEN: token, WEBFLOW_SITE_ID: siteId } = process.env

const pages = readdirSync(directory)
  .filter((file) => file.endsWith('.json'))
  .map((file) => {
    const text = readFileSync(`${directory}/${file}`, 'utf8').trim()
    const path = file === 'home.json' ? '/' : `/${file.replace('.json', '').replaceAll('__', '/')}`
    return { path, text, schema: JSON.parse(text) }
  })

const call = async (method, url, body) => {
  const response = await fetch(`https://api.webflow.com${url}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`${method} ${url}: ${response.status} ${await response.text()}`)
  return response.json()
}

const check = async () => {
  const site = 'https://the-guild-hotel-c34e71.webflow.io'
  const read = async (path) => {
    const response = await fetch(site + path)
    return { status: response.status, html: await response.text() }
  }
  const byPath = new Map(pages.map((page) => [page.path, page]))
  const queue = [...byPath.keys(), '/404', '/401', ...args.filter((arg) => arg.startsWith('/'))]
  const seen = new Set(queue)
  const problems = []
  let matching = 0
  const visit = async (path) => {
    const { status, html } = await read(path)
    for (const [, link] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      const next = link === '/' ? link : link.replace(/\/$/, '')
      if (link.startsWith('//') || seen.has(next)) continue
      seen.add(next)
      queue.push(next)
    }
    const page = byPath.get(path)
    if (!page) {
      if (publishedSchemas(html).length) problems.push(`${path}: carries schema but has no file`)
      return
    }
    const problem = status === 200 ? schemaProblem(html, page.schema) : `status ${status}`
    if (problem) problems.push(`${path}: ${problem}`)
    else matching++
  }
  while (queue.length) await Promise.all(queue.splice(0, 6).map(visit))
  console.log(`${matching} of ${pages.length} pages match their file; ${seen.size} addresses read`)
  problems.forEach((problem) => console.log(problem))
  if (problems.length || matching !== pages.length) process.exitCode = 1
}

const upload = async (apply) => {
  const sitePages = (await call('GET', `/v2/sites/${siteId}/pages?limit=100`)).pages
  const { collections } = await call('GET', `/v2/sites/${siteId}/collections`)
  const itemsBySlug = {}
  for (const { path, text } of pages) {
    const [folder, slug] = path.slice(1).split('/')
    if (!slug) {
      const page = sitePages.find((candidate) => !candidate.collectionId && candidate.publishedPath === path)
      if (!page) throw new Error(`${path}: no such page`)
      if (apply) await call('PUT', `/beta/pages/${page.id}/schema-markup`, { jsonLdSchema: text })
      console.log(`${path}: page setting`)
      continue
    }
    const collection = collections.find((candidate) => candidate.slug === folder)
    itemsBySlug[folder] ??= {
      field: (await call('GET', `/v2/collections/${collection.id}`)).fields.find((field) => field.displayName === FIELD_NAME),
      items: (await call('GET', `/v2/collections/${collection.id}/items?limit=100`)).items,
    }
    const { field, items } = itemsBySlug[folder]
    const item = items.find((candidate) => candidate.fieldData.slug === slug)
    if (!field || !item) throw new Error(`${path}: ${field ? 'no such item' : `no "${FIELD_NAME}" field`}`)
    const block = `<div data-rt-embed-type='true'><script type="application/ld+json">\n${text}\n</script></div>`
    if (apply) await call('PATCH', `/v2/collections/${collection.id}/items`, { items: [{ id: item.id, fieldData: { [field.slug]: block } }] })
    console.log(`${path}: CMS item${item.isDraft ? ' (draft, left as draft)' : ''}`)
  }
  console.log(apply ? 'Written, not published.' : 'Dry run. Add --apply to write.')
}

await (args.includes('--check') ? check() : upload(args.includes('--apply')))
