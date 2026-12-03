/**
 * Video poster relay (Cloudflare Worker). Webflow calls it on collection_item_created and
 * collection_item_changed; for a Gallery Photos or Art Collection item whose video link has no
 * poster made from it, it asks GitHub to run .github/workflows/video-posters.yml
 * (repository_dispatch, event type `video-posters`).
 *
 * Every request must carry a valid Webflow signature: HMAC-SHA256 of `${timestamp}:${body}` with
 * the webhook's secret key (hex, `x-webflow-signature`), and a timestamp (`x-webflow-timestamp`,
 * milliseconds) no older than five minutes.
 *
 * Secrets (wrangler secret put, never in the repo):
 *   WEBFLOW_WEBHOOK_SECRETS  the secret keys of the Webflow webhooks, comma separated (one per webhook)
 *   GITHUB_TOKEN             fine-grained token, this repository only, Contents: read and write
 * Vars (wrangler.toml): GITHUB_REPO (owner/name).
 */

const MAX_AGE_MS = 5 * 60 * 1000
const COLLECTIONS = new Set(['6af3531acf4b88863f651db9', '6aea1e6d64c7d7b0d10c4012']) // Gallery Photos, Art Collection
const encoder = new TextEncoder()

const hexToBytes = (hex) => {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return null
  return new Uint8Array(hex.match(/../g).map((pair) => parseInt(pair, 16)))
}

/** True when `signature` is Webflow's signature of this body with one of `secrets`, sent within five minutes. */
export const verifySignature = async ({ secrets, timestamp, signature, body, now = Date.now() }) => {
  const sent = Number(timestamp)
  const expected = hexToBytes(signature || '')
  if (!expected || !Number.isFinite(sent) || Math.abs(now - sent) > MAX_AGE_MS) return false
  for (const secret of secrets) {
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
    // subtle.verify compares in constant time.
    if (await crypto.subtle.verify('HMAC', key, expected, encoder.encode(`${timestamp}:${body}`))) return true
  }
  return false
}

/** Whether this webhook payload should start a poster run (the Action re-checks every item anyway). */
export const wantsPoster = (payload = {}) => {
  // Payloads without a collection id still run: the Action is idempotent and cheap when there is nothing to do.
  if (payload.collectionId && !COLLECTIONS.has(payload.collectionId)) return false
  const fields = payload.fieldData
  if (!fields) return true
  const link = (fields['video-dropbox-url'] || '').trim()
  if (!link) return false
  // The Action's own write (poster plus source) fires collection_item_changed too; that one stops here.
  return !(fields['video-poster']?.url && (fields['video-poster-source'] || '').trim() === link)
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
    const body = await request.text()
    const secrets = (env.WEBFLOW_WEBHOOK_SECRETS || '').split(',').map((secret) => secret.trim()).filter(Boolean)
    const valid = await verifySignature({
      secrets,
      timestamp: request.headers.get('x-webflow-timestamp'),
      signature: request.headers.get('x-webflow-signature'),
      body,
    })
    if (!valid) return new Response('Invalid signature', { status: 401 })

    let event
    try {
      event = JSON.parse(body)
    } catch {
      return new Response('Invalid JSON', { status: 400 })
    }
    if (!wantsPoster(event.payload)) return new Response('Nothing to do', { status: 202 })

    const response = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'video-poster-relay',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        event_type: 'video-posters',
        client_payload: { trigger: event.triggerType, collectionId: event.payload?.collectionId, itemId: event.payload?.id },
      }),
    })
    console.log(`dispatch ${response.status} for ${event.triggerType} ${event.payload?.id}`)
    return new Response(response.ok ? 'Dispatched' : `GitHub said ${response.status}`, { status: response.ok ? 202 : 502 })
  },
}
