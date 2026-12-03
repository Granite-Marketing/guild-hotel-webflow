#!/usr/bin/env node
// Video posters (Stephen, 3 Dec): fills each video's optional "Video poster" with the video's
// first frame, so the frame shows that still until the video plays (mediaVideo.ts).
//
// Targets: every Gallery Photos and Art Collection item with a video link (video-dropbox-url)
// and no poster (video-poster), and the History hero (Hero Fullbleed Centered "Video Link").
// Default is a dry run that only lists the targets; --apply downloads, grabs the first frame
// with ffmpeg (JPEG at the video's own size), uploads it as a Webflow asset and sets the field.
// --force redoes items that already have a poster. Never publishes anything.
//
// shortcut: the Data API cannot set a component prop on a static page, so for the History hero
// the script uploads the poster and prints its asset id; set the hero's "Video Poster" prop to it
// in the Designer (or with the Webflow MCP). Upgrade if the API gains primary-locale prop writes.
//
// Env: WEBFLOW_API_TOKEN, WEBFLOW_SITE_ID (from .env or the shell). ffmpeg on PATH or FFMPEG.
// Run: pnpm video-posters [--apply] [--force]

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseVideoUrl } from '../../../src/utils/embedVideo.ts'

const envPath = new URL('../../../.env', import.meta.url).pathname
if (existsSync(envPath)) process.loadEnvFile(envPath)

const apply = process.argv.includes('--apply')
const force = process.argv.includes('--force')
const FFMPEG = process.env.FFMPEG || (existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg')
const MAX_BYTES = 4 * 1024 * 1024 // Webflow's upload cap

const COLLECTIONS = [
  { id: '6af3531acf4b88863f651db9', name: 'Gallery Photos' },
  { id: '6aea1e6d64c7d7b0d10c4012', name: 'Art Collection' },
]
const VIDEO_FIELD = 'video-dropbox-url'
const POSTER_FIELD = 'video-poster'
const HERO = {
  pageId: '6ad66fd276d24ed37ac4c52f', // History
  componentId: 'f91dcf8c-5c66-6cf4-32b6-a2f2427f7bfa', // Hero Fullbleed Centered
  videoPropId: '75d42a84-dcfa-181f-f117-8fe20dea11d6',
  stagingUrl: 'https://the-guild-hotel-c34e71.webflow.io/history',
}

const { WebflowClient } = createRequire(import.meta.url)('../lib/webflow-client.cjs')
let client

/** The downloadable file behind a video link, or null for YouTube/Vimeo/unparseable links. */
export const videoFileUrl = (link) => {
  const source = link ? parseVideoUrl(link) : null
  return source?.kind === 'file' ? source.url : null
}

const listItems = async (collectionId) => {
  const items = []
  for (let offset = 0; ; offset += 100) {
    const page = await client._request(`/collections/${collectionId}/items?limit=100&offset=${offset}`)
    items.push(...page.items)
    if (items.length >= page.pagination.total) return items
  }
}

const heroTarget = async () => {
  for (let offset = 0; ; offset += 100) {
    const page = await client._request(`/pages/${HERO.pageId}/dom?limit=100&offset=${offset}`)
    const hero = page.nodes.find((node) => node.componentId === HERO.componentId)
    const link = hero?.propertyOverrides.find((override) => override.propertyId === HERO.videoPropId)?.text?.text?.trim()
    if (hero) {
      // Image prop values are not in the DOM API; the published page shows whether a poster is set.
      const html = await fetch(HERO.stagingUrl).then((response) => response.text()).catch(() => '')
      const hasPoster = /<img[^>]*data-video-poster[^>]*src="https?:/i.test(html) || /<img[^>]*src="https?:[^"]*"[^>]*data-video-poster/i.test(html)
      return link ? { label: 'History hero', link, hasPoster, hero: true } : null
    }
    if (offset + 100 >= page.pagination.total) return null
  }
}

const firstFrame = async (fileUrl, workDir, name) => {
  const response = await fetch(fileUrl)
  if (!response.ok) throw new Error(`download ${response.status}`)
  const videoPath = join(workDir, `${name}.video`)
  writeFileSync(videoPath, Buffer.from(await response.arrayBuffer()))
  const posterPath = join(workDir, `${name}.jpg`)
  // -q:v 3 is a high-quality JPEG; 6 only if the first try is over Webflow's 4MB cap.
  for (const quality of ['3', '6']) {
    execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', videoPath, '-frames:v', '1', '-q:v', quality, posterPath])
    if (statSync(posterPath).size <= MAX_BYTES) return readFileSync(posterPath)
  }
  throw new Error('poster over 4MB')
}

const main = async () => {
  client = new WebflowClient()
  const targets = []
  for (const collection of COLLECTIONS) {
    for (const item of await listItems(collection.id)) {
      const link = item.fieldData[VIDEO_FIELD]?.trim()
      if (!link) continue
      targets.push({ label: `${collection.name} / ${item.fieldData.name}`, link, hasPoster: Boolean(item.fieldData[POSTER_FIELD]?.url), collectionId: collection.id, itemId: item.id, slug: item.fieldData.slug })
    }
  }
  const hero = await heroTarget()
  if (hero) targets.push({ ...hero, slug: 'history-hero' })

  const existing = apply ? new Map((await client.listAssets()).filter((asset) => asset.fileHash).map((asset) => [asset.fileHash, asset])) : new Map()
  const workDir = apply ? mkdtempSync(join(tmpdir(), 'video-posters-')) : null
  let failures = 0
  try {
    for (const target of targets) {
      const fileUrl = videoFileUrl(target.link)
      if (!fileUrl) {
        console.log(`SKIP ${target.label}: not a video file (YouTube or Vimeo draw their own still)`)
        continue
      }
      if (target.hasPoster && !force) {
        console.log(`KEEP ${target.label}: already has a poster (--force to redo)`)
        continue
      }
      if (!apply) {
        console.log(`WOULD FILL ${target.label} from ${new URL(fileUrl).pathname.split('/').pop()}`)
        continue
      }
      try {
        const poster = await firstFrame(fileUrl, workDir, target.slug)
        const hash = createHash('md5').update(poster).digest('hex')
        const asset = existing.get(hash)
        const uploaded = asset
          ? { assetId: asset.id, hostedUrl: asset.hostedUrl || asset.url }
          : await client.uploadAsset(poster, `video-poster-${target.slug}.jpg`, hash)
        existing.set(hash, { id: uploaded.assetId, hostedUrl: uploaded.hostedUrl })
        if (target.hero) {
          console.log(`UPLOADED ${target.label}: asset ${uploaded.assetId} ${uploaded.hostedUrl}`)
          console.log(`  set the History hero's "Video Poster" prop to asset ${uploaded.assetId} (Designer or Webflow MCP)`)
          continue
        }
        await client._request(`/collections/${target.collectionId}/items`, {
          method: 'PATCH',
          json: { items: [{ id: target.itemId, fieldData: { [POSTER_FIELD]: { fileId: uploaded.assetId, url: uploaded.hostedUrl } } }] },
        })
        console.log(`FILLED ${target.label}: ${uploaded.hostedUrl}`)
      } catch (error) {
        failures++
        console.error(`FAILED ${target.label}: ${error.message}`)
      }
    }
  } finally {
    if (workDir) rmSync(workDir, { recursive: true, force: true })
  }
  console.log(`${targets.length} video target(s); ${apply ? 'applied' : 'dry run, nothing written (--apply to write)'}${failures ? `; ${failures} failed` : ''}`)
  if (failures) process.exitCode = 1
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
