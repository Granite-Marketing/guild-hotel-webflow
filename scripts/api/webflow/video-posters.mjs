#!/usr/bin/env node
// Video posters (Stephen, 3 Dec): fills each video's optional "Video poster" with the video's
// first frame, so the frame shows that still until the video plays (mediaVideo.ts), and gives the
// poster alt text from Claude vision (the shared prompt in scripts/api/anthropic/lib).
//
// Targets: every Gallery Photos and Art Collection item with a video link (video-dropbox-url) and
// no poster, or whose poster was made from a different link (video-poster-source). With --hero,
// also the History hero (Hero Fullbleed Centered "Video Link").
// Default is a dry run that only lists the targets; --apply downloads, grabs the first frame with
// ffmpeg (JPEG at the video's own size), uploads it as a Webflow asset with alt text and sets the
// fields. --force redoes items that already have a current poster. Never publishes anything.
// The GitHub Action .github/workflows/video-posters.yml runs `--apply` (CMS items only).
//
// shortcut: the Data API cannot set a component prop on a static page, so for the History hero
// the script uploads the poster and prints its asset id; set the hero's "Video Poster" prop to it
// in the Designer (or with the Webflow MCP). Upgrade if the API gains primary-locale prop writes.
//
// Env: WEBFLOW_API_TOKEN, WEBFLOW_SITE_ID, ANTHROPIC_API_KEY (alt text; skipped with a warning
// when missing), from .env or the shell. ffmpeg on PATH or FFMPEG.
// Run: pnpm video-posters [--apply] [--force] [--hero]

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseVideoUrl } from '../../../src/utils/embedVideo.ts'
import { cleanLine, modelParams, systemPrompt, textOf } from '../anthropic/lib/alt-text-prompt.mjs'

const envPath = new URL('../../../.env', import.meta.url).pathname
if (existsSync(envPath)) process.loadEnvFile(envPath)

const apply = process.argv.includes('--apply')
const force = process.argv.includes('--force')
const withHero = process.argv.includes('--hero')
const FFMPEG = process.env.FFMPEG || (existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg')
const MAX_BYTES = 4 * 1024 * 1024 // Webflow's upload cap
const ALT_EDGE = 1200

const COLLECTIONS = [
  { id: '6af3531acf4b88863f651db9', name: 'Gallery Photos' },
  { id: '6aea1e6d64c7d7b0d10c4012', name: 'Art Collection' },
]
const VIDEO_FIELD = 'video-dropbox-url'
const POSTER_FIELD = 'video-poster'
const SOURCE_FIELD = 'video-poster-source'
const HERO = {
  pageId: '6ad66fd276d24ed37ac4c52f', // History
  componentId: 'f91dcf8c-5c66-6cf4-32b6-a2f2427f7bfa', // Hero Fullbleed Centered
  videoPropId: '75d42a84-dcfa-181f-f117-8fe20dea11d6',
  stagingUrl: 'https://the-guild-hotel-c34e71.webflow.io/history',
}
// No entity context on purpose: a poster is a video still, so the line describes only what it shows.
const ALT_CONFIG = {
  brand: { name: 'The Guild Hotel', description: 'a historic hotel in downtown San Diego' },
  model: 'claude-sonnet-5-5',
  maxChars: 200,
}

const { WebflowClient } = createRequire(import.meta.url)('../lib/webflow-client.cjs')
let client

/** The downloadable file behind a video link, or null for YouTube/Vimeo/unparseable links. */
export const videoFileUrl = (link) => {
  const source = link ? parseVideoUrl(link) : null
  return source?.kind === 'file' ? source.url : null
}

/** An item needs a poster when it has a video link and no poster made from that same link. */
export const needsPoster = ({ link, posterUrl, source }) => Boolean(link) && (!posterUrl || source !== link)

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
      return link ? { label: 'History hero', link, current: hasPoster, hero: true } : null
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

let anthropic
const altFor = async (poster) => {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('  no ANTHROPIC_API_KEY: poster left without alt text')
    return ''
  }
  if (!anthropic) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    anthropic = new Anthropic()
  }
  const { default: sharp } = await import('sharp')
  const jpeg = await sharp(poster).resize({ width: ALT_EDGE, height: ALT_EDGE, fit: 'inside' }).jpeg({ quality: 85 }).toBuffer()
  const response = await anthropic.messages.create({
    ...modelParams(ALT_CONFIG),
    system: systemPrompt(ALT_CONFIG),
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: jpeg.toString('base64') } },
        { type: 'text', text: 'This image has no entity attached. Describe it on its own.\n\nWrite the alt text.' },
      ],
    }],
  })
  return cleanLine(textOf(response)).slice(0, ALT_CONFIG.maxChars)
}

const main = async () => {
  client = new WebflowClient()
  const targets = []
  for (const collection of COLLECTIONS) {
    for (const item of await listItems(collection.id)) {
      const link = item.fieldData[VIDEO_FIELD]?.trim()
      if (!link) continue
      const current = !needsPoster({ link, posterUrl: item.fieldData[POSTER_FIELD]?.url, source: item.fieldData[SOURCE_FIELD]?.trim() })
      targets.push({ label: `${collection.name} / ${item.fieldData.name}`, link, current, collectionId: collection.id, itemId: item.id, slug: item.fieldData.slug })
    }
  }
  if (withHero) {
    const hero = await heroTarget()
    if (hero) targets.push({ ...hero, slug: 'history-hero' })
  }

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
      if (target.current && !force) {
        console.log(`KEEP ${target.label}: poster is current (--force to redo)`)
        continue
      }
      if (!apply) {
        console.log(`WOULD FILL ${target.label} from ${new URL(fileUrl).pathname.split('/').pop()}`)
        continue
      }
      try {
        const poster = await firstFrame(fileUrl, workDir, target.slug)
        const hash = createHash('md5').update(poster).digest('hex')
        const known = existing.get(hash)
        const uploaded = known
          ? { assetId: known.id, hostedUrl: known.hostedUrl || known.url, altText: known.altText || '' }
          : { ...(await client.uploadAsset(poster, `video-poster-${target.slug}.jpg`, hash)), altText: '' }
        // The same still (same hash) keeps the alt it already has: no second paid call.
        if (!uploaded.altText) {
          uploaded.altText = await altFor(poster)
          if (uploaded.altText) await client.updateAsset(uploaded.assetId, { altText: uploaded.altText })
        }
        existing.set(hash, { id: uploaded.assetId, hostedUrl: uploaded.hostedUrl, altText: uploaded.altText })
        if (target.hero) {
          console.log(`UPLOADED ${target.label}: asset ${uploaded.assetId} ${uploaded.hostedUrl}`)
          console.log(`  alt: ${uploaded.altText || '(none)'}`)
          console.log(`  set the History hero's "Video Poster" prop to asset ${uploaded.assetId} (Designer or Webflow MCP)`)
          continue
        }
        await client._request(`/collections/${target.collectionId}/items`, {
          method: 'PATCH',
          json: {
            items: [{
              id: target.itemId,
              fieldData: {
                [POSTER_FIELD]: { fileId: uploaded.assetId, url: uploaded.hostedUrl, alt: uploaded.altText || null },
                [SOURCE_FIELD]: target.link,
              },
            }],
          },
        })
        console.log(`FILLED ${target.label}: ${uploaded.hostedUrl}`)
        console.log(`  alt: ${uploaded.altText || '(none)'}`)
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
