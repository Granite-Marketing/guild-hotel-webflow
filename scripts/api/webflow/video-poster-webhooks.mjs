#!/usr/bin/env node
// Points Webflow's CMS webhooks at the video-poster-relay Worker and hands their secret keys
// straight to the Worker (wrangler secret put), so no secret is ever printed or written to disk.
// Run once after the Worker is deployed: pnpm video-posters:webhooks https://video-poster-relay.<account>.workers.dev --apply
// Without --apply it only lists what exists and what it would create. Needs wrangler logged in.

import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'

const envPath = new URL('../../../.env', import.meta.url).pathname
if (existsSync(envPath)) process.loadEnvFile(envPath)

const TRIGGERS = ['collection_item_created', 'collection_item_changed']
const workerDir = new URL('../../../workers/video-poster-relay/', import.meta.url).pathname
const url = process.argv.slice(2).find((arg) => arg.startsWith('https://'))
const apply = process.argv.includes('--apply')
if (!url) {
  console.error('Usage: pnpm video-posters:webhooks https://<worker url> [--apply]')
  process.exit(1)
}

const { WebflowClient } = createRequire(import.meta.url)('../lib/webflow-client.cjs')
const client = new WebflowClient()
const { webhooks = [] } = await client._request(`/sites/${client.siteId}/webhooks`)
const missing = TRIGGERS.filter((trigger) => !webhooks.some((hook) => hook.triggerType === trigger && hook.url === url))
TRIGGERS.filter((trigger) => !missing.includes(trigger)).forEach((trigger) => console.log(`EXISTS ${trigger} -> ${url}`))
if (!missing.length) process.exit(0)
if (!apply) {
  missing.forEach((trigger) => console.log(`WOULD CREATE ${trigger} -> ${url}`))
  process.exit(0)
}
if (missing.length !== TRIGGERS.length) {
  // The Worker's secret list must hold every webhook's key; an existing key cannot be read back.
  console.error('Only some webhooks exist for this URL. Delete them in Webflow (Site settings > Apps & integrations > Webhooks) and run again.')
  process.exit(1)
}
const secrets = []
for (const triggerType of TRIGGERS) {
  const hook = await client._request(`/sites/${client.siteId}/webhooks`, { method: 'POST', json: { triggerType, url } })
  if (!hook.secretKey) throw new Error(`Webflow returned no secret key for ${triggerType}; signatures cannot be checked`)
  secrets.push(hook.secretKey)
  console.log(`CREATED ${triggerType} -> ${url} (${hook.id})`)
}
execFileSync('npx', ['wrangler', 'secret', 'put', 'WEBFLOW_WEBHOOK_SECRETS'], { cwd: workerDir, input: secrets.join(','), stdio: ['pipe', 'inherit', 'inherit'] })
console.log('Stored both webhook secret keys in the Worker as WEBFLOW_WEBHOOK_SECRETS.')
